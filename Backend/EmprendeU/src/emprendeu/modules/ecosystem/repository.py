"""Acceso a datos del modulo ecosystem."""

from __future__ import annotations

from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from emprendeu.modules.ecosystem.models import (
    ActividadPublica,
    AliadoInstitucional,
    MentorPublico,
    PostulacionFeria,
    ProyectoVitrina,
)


class EcosystemRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    # --- Mentores publicos -----------------------------------------------------------

    async def list_mentors(self, *, only_active: bool = False) -> list[MentorPublico]:
        stmt = select(MentorPublico).order_by(
            MentorPublico.orden.asc(), MentorPublico.mentor_publico_id.asc()
        )
        if only_active:
            stmt = stmt.where(MentorPublico.activo.is_(True))
        return list((await self._session.scalars(stmt)).all())

    async def get_mentor(self, mentor_id: int) -> MentorPublico | None:
        return await self._session.get(MentorPublico, mentor_id)

    async def add_mentor(self, row: MentorPublico) -> MentorPublico:
        self._session.add(row)
        await self._session.flush()
        return row

    async def delete_mentor(self, row: MentorPublico) -> None:
        await self._session.delete(row)
        await self._session.flush()

    # --- Aliados institucionales -----------------------------------------------------

    async def list_allies(
        self, *, only_active: bool = False
    ) -> list[AliadoInstitucional]:
        stmt = select(AliadoInstitucional).order_by(
            AliadoInstitucional.orden.asc(), AliadoInstitucional.aliado_id.asc()
        )
        if only_active:
            stmt = stmt.where(AliadoInstitucional.activo.is_(True))
        return list((await self._session.scalars(stmt)).all())

    async def get_ally(self, ally_id: int) -> AliadoInstitucional | None:
        return await self._session.get(AliadoInstitucional, ally_id)

    async def add_ally(self, row: AliadoInstitucional) -> AliadoInstitucional:
        self._session.add(row)
        await self._session.flush()
        return row

    async def delete_ally(self, row: AliadoInstitucional) -> None:
        await self._session.delete(row)
        await self._session.flush()

    # --- Proyectos vitrina sectorial -------------------------------------------------

    async def list_showcase(
        self, *, only_active: bool = False, sector: str | None = None
    ) -> list[ProyectoVitrina]:
        stmt = select(ProyectoVitrina).order_by(
            ProyectoVitrina.orden.asc(), ProyectoVitrina.proyecto_vitrina_id.asc()
        )
        if only_active:
            stmt = stmt.where(ProyectoVitrina.activo.is_(True))
        if sector:
            stmt = stmt.where(ProyectoVitrina.sector == sector)
        return list((await self._session.scalars(stmt)).all())

    async def get_showcase(self, project_id: int) -> ProyectoVitrina | None:
        return await self._session.get(ProyectoVitrina, project_id)

    async def add_showcase(self, row: ProyectoVitrina) -> ProyectoVitrina:
        self._session.add(row)
        await self._session.flush()
        return row

    async def delete_showcase(self, row: ProyectoVitrina) -> None:
        await self._session.delete(row)
        await self._session.flush()

    # --- Actividades publicas y ferias -----------------------------------------------

    async def list_activities(
        self, *, only_active: bool = False
    ) -> list[tuple[ActividadPublica, int]]:
        counts_sq = (
            select(
                PostulacionFeria.actividad_id.label("aid"),
                func.count(PostulacionFeria.postulacion_feria_id).label("inscritos"),
            )
            .where(PostulacionFeria.estado != "cancelada")
            .group_by(PostulacionFeria.actividad_id)
            .subquery()
        )
        stmt = (
            select(
                ActividadPublica,
                func.coalesce(counts_sq.c.inscritos, 0).label("inscritos"),
            )
            .outerjoin(counts_sq, counts_sq.c.aid == ActividadPublica.actividad_id)
            .order_by(
                ActividadPublica.fecha_inicio.asc(),
                ActividadPublica.actividad_id.asc(),
            )
        )
        if only_active:
            stmt = stmt.where(ActividadPublica.activo.is_(True))
        rows = (await self._session.execute(stmt)).all()
        return [(row[0], int(row[1])) for row in rows]

    async def get_activity(self, activity_id: int) -> ActividadPublica | None:
        return await self._session.get(ActividadPublica, activity_id)

    async def count_active_registrations(self, activity_id: int) -> int:
        stmt = select(func.count(PostulacionFeria.postulacion_feria_id)).where(
            PostulacionFeria.actividad_id == activity_id,
            PostulacionFeria.estado != "cancelada",
        )
        return int((await self._session.scalar(stmt)) or 0)

    async def add_activity(self, row: ActividadPublica) -> ActividadPublica:
        self._session.add(row)
        await self._session.flush()
        return row

    async def delete_activity(self, row: ActividadPublica) -> None:
        await self._session.delete(row)
        await self._session.flush()

    # --- Postulaciones a ferias ------------------------------------------------------

    async def has_active_registration(self, activity_id: int, email: str) -> bool:
        stmt = select(PostulacionFeria.postulacion_feria_id).where(
            PostulacionFeria.actividad_id == activity_id,
            func.lower(PostulacionFeria.email) == email.lower(),
            PostulacionFeria.estado != "cancelada",
        )
        return (await self._session.scalar(stmt)) is not None

    async def add_registration(self, row: PostulacionFeria) -> PostulacionFeria:
        self._session.add(row)
        await self._session.flush()
        return row

    async def get_registration(self, reg_id: int) -> PostulacionFeria | None:
        return await self._session.get(PostulacionFeria, reg_id)

    async def list_registrations(
        self,
        *,
        actividad_id: int | None = None,
        sector: str | None = None,
        estado: str | None = None,
    ) -> list[tuple[PostulacionFeria, str]]:
        stmt = (
            select(PostulacionFeria, ActividadPublica.titulo)
            .join(
                ActividadPublica,
                ActividadPublica.actividad_id == PostulacionFeria.actividad_id,
            )
            .order_by(
                PostulacionFeria.fecha_registro.desc(),
                PostulacionFeria.postulacion_feria_id.desc(),
            )
        )
        if actividad_id is not None:
            stmt = stmt.where(PostulacionFeria.actividad_id == actividad_id)
        if sector is not None:
            stmt = stmt.where(PostulacionFeria.sector == sector)
        if estado is not None:
            stmt = stmt.where(PostulacionFeria.estado == estado)
        rows = (await self._session.execute(stmt)).all()
        return [(row[0], str(row[1])) for row in rows]

    async def fair_counts(self) -> list[tuple[ActividadPublica, int, int]]:
        stmt = (
            select(
                ActividadPublica,
                func.count(
                    case(
                        (
                            PostulacionFeria.estado != "cancelada",
                            PostulacionFeria.postulacion_feria_id,
                        ),
                        else_=None,
                    )
                ).label("total"),
                func.count(
                    case(
                        (
                            PostulacionFeria.estado == "confirmada",
                            PostulacionFeria.postulacion_feria_id,
                        ),
                        else_=None,
                    )
                ).label("confirmadas"),
            )
            .outerjoin(
                PostulacionFeria,
                PostulacionFeria.actividad_id == ActividadPublica.actividad_id,
            )
            .where(ActividadPublica.tipo == "feria")
            .group_by(ActividadPublica.actividad_id)
            .order_by(ActividadPublica.fecha_inicio.asc())
        )
        rows = (await self._session.execute(stmt)).all()
        return [(row[0], int(row[1]), int(row[2])) for row in rows]

    async def sector_counts(self) -> dict[str, int]:
        stmt = (
            select(
                PostulacionFeria.sector,
                func.count(PostulacionFeria.postulacion_feria_id),
            )
            .where(PostulacionFeria.estado != "cancelada")
            .group_by(PostulacionFeria.sector)
        )
        return {str(r[0]): int(r[1]) for r in (await self._session.execute(stmt)).all()}

    async def origin_counts(self) -> dict[str, int]:
        stmt = (
            select(
                PostulacionFeria.origen,
                func.count(PostulacionFeria.postulacion_feria_id),
            )
            .where(PostulacionFeria.estado != "cancelada")
            .group_by(PostulacionFeria.origen)
        )
        return {str(r[0]): int(r[1]) for r in (await self._session.execute(stmt)).all()}
