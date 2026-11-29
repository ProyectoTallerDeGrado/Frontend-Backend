"""Tablas del portal publico del ecosistema: mentores publicos, aliados,
proyectos de vitrina sectorial, calendario publico y registro a ferias."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Identity,
    Index,
    Integer,
    String,
    Text,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from emprendeu.db.base import Base


class MentorPublico(Base):
    """Docente o jurado especialista visible en el directorio publico."""

    __tablename__ = "mentores_publicos"
    __table_args__ = (
        CheckConstraint(
            "rol IN ('docente', 'jurado')",
            name="ck_mentores_publicos_rol",
        ),
        Index("ix_mentores_publicos_activo_orden", "activo", "orden"),
    )

    nombre: Mapped[str] = mapped_column(String(160))
    rol: Mapped[str] = mapped_column(String(40), server_default="docente")
    especialidad: Mapped[str] = mapped_column(String(160))
    institucion: Mapped[str | None] = mapped_column(String(160))
    biografia: Mapped[str | None] = mapped_column(Text)
    foto_url: Mapped[str | None] = mapped_column(String(500))
    linkedin_url: Mapped[str | None] = mapped_column(String(500))
    instagram_url: Mapped[str | None] = mapped_column(String(500))
    sitio_web_url: Mapped[str | None] = mapped_column(String(500))
    orden: Mapped[int] = mapped_column(Integer, server_default="0")
    activo: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))
    fecha_creacion: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.current_timestamp()
    )
    mentor_publico_id: Mapped[int] = mapped_column(
        "mentores_publicosid", BigInteger, Identity(always=False), primary_key=True
    )


class AliadoInstitucional(Base):
    """Entidad colaboradora u ONG mostrada en el portal de aliados."""

    __tablename__ = "aliados_institucionales"
    __table_args__ = (
        CheckConstraint(
            "tipo IN ('entidad', 'ong', 'municipio', 'empresa', 'universidad')",
            name="ck_aliados_institucionales_tipo",
        ),
        Index("ix_aliados_institucionales_activo_orden", "activo", "orden"),
    )

    nombre: Mapped[str] = mapped_column(String(160))
    tipo: Mapped[str] = mapped_column(String(40), server_default="entidad")
    descripcion: Mapped[str | None] = mapped_column(String(300))
    logo_url: Mapped[str | None] = mapped_column(String(500))
    sitio_web_url: Mapped[str | None] = mapped_column(String(500))
    orden: Mapped[int] = mapped_column(Integer, server_default="0")
    activo: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))
    fecha_creacion: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.current_timestamp()
    )
    aliado_id: Mapped[int] = mapped_column(
        "aliados_institucionalesid",
        BigInteger,
        Identity(always=False),
        primary_key=True,
    )


class ProyectoVitrina(Base):
    """Proyecto destacado clasificado por sector para la vitrina publica."""

    __tablename__ = "proyectos_vitrina"
    __table_args__ = (
        CheckConstraint(
            "sector IN ('tecnologica', 'gastronomica', "
            "'textil_artesanal', 'verde_sostenible')",
            name="ck_proyectos_vitrina_sector",
        ),
        Index("ix_proyectos_vitrina_sector_orden", "sector", "orden"),
    )

    nombre: Mapped[str] = mapped_column(String(160))
    sector: Mapped[str] = mapped_column(String(40))
    subsector: Mapped[str | None] = mapped_column(String(120))
    resumen: Mapped[str] = mapped_column(Text)
    etapa: Mapped[str | None] = mapped_column(String(60))
    equipo: Mapped[str | None] = mapped_column(String(160))
    imagen_url: Mapped[str | None] = mapped_column(String(500))
    sitio_web_url: Mapped[str | None] = mapped_column(String(500))
    orden: Mapped[int] = mapped_column(Integer, server_default="0")
    activo: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))
    fecha_creacion: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.current_timestamp()
    )
    proyecto_vitrina_id: Mapped[int] = mapped_column(
        "proyectos_vitrinaid", BigInteger, Identity(always=False), primary_key=True
    )


class ActividadPublica(Base):
    """Evento, feria o convocatoria visible en el calendario publico."""

    __tablename__ = "actividades_publicas"
    __table_args__ = (
        CheckConstraint(
            "tipo IN ('feria', 'convocatoria', 'evento')",
            name="ck_actividades_publicas_tipo",
        ),
        CheckConstraint(
            "alcance IN ('local', 'internacional')",
            name="ck_actividades_publicas_alcance",
        ),
        CheckConstraint(
            "modalidad IN ('presencial', 'virtual', 'hibrida')",
            name="ck_actividades_publicas_modalidad",
        ),
        CheckConstraint(
            "fecha_fin IS NULL OR fecha_fin >= fecha_inicio",
            name="ck_actividades_publicas_fechas",
        ),
        CheckConstraint(
            "cupos IS NULL OR cupos > 0",
            name="ck_actividades_publicas_cupos",
        ),
        Index("ix_actividades_publicas_activo_fecha", "activo", "fecha_inicio"),
    )

    titulo: Mapped[str] = mapped_column(String(220))
    tipo: Mapped[str] = mapped_column(String(40), server_default="evento")
    alcance: Mapped[str] = mapped_column(String(40), server_default="local")
    fecha_inicio: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    fecha_fin: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    lugar: Mapped[str | None] = mapped_column(String(200))
    modalidad: Mapped[str] = mapped_column(String(40), server_default="presencial")
    descripcion: Mapped[str | None] = mapped_column(Text)
    enlace_externo: Mapped[str | None] = mapped_column(String(500))
    registro_feria_abierto: Mapped[bool] = mapped_column(
        Boolean, server_default=text("false")
    )
    cupos: Mapped[int | None] = mapped_column(Integer)
    activo: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))
    fecha_creacion: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.current_timestamp()
    )
    actividad_id: Mapped[int] = mapped_column(
        "actividades_publicasid", BigInteger, Identity(always=False), primary_key=True
    )

    postulaciones: Mapped[list[PostulacionFeria]] = relationship(
        back_populates="actividad"
    )


class PostulacionFeria(Base):
    """Inscripcion rapida de un emprendimiento a una feria publica."""

    __tablename__ = "postulaciones_feria"
    __table_args__ = (
        CheckConstraint(
            "sector IN ('tecnologica', 'gastronomica', "
            "'textil_artesanal', 'verde_sostenible')",
            name="ck_postulaciones_feria_sector",
        ),
        CheckConstraint(
            "origen IN ('uagrm', 'egresado', 'externo')",
            name="ck_postulaciones_feria_origen",
        ),
        CheckConstraint(
            "estado IN ('registrada', 'confirmada', 'cancelada')",
            name="ck_postulaciones_feria_estado",
        ),
        Index("ix_postulaciones_feria_actividad", "actividades_publicasid"),
        Index(
            "uq_postulaciones_feria_actividad_email",
            "actividades_publicasid",
            func.lower(text("email")),
            unique=True,
            postgresql_where=text("estado <> 'cancelada'"),
        ),
    )

    nombre_emprendimiento: Mapped[str] = mapped_column(String(160))
    sector: Mapped[str] = mapped_column(String(40))
    nombre_contacto: Mapped[str] = mapped_column(String(160))
    email: Mapped[str] = mapped_column(String(254))
    telefono: Mapped[str | None] = mapped_column(String(35))
    origen: Mapped[str] = mapped_column(String(40), server_default="uagrm")
    descripcion_producto: Mapped[str | None] = mapped_column(Text)
    requiere_energia: Mapped[bool] = mapped_column(
        Boolean, server_default=text("false")
    )
    estado: Mapped[str] = mapped_column(String(40), server_default="registrada")
    fecha_registro: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.current_timestamp()
    )
    postulacion_feria_id: Mapped[int] = mapped_column(
        "postulaciones_feriaid", BigInteger, Identity(always=False), primary_key=True
    )
    actividad_id: Mapped[int] = mapped_column(
        "actividades_publicasid",
        BigInteger,
        ForeignKey(
            "actividades_publicas.actividades_publicasid",
            ondelete="RESTRICT",
            name="fk_postulaciones_feria_actividad",
        ),
    )

    actividad: Mapped[ActividadPublica] = relationship(back_populates="postulaciones")
