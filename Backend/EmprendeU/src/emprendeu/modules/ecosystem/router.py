"""HTTP del modulo ecosystem (endpoints publicos y gestion del panel)."""

from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from emprendeu.core.client_ip import client_ip
from emprendeu.db.session import get_session
from emprendeu.modules.ecosystem import schemas as s
from emprendeu.modules.ecosystem.service import EcosystemService, get_fair_limiter
from emprendeu.modules.users import CurrentUser, require_staff_permission

router = APIRouter(prefix="/ecosystem", tags=["ecosystem"])

SessionDep = Annotated[AsyncSession, Depends(get_session)]
CanRead = Annotated[CurrentUser, Depends(require_staff_permission("config:consulta"))]
CanEdit = Annotated[
    CurrentUser, Depends(require_staff_permission("config:modificacion"))
]


# --- Publico (sin sesion) ------------------------------------------------------------


@router.get("/public", response_model=s.PublicEcosystemOut)
async def get_public_portal(session: SessionDep) -> s.PublicEcosystemOut:
    """Datos publicos de la landing: mentores, aliados, vitrina sectorial y agenda."""
    return await EcosystemService(session).public_portal()


@router.post(
    "/fairs/{actividad_id}/register",
    response_model=s.FairRegistrationReceived,
    status_code=status.HTTP_201_CREATED,
)
async def register_for_fair(
    actividad_id: int,
    body: s.FairRegistrationCreate,
    session: SessionDep,
    request: Request,
) -> s.FairRegistrationReceived:
    """Formulario publico de registro rapido a ferias universitarias y municipales."""
    return await EcosystemService(
        session, limiter=get_fair_limiter()
    ).register_for_fair(actividad_id, body, client_ip(request))


# --- Mentores publicos (panel) -------------------------------------------------------


@router.get("/mentors", response_model=list[s.PublicMentorOut])
async def list_mentors(session: SessionDep, _: CanRead) -> list[s.PublicMentorOut]:
    return await EcosystemService(session).list_mentors()


@router.post(
    "/mentors",
    response_model=s.PublicMentorOut,
    status_code=status.HTTP_201_CREATED,
)
async def create_mentor(
    body: s.PublicMentorCreate, session: SessionDep, actor: CanEdit
) -> s.PublicMentorOut:
    return await EcosystemService(session).create_mentor(actor.usuario_id, body)


@router.patch("/mentors/{mentor_id}", response_model=s.PublicMentorOut)
async def update_mentor(
    mentor_id: int,
    body: s.PublicMentorUpdate,
    session: SessionDep,
    actor: CanEdit,
) -> s.PublicMentorOut:
    return await EcosystemService(session).update_mentor(
        actor.usuario_id, mentor_id, body
    )


@router.delete("/mentors/{mentor_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_mentor(
    mentor_id: int, session: SessionDep, actor: CanEdit
) -> Response:
    await EcosystemService(session).delete_mentor(actor.usuario_id, mentor_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Aliados institucionales (panel) -------------------------------------------------


@router.get("/allies", response_model=list[s.AllyOut])
async def list_allies(session: SessionDep, _: CanRead) -> list[s.AllyOut]:
    return await EcosystemService(session).list_allies()


@router.post("/allies", response_model=s.AllyOut, status_code=status.HTTP_201_CREATED)
async def create_ally(
    body: s.AllyCreate, session: SessionDep, actor: CanEdit
) -> s.AllyOut:
    return await EcosystemService(session).create_ally(actor.usuario_id, body)


@router.patch("/allies/{ally_id}", response_model=s.AllyOut)
async def update_ally(
    ally_id: int, body: s.AllyUpdate, session: SessionDep, actor: CanEdit
) -> s.AllyOut:
    return await EcosystemService(session).update_ally(actor.usuario_id, ally_id, body)


@router.delete("/allies/{ally_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_ally(ally_id: int, session: SessionDep, actor: CanEdit) -> Response:
    await EcosystemService(session).delete_ally(actor.usuario_id, ally_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Vitrina sectorial (panel) -------------------------------------------------------


@router.get("/showcase", response_model=list[s.ShowcaseProjectOut])
async def list_showcase(
    session: SessionDep,
    _: CanRead,
    sector: s.EcosystemSector | None = None,
) -> list[s.ShowcaseProjectOut]:
    return await EcosystemService(session).list_showcase(sector=sector)


@router.post(
    "/showcase",
    response_model=s.ShowcaseProjectOut,
    status_code=status.HTTP_201_CREATED,
)
async def create_showcase(
    body: s.ShowcaseProjectCreate, session: SessionDep, actor: CanEdit
) -> s.ShowcaseProjectOut:
    return await EcosystemService(session).create_showcase(actor.usuario_id, body)


@router.patch("/showcase/{project_id}", response_model=s.ShowcaseProjectOut)
async def update_showcase(
    project_id: int,
    body: s.ShowcaseProjectUpdate,
    session: SessionDep,
    actor: CanEdit,
) -> s.ShowcaseProjectOut:
    return await EcosystemService(session).update_showcase(
        actor.usuario_id, project_id, body
    )


@router.delete("/showcase/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_showcase(
    project_id: int, session: SessionDep, actor: CanEdit
) -> Response:
    await EcosystemService(session).delete_showcase(actor.usuario_id, project_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Calendario de actividades (panel) -----------------------------------------------


@router.get("/activities", response_model=list[s.PublicActivityOut])
async def list_activities(session: SessionDep, _: CanRead) -> list[s.PublicActivityOut]:
    return await EcosystemService(session).list_activities()


@router.post(
    "/activities",
    response_model=s.PublicActivityOut,
    status_code=status.HTTP_201_CREATED,
)
async def create_activity(
    body: s.PublicActivityCreate, session: SessionDep, actor: CanEdit
) -> s.PublicActivityOut:
    return await EcosystemService(session).create_activity(actor.usuario_id, body)


@router.patch("/activities/{activity_id}", response_model=s.PublicActivityOut)
async def update_activity(
    activity_id: int,
    body: s.PublicActivityUpdate,
    session: SessionDep,
    actor: CanEdit,
) -> s.PublicActivityOut:
    return await EcosystemService(session).update_activity(
        actor.usuario_id, activity_id, body
    )


@router.delete("/activities/{activity_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_activity(
    activity_id: int, session: SessionDep, actor: CanEdit
) -> Response:
    await EcosystemService(session).delete_activity(actor.usuario_id, activity_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# --- Postulaciones a ferias y estadisticas (panel) -----------------------------------


@router.get("/fairs/registrations", response_model=list[s.FairRegistrationOut])
async def list_fair_registrations(
    session: SessionDep,
    _: CanRead,
    actividad_id: int | None = None,
    sector: s.EcosystemSector | None = None,
    estado: s.FairRegistrationStatus | None = None,
) -> list[s.FairRegistrationOut]:
    return await EcosystemService(session).list_fair_registrations(
        actividad_id=actividad_id, sector=sector, estado=estado
    )


@router.patch("/fairs/registrations/{reg_id}", response_model=s.FairRegistrationOut)
async def update_fair_registration(
    reg_id: int,
    body: s.FairRegistrationStatusUpdate,
    session: SessionDep,
    actor: CanEdit,
) -> s.FairRegistrationOut:
    return await EcosystemService(session).update_fair_registration_status(
        actor.usuario_id, reg_id, body.estado
    )


@router.get("/fairs/stats", response_model=s.FairStatsOut)
async def get_fair_stats(session: SessionDep, _: CanRead) -> s.FairStatsOut:
    return await EcosystemService(session).fair_stats()
