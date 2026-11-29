"""Servicio del modulo ecosystem (portal publico y administracion)."""

from __future__ import annotations

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from emprendeu.core.errors import TooManyRequests
from emprendeu.core.ratelimit import SlidingWindowLimiter
from emprendeu.modules.audit import AuditService
from emprendeu.modules.ecosystem import schemas as s
from emprendeu.modules.ecosystem.exceptions import (
    EcosystemItemNotFound,
    FairClosed,
    FairFull,
    FairRegistrationDuplicate,
    InvalidDateRange,
)
from emprendeu.modules.ecosystem.models import (
    ActividadPublica,
    AliadoInstitucional,
    MentorPublico,
    PostulacionFeria,
    ProyectoVitrina,
)
from emprendeu.modules.ecosystem.repository import EcosystemRepository

FAIR_MAX_PER_WINDOW = 10
FAIR_WINDOW_SECONDS = 3600

_fair_limiter: SlidingWindowLimiter | None = None


def get_fair_limiter() -> SlidingWindowLimiter:
    global _fair_limiter  # noqa: PLW0603
    if _fair_limiter is None:
        _fair_limiter = SlidingWindowLimiter(FAIR_MAX_PER_WINDOW, FAIR_WINDOW_SECONDS)
    return _fair_limiter


def _clean_opt(value: str | None) -> str | None:
    if value is None:
        return None
    stripped = value.strip()
    return stripped or None


def _activity_out(row: ActividadPublica, inscritos: int) -> s.PublicActivityOut:
    return s.PublicActivityOut(
        actividad_id=row.actividad_id,
        titulo=row.titulo,
        tipo=row.tipo,  # type: ignore[arg-type]
        alcance=row.alcance,  # type: ignore[arg-type]
        fecha_inicio=row.fecha_inicio,
        fecha_fin=row.fecha_fin,
        lugar=row.lugar,
        modalidad=row.modalidad,  # type: ignore[arg-type]
        descripcion=row.descripcion,
        enlace_externo=row.enlace_externo,
        registro_feria_abierto=row.registro_feria_abierto,
        cupos=row.cupos,
        inscritos=inscritos,
        activo=row.activo,
    )


def _registration_out(
    row: PostulacionFeria, actividad_titulo: str
) -> s.FairRegistrationOut:
    return s.FairRegistrationOut(
        postulacion_feria_id=row.postulacion_feria_id,
        actividad_id=row.actividad_id,
        actividad_titulo=actividad_titulo,
        nombre_emprendimiento=row.nombre_emprendimiento,
        sector=row.sector,  # type: ignore[arg-type]
        nombre_contacto=row.nombre_contacto,
        email=row.email,
        telefono=row.telefono,
        origen=row.origen,  # type: ignore[arg-type]
        descripcion_producto=row.descripcion_producto,
        requiere_energia=row.requiere_energia,
        estado=row.estado,  # type: ignore[arg-type]
        fecha_registro=row.fecha_registro,
    )


