"""Esquemas Pydantic del modulo ecosystem (portal publico y panel)."""

from __future__ import annotations

from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

EmailValue = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        to_lower=True,
        max_length=254,
        pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
    ),
]

MentorRole = Literal["docente", "jurado"]
AllyType = Literal["entidad", "ong", "municipio", "empresa", "universidad"]
EcosystemSector = Literal[
    "tecnologica",
    "gastronomica",
    "textil_artesanal",
    "verde_sostenible",
]
ActivityType = Literal["feria", "convocatoria", "evento"]
ActivityScope = Literal["local", "internacional"]
ActivityModality = Literal["presencial", "virtual", "hibrida"]
FairOrigin = Literal["uagrm", "egresado", "externo"]
FairRegistrationStatus = Literal["registrada", "confirmada", "cancelada"]


# --- Mentores publicos ---------------------------------------------------------------


class PublicMentorCreate(BaseModel):
    nombre: str = Field(min_length=2, max_length=160)
    rol: MentorRole = "docente"
    especialidad: str = Field(min_length=2, max_length=160)
    institucion: str | None = Field(default=None, max_length=160)
    biografia: str | None = Field(default=None, max_length=1000)
    foto_url: str | None = Field(default=None, max_length=500)
    linkedin_url: str | None = Field(default=None, max_length=500)
    instagram_url: str | None = Field(default=None, max_length=500)
    sitio_web_url: str | None = Field(default=None, max_length=500)
    orden: int = Field(default=0, ge=0, le=9999)
    activo: bool = True


class PublicMentorUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=2, max_length=160)
    rol: MentorRole | None = None
    especialidad: str | None = Field(default=None, min_length=2, max_length=160)
    institucion: str | None = Field(default=None, max_length=160)
    biografia: str | None = Field(default=None, max_length=1000)
    foto_url: str | None = Field(default=None, max_length=500)
    linkedin_url: str | None = Field(default=None, max_length=500)
    instagram_url: str | None = Field(default=None, max_length=500)
    sitio_web_url: str | None = Field(default=None, max_length=500)
    orden: int | None = Field(default=None, ge=0, le=9999)
    activo: bool | None = None


class PublicMentorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    mentor_publico_id: int
    nombre: str
    rol: MentorRole
    especialidad: str
    institucion: str | None
    biografia: str | None
    foto_url: str | None
    linkedin_url: str | None
    instagram_url: str | None
    sitio_web_url: str | None
    orden: int
    activo: bool


# --- Aliados institucionales ---------------------------------------------------------


class AllyCreate(BaseModel):
    nombre: str = Field(min_length=2, max_length=160)
    tipo: AllyType = "entidad"
    descripcion: str | None = Field(default=None, max_length=300)
    logo_url: str | None = Field(default=None, max_length=500)
    sitio_web_url: str | None = Field(default=None, max_length=500)
    orden: int = Field(default=0, ge=0, le=9999)
    activo: bool = True


class AllyUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=2, max_length=160)
    tipo: AllyType | None = None
    descripcion: str | None = Field(default=None, max_length=300)
    logo_url: str | None = Field(default=None, max_length=500)
    sitio_web_url: str | None = Field(default=None, max_length=500)
    orden: int | None = Field(default=None, ge=0, le=9999)
    activo: bool | None = None


class AllyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    aliado_id: int
    nombre: str
    tipo: AllyType
    descripcion: str | None
    logo_url: str | None
    sitio_web_url: str | None
    orden: int
    activo: bool


# --- Vitrina sectorial ---------------------------------------------------------------


class ShowcaseProjectCreate(BaseModel):
    nombre: str = Field(min_length=2, max_length=160)
    sector: EcosystemSector
    subsector: str | None = Field(default=None, max_length=120)
    resumen: str = Field(min_length=5, max_length=1000)
    etapa: str | None = Field(default=None, max_length=60)
    equipo: str | None = Field(default=None, max_length=160)
    imagen_url: str | None = Field(default=None, max_length=500)
    sitio_web_url: str | None = Field(default=None, max_length=500)
    orden: int = Field(default=0, ge=0, le=9999)
    activo: bool = True


class ShowcaseProjectUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=2, max_length=160)
    sector: EcosystemSector | None = None
    subsector: str | None = Field(default=None, max_length=120)
    resumen: str | None = Field(default=None, min_length=5, max_length=1000)
    etapa: str | None = Field(default=None, max_length=60)
    equipo: str | None = Field(default=None, max_length=160)
    imagen_url: str | None = Field(default=None, max_length=500)
    sitio_web_url: str | None = Field(default=None, max_length=500)
    orden: int | None = Field(default=None, ge=0, le=9999)
    activo: bool | None = None


class ShowcaseProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    proyecto_vitrina_id: int
    nombre: str
    sector: EcosystemSector
    subsector: str | None
    resumen: str
    etapa: str | None
    equipo: str | None
    imagen_url: str | None
    sitio_web_url: str | None
    orden: int
    activo: bool


# --- Calendario publico de actividades y ferias --------------------------------------


class PublicActivityCreate(BaseModel):
    titulo: str = Field(min_length=3, max_length=220)
    tipo: ActivityType = "evento"
    alcance: ActivityScope = "local"
    fecha_inicio: datetime
    fecha_fin: datetime | None = None
    lugar: str | None = Field(default=None, max_length=200)
    modalidad: ActivityModality = "presencial"
    descripcion: str | None = Field(default=None, max_length=2000)
    enlace_externo: str | None = Field(default=None, max_length=500)
    registro_feria_abierto: bool = False
    cupos: int | None = Field(default=None, ge=1, le=10000)
    activo: bool = True


class PublicActivityUpdate(BaseModel):
    titulo: str | None = Field(default=None, min_length=3, max_length=220)
    tipo: ActivityType | None = None
    alcance: ActivityScope | None = None
    fecha_inicio: datetime | None = None
    fecha_fin: datetime | None = None
    lugar: str | None = Field(default=None, max_length=200)
    modalidad: ActivityModality | None = None
    descripcion: str | None = Field(default=None, max_length=2000)
    enlace_externo: str | None = Field(default=None, max_length=500)
    registro_feria_abierto: bool | None = None
    cupos: int | None = Field(default=None, ge=1, le=10000)
    activo: bool | None = None


class PublicActivityOut(BaseModel):
    actividad_id: int
    titulo: str
    tipo: ActivityType
    alcance: ActivityScope
    fecha_inicio: datetime
    fecha_fin: datetime | None
    lugar: str | None
    modalidad: ActivityModality
    descripcion: str | None
    enlace_externo: str | None
    registro_feria_abierto: bool
    cupos: int | None
    inscritos: int = 0
    activo: bool


# --- Registro rapido a ferias y estadisticas -----------------------------------------


class FairRegistrationCreate(BaseModel):
    nombre_emprendimiento: str = Field(min_length=2, max_length=160)
    sector: EcosystemSector
    nombre_contacto: str = Field(min_length=2, max_length=160)
    email: EmailValue
    telefono: str | None = Field(default=None, max_length=35)
    origen: FairOrigin = "uagrm"
    descripcion_producto: str | None = Field(default=None, max_length=1000)
    requiere_energia: bool = False


class FairRegistrationReceived(BaseModel):
    postulacion_feria_id: int
    actividad_id: int
    actividad_titulo: str
    codigo_registro: str
    mensaje: str


class FairRegistrationStatusUpdate(BaseModel):
    estado: FairRegistrationStatus


class FairRegistrationOut(BaseModel):
    postulacion_feria_id: int
    actividad_id: int
    actividad_titulo: str
    nombre_emprendimiento: str
    sector: EcosystemSector
    nombre_contacto: str
    email: str
    telefono: str | None
    origen: FairOrigin
    descripcion_producto: str | None
    requiere_energia: bool
    estado: FairRegistrationStatus
    fecha_registro: datetime


class FairCountItem(BaseModel):
    actividad_id: int
    titulo: str
    alcance: ActivityScope
    fecha_inicio: datetime
    cupos: int | None
    registro_feria_abierto: bool
    total: int
    confirmadas: int


class SectorCountItem(BaseModel):
    sector: EcosystemSector
    total: int


class OriginCountItem(BaseModel):
    origen: FairOrigin
    total: int


class FairStatsOut(BaseModel):
    total_inscripciones: int
    total_confirmadas: int
    ferias_abiertas: int
    por_feria: list[FairCountItem]
    por_sector: list[SectorCountItem]
    por_origen: list[OriginCountItem]


# --- Payload publico consolidado para la landing -------------------------------------


class PublicEcosystemOut(BaseModel):
    mentores: list[PublicMentorOut]
    aliados: list[AllyOut]
    proyectos: list[ShowcaseProjectOut]
    actividades: list[PublicActivityOut]