class EcosystemService:
    def __init__(
        self,
        session: AsyncSession,
        limiter: SlidingWindowLimiter | None = None,
    ) -> None:
        self._session = session
        self._repo = EcosystemRepository(session)
        self._audit = AuditService(session)
        self._limiter = limiter

    # --- Lectura publica consolidada -------------------------------------------------

    async def public_portal(self) -> s.PublicEcosystemOut:
        mentors = await self._repo.list_mentors(only_active=True)
        allies = await self._repo.list_allies(only_active=True)
        projects = await self._repo.list_showcase(only_active=True)
        activities = await self._repo.list_activities(only_active=True)
        return s.PublicEcosystemOut(
            mentores=[s.PublicMentorOut.model_validate(m) for m in mentors],
            aliados=[s.AllyOut.model_validate(a) for a in allies],
            proyectos=[s.ShowcaseProjectOut.model_validate(p) for p in projects],
            actividades=[_activity_out(row, count) for row, count in activities],
        )

    # --- Registro publico a ferias ---------------------------------------------------

    async def register_for_fair(
        self,
        actividad_id: int,
        data: s.FairRegistrationCreate,
        ip: str,
    ) -> s.FairRegistrationReceived:
        if self._limiter is not None and self._limiter.is_blocked(ip):
            raise TooManyRequests(
                "Demasiadas inscripciones en poco tiempo. Intenta mas tarde.",
                details={"retry_after": self._limiter.retry_after(ip)},
            )

        activity = await self._repo.get_activity(actividad_id)
        if activity is None or not activity.activo:
            raise EcosystemItemNotFound("Feria")
        if activity.tipo != "feria" or not activity.registro_feria_abierto:
            raise FairClosed()

        email = str(data.email).strip().lower()
        if await self._repo.has_active_registration(actividad_id, email):
            raise FairRegistrationDuplicate()

        if activity.cupos is not None:
            current = await self._repo.count_active_registrations(actividad_id)
            if current >= activity.cupos:
                raise FairFull()

        row = PostulacionFeria(
            actividad_id=actividad_id,
            nombre_emprendimiento=data.nombre_emprendimiento.strip(),
            sector=data.sector,
            nombre_contacto=data.nombre_contacto.strip(),
            email=email,
            telefono=_clean_opt(data.telefono),
            origen=data.origen,
            descripcion_producto=_clean_opt(data.descripcion_producto),
            requiere_energia=data.requiere_energia,
            estado="registrada",
        )
        try:
            await self._repo.add_registration(row)
            await self._session.commit()
        except IntegrityError as exc:
            await self._session.rollback()
            raise FairRegistrationDuplicate() from exc

        if self._limiter is not None:
            self._limiter.hit(ip)

        code = f"FER-{actividad_id:02d}-{row.postulacion_feria_id:04d}"
        return s.FairRegistrationReceived(
            postulacion_feria_id=row.postulacion_feria_id,
            actividad_id=actividad_id,
            actividad_titulo=activity.titulo,
            codigo_registro=code,
            mensaje="Inscripción registrada. Te contactaremos con la asignación de stand.",
        )

    # --- Mentores publicos (panel) ---------------------------------------------------

    async def list_mentors(self) -> list[s.PublicMentorOut]:
        return [
            s.PublicMentorOut.model_validate(m) for m in await self._repo.list_mentors()
        ]

    async def create_mentor(
        self, actor_id: int, data: s.PublicMentorCreate
    ) -> s.PublicMentorOut:
        row = await self._repo.add_mentor(
            MentorPublico(
                nombre=data.nombre.strip(),
                rol=data.rol,
                especialidad=data.especialidad.strip(),
                institucion=_clean_opt(data.institucion),
                biografia=_clean_opt(data.biografia),
                foto_url=_clean_opt(data.foto_url),
                linkedin_url=_clean_opt(data.linkedin_url),
                instagram_url=_clean_opt(data.instagram_url),
                sitio_web_url=_clean_opt(data.sitio_web_url),
                orden=data.orden,
                activo=data.activo,
            )
        )
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Mentor público {row.nombre}",
        )
        await self._session.commit()
        return s.PublicMentorOut.model_validate(row)

    async def update_mentor(
        self, actor_id: int, mentor_id: int, data: s.PublicMentorUpdate
    ) -> s.PublicMentorOut:
        row = await self._repo.get_mentor(mentor_id)
        if row is None:
            raise EcosystemItemNotFound("Mentor público")
        fields = data.model_fields_set
        if "nombre" in fields and data.nombre is not None:
            row.nombre = data.nombre.strip()
        if "rol" in fields and data.rol is not None:
            row.rol = data.rol
        if "especialidad" in fields and data.especialidad is not None:
            row.especialidad = data.especialidad.strip()
        for opt_field in (
            "institucion",
            "biografia",
            "foto_url",
            "linkedin_url",
            "instagram_url",
            "sitio_web_url",
        ):
            if opt_field in fields:
                setattr(row, opt_field, _clean_opt(getattr(data, opt_field)))
        if "orden" in fields and data.orden is not None:
            row.orden = data.orden
        if "activo" in fields and data.activo is not None:
            row.activo = data.activo
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Mentor público {row.nombre}",
        )
        await self._session.commit()
        return s.PublicMentorOut.model_validate(row)

    async def delete_mentor(self, actor_id: int, mentor_id: int) -> None:
        row = await self._repo.get_mentor(mentor_id)
        if row is None:
            raise EcosystemItemNotFound("Mentor público")
        name = row.nombre
        await self._repo.delete_mentor(row)
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Eliminó mentor público {name}",
        )
        await self._session.commit()

    # --- Aliados institucionales (panel) ---------------------------------------------

    async def list_allies(self) -> list[s.AllyOut]:
        return [s.AllyOut.model_validate(a) for a in await self._repo.list_allies()]

    async def create_ally(self, actor_id: int, data: s.AllyCreate) -> s.AllyOut:
        row = await self._repo.add_ally(
            AliadoInstitucional(
                nombre=data.nombre.strip(),
                tipo=data.tipo,
                descripcion=_clean_opt(data.descripcion),
                logo_url=_clean_opt(data.logo_url),
                sitio_web_url=_clean_opt(data.sitio_web_url),
                orden=data.orden,
                activo=data.activo,
            )
        )
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Aliado {row.nombre}",
        )
        await self._session.commit()
        return s.AllyOut.model_validate(row)

    async def update_ally(
        self, actor_id: int, ally_id: int, data: s.AllyUpdate
    ) -> s.AllyOut:
        row = await self._repo.get_ally(ally_id)
        if row is None:
            raise EcosystemItemNotFound("Aliado institucional")
        fields = data.model_fields_set
        if "nombre" in fields and data.nombre is not None:
            row.nombre = data.nombre.strip()
        if "tipo" in fields and data.tipo is not None:
            row.tipo = data.tipo
        for opt_field in ("descripcion", "logo_url", "sitio_web_url"):
            if opt_field in fields:
                setattr(row, opt_field, _clean_opt(getattr(data, opt_field)))
        if "orden" in fields and data.orden is not None:
            row.orden = data.orden
        if "activo" in fields and data.activo is not None:
            row.activo = data.activo
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Aliado {row.nombre}",
        )
        await self._session.commit()
        return s.AllyOut.model_validate(row)

    async def delete_ally(self, actor_id: int, ally_id: int) -> None:
        row = await self._repo.get_ally(ally_id)
        if row is None:
            raise EcosystemItemNotFound("Aliado institucional")
        name = row.nombre
        await self._repo.delete_ally(row)
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Eliminó aliado {name}",
        )
        await self._session.commit()

    # --- Vitrina sectorial (panel) ---------------------------------------------------

    async def list_showcase(
        self, *, sector: str | None = None
    ) -> list[s.ShowcaseProjectOut]:
        return [
            s.ShowcaseProjectOut.model_validate(p)
            for p in await self._repo.list_showcase(sector=sector)
        ]

    async def create_showcase(
        self, actor_id: int, data: s.ShowcaseProjectCreate
    ) -> s.ShowcaseProjectOut:
        row = await self._repo.add_showcase(
            ProyectoVitrina(
                nombre=data.nombre.strip(),
                sector=data.sector,
                subsector=_clean_opt(data.subsector),
                resumen=data.resumen.strip(),
                etapa=_clean_opt(data.etapa),
                equipo=_clean_opt(data.equipo),
                imagen_url=_clean_opt(data.imagen_url),
                sitio_web_url=_clean_opt(data.sitio_web_url),
                orden=data.orden,
                activo=data.activo,
            )
        )
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Proyecto vitrina {row.nombre}",
        )
        await self._session.commit()
        return s.ShowcaseProjectOut.model_validate(row)

    async def update_showcase(
        self, actor_id: int, project_id: int, data: s.ShowcaseProjectUpdate
    ) -> s.ShowcaseProjectOut:
        row = await self._repo.get_showcase(project_id)
        if row is None:
            raise EcosystemItemNotFound("Proyecto vitrina")
        fields = data.model_fields_set
        if "nombre" in fields and data.nombre is not None:
            row.nombre = data.nombre.strip()
        if "sector" in fields and data.sector is not None:
            row.sector = data.sector
        if "resumen" in fields and data.resumen is not None:
            row.resumen = data.resumen.strip()
        for opt_field in (
            "subsector",
            "etapa",
            "equipo",
            "imagen_url",
            "sitio_web_url",
        ):
            if opt_field in fields:
                setattr(row, opt_field, _clean_opt(getattr(data, opt_field)))
        if "orden" in fields and data.orden is not None:
            row.orden = data.orden
        if "activo" in fields and data.activo is not None:
            row.activo = data.activo
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Proyecto vitrina {row.nombre}",
        )
        await self._session.commit()
        return s.ShowcaseProjectOut.model_validate(row)

    async def delete_showcase(self, actor_id: int, project_id: int) -> None:
        row = await self._repo.get_showcase(project_id)
        if row is None:
            raise EcosystemItemNotFound("Proyecto vitrina")
        name = row.nombre
        await self._repo.delete_showcase(row)
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Eliminó proyecto vitrina {name}",
        )
        await self._session.commit()

    # --- Calendario de actividades y ferias (panel) ----------------------------------

    async def list_activities(self) -> list[s.PublicActivityOut]:
        rows = await self._repo.list_activities()
        return [_activity_out(row, count) for row, count in rows]

    async def create_activity(
        self, actor_id: int, data: s.PublicActivityCreate
    ) -> s.PublicActivityOut:
        if data.fecha_fin is not None and data.fecha_fin < data.fecha_inicio:
            raise InvalidDateRange()
        row = await self._repo.add_activity(
            ActividadPublica(
                titulo=data.titulo.strip(),
                tipo=data.tipo,
                alcance=data.alcance,
                fecha_inicio=data.fecha_inicio,
                fecha_fin=data.fecha_fin,
                lugar=_clean_opt(data.lugar),
                modalidad=data.modalidad,
                descripcion=_clean_opt(data.descripcion),
                enlace_externo=_clean_opt(data.enlace_externo),
                registro_feria_abierto=(
                    data.registro_feria_abierto if data.tipo == "feria" else False
                ),
                cupos=data.cupos if data.tipo == "feria" else None,
                activo=data.activo,
            )
        )
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Actividad pública {row.titulo}",
        )
        await self._session.commit()
        return _activity_out(row, 0)

    async def update_activity(
        self, actor_id: int, activity_id: int, data: s.PublicActivityUpdate
    ) -> s.PublicActivityOut:
        row = await self._repo.get_activity(activity_id)
        if row is None:
            raise EcosystemItemNotFound("Actividad pública")
        fields = data.model_fields_set
        start = (
            data.fecha_inicio
            if "fecha_inicio" in fields and data.fecha_inicio is not None
            else row.fecha_inicio
        )
        end = data.fecha_fin if "fecha_fin" in fields else row.fecha_fin
        if end is not None and end < start:
            raise InvalidDateRange()
        if "titulo" in fields and data.titulo is not None:
            row.titulo = data.titulo.strip()
        if "tipo" in fields and data.tipo is not None:
            row.tipo = data.tipo
        if "alcance" in fields and data.alcance is not None:
            row.alcance = data.alcance
        if "fecha_inicio" in fields and data.fecha_inicio is not None:
            row.fecha_inicio = data.fecha_inicio
        if "fecha_fin" in fields:
            row.fecha_fin = data.fecha_fin
        if "modalidad" in fields and data.modalidad is not None:
            row.modalidad = data.modalidad
        for opt_field in ("lugar", "descripcion", "enlace_externo"):
            if opt_field in fields:
                setattr(row, opt_field, _clean_opt(getattr(data, opt_field)))
        if (
            "registro_feria_abierto" in fields
            and data.registro_feria_abierto is not None
        ):
            row.registro_feria_abierto = (
                data.registro_feria_abierto if row.tipo == "feria" else False
            )
        if "cupos" in fields:
            row.cupos = data.cupos if row.tipo == "feria" else None
        if "activo" in fields and data.activo is not None:
            row.activo = data.activo
        if row.tipo != "feria":
            row.registro_feria_abierto = False
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Actividad pública {row.titulo}",
        )
        await self._session.commit()
        count = await self._repo.count_active_registrations(row.actividad_id)
        return _activity_out(row, count)

    async def delete_activity(self, actor_id: int, activity_id: int) -> None:
        row = await self._repo.get_activity(activity_id)
        if row is None:
            raise EcosystemItemNotFound("Actividad pública")
        title = row.titulo
        # Si ya tiene postulaciones registradas, se desactiva en lugar de borrar por FK.
        count = await self._repo.count_active_registrations(activity_id)
        if count > 0:
            row.activo = False
            row.registro_feria_abierto = False
        else:
            try:
                await self._repo.delete_activity(row)
            except IntegrityError:
                await self._session.rollback()
                refreshed = await self._repo.get_activity(activity_id)
                if refreshed is not None:
                    refreshed.activo = False
                    refreshed.registro_feria_abierto = False
        await self._audit.record(
            actor_id,
            "config.ecosistema",
            f"Retiró actividad pública {title}",
        )
        await self._session.commit()

    # --- Postulaciones a ferias y estadisticas (panel) -------------------------------

    async def list_fair_registrations(
        self,
        *,
        actividad_id: int | None = None,
        sector: str | None = None,
        estado: str | None = None,
    ) -> list[s.FairRegistrationOut]:
        rows = await self._repo.list_registrations(
            actividad_id=actividad_id, sector=sector, estado=estado
        )
        return [_registration_out(row, titulo) for row, titulo in rows]

    async def update_fair_registration_status(
        self, actor_id: int, reg_id: int, estado: s.FairRegistrationStatus
    ) -> s.FairRegistrationOut:
        row = await self._repo.get_registration(reg_id)
        if row is None:
            raise EcosystemItemNotFound("Inscripción de feria")
        activity = await self._repo.get_activity(row.actividad_id)
        row.estado = estado
        await self._audit.record(
            actor_id,
            "negocio.feria",
            f"{row.nombre_emprendimiento} → {estado}",
        )
        await self._session.commit()
        return _registration_out(row, activity.titulo if activity else "")

    async def fair_stats(self) -> s.FairStatsOut:
        fairs = await self._repo.fair_counts()
        sectors = await self._repo.sector_counts()
        origins = await self._repo.origin_counts()
        por_feria = [
            s.FairCountItem(
                actividad_id=act.actividad_id,
                titulo=act.titulo,
                alcance=act.alcance,  # type: ignore[arg-type]
                fecha_inicio=act.fecha_inicio,
                cupos=act.cupos,
                registro_feria_abierto=act.registro_feria_abierto,
                total=total,
                confirmadas=confirmed,
            )
            for act, total, confirmed in fairs
        ]
        all_sectors: tuple[s.EcosystemSector, ...] = (
            "tecnologica",
            "gastronomica",
            "textil_artesanal",
            "verde_sostenible",
        )
        all_origins: tuple[s.FairOrigin, ...] = ("uagrm", "egresado", "externo")
        return s.FairStatsOut(
            total_inscripciones=sum(f.total for f in por_feria),
            total_confirmadas=sum(f.confirmadas for f in por_feria),
            ferias_abiertas=sum(1 for f in por_feria if f.registro_feria_abierto),
            por_feria=por_feria,
            por_sector=[
                s.SectorCountItem(sector=sec, total=sectors.get(sec, 0))
                for sec in all_sectors
            ],
            por_origen=[
                s.OriginCountItem(origen=ori, total=origins.get(ori, 0))
                for ori in all_origins
            ],
        )
