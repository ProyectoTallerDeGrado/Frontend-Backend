"""portal del ecosistema y registro a ferias

Revision ID: 8b4e2f91c3a0
Revises: 4941fe5dc407
Create Date: 2026-11-28 20:34:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "8b4e2f91c3a0"
down_revision: str | Sequence[str] | None = "4941fe5dc407"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

S = "cieu"


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "mentores_publicos",
        sa.Column("nombre", sa.String(length=160), nullable=False),
        sa.Column(
            "rol", sa.String(length=40), server_default="docente", nullable=False
        ),
        sa.Column("especialidad", sa.String(length=160), nullable=False),
        sa.Column("institucion", sa.String(length=160), nullable=True),
        sa.Column("biografia", sa.Text(), nullable=True),
        sa.Column("foto_url", sa.String(length=500), nullable=True),
        sa.Column("linkedin_url", sa.String(length=500), nullable=True),
        sa.Column("instagram_url", sa.String(length=500), nullable=True),
        sa.Column("sitio_web_url", sa.String(length=500), nullable=True),
        sa.Column("orden", sa.Integer(), server_default="0", nullable=False),
        sa.Column(
            "activo", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "fecha_creacion",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.Column(
            "mentores_publicosid",
            sa.BigInteger(),
            sa.Identity(always=False),
            nullable=False,
        ),
        sa.CheckConstraint(
            "rol IN ('docente', 'jurado')", name="ck_mentores_publicos_rol"
        ),
        sa.PrimaryKeyConstraint("mentores_publicosid"),
        schema=S,
    )
    op.create_index(
        "ix_mentores_publicos_activo_orden",
        "mentores_publicos",
        ["activo", "orden"],
        unique=False,
        schema=S,
    )

    op.create_table(
        "aliados_institucionales",
        sa.Column("nombre", sa.String(length=160), nullable=False),
        sa.Column(
            "tipo", sa.String(length=40), server_default="entidad", nullable=False
        ),
        sa.Column("descripcion", sa.String(length=300), nullable=True),
        sa.Column("logo_url", sa.String(length=500), nullable=True),
        sa.Column("sitio_web_url", sa.String(length=500), nullable=True),
        sa.Column("orden", sa.Integer(), server_default="0", nullable=False),
        sa.Column(
            "activo", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "fecha_creacion",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.Column(
            "aliados_institucionalesid",
            sa.BigInteger(),
            sa.Identity(always=False),
            nullable=False,
        ),
        sa.CheckConstraint(
            "tipo IN ('entidad', 'ong', 'municipio', 'empresa', 'universidad')",
            name="ck_aliados_institucionales_tipo",
        ),
        sa.PrimaryKeyConstraint("aliados_institucionalesid"),
        schema=S,
    )
    op.create_index(
        "ix_aliados_institucionales_activo_orden",
        "aliados_institucionales",
        ["activo", "orden"],
        unique=False,
        schema=S,
    )

    op.create_table(
        "proyectos_vitrina",
        sa.Column("nombre", sa.String(length=160), nullable=False),
        sa.Column("sector", sa.String(length=40), nullable=False),
        sa.Column("subsector", sa.String(length=120), nullable=True),
        sa.Column("resumen", sa.Text(), nullable=False),
        sa.Column("etapa", sa.String(length=60), nullable=True),
        sa.Column("equipo", sa.String(length=160), nullable=True),
        sa.Column("imagen_url", sa.String(length=500), nullable=True),
        sa.Column("sitio_web_url", sa.String(length=500), nullable=True),
        sa.Column("orden", sa.Integer(), server_default="0", nullable=False),
        sa.Column(
            "activo", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "fecha_creacion",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.Column(
            "proyectos_vitrinaid",
            sa.BigInteger(),
            sa.Identity(always=False),
            nullable=False,
        ),
        sa.CheckConstraint(
            "sector IN ('tecnologica', 'gastronomica', "
            "'textil_artesanal', 'verde_sostenible')",
            name="ck_proyectos_vitrina_sector",
        ),
        sa.PrimaryKeyConstraint("proyectos_vitrinaid"),
        schema=S,
    )
    op.create_index(
        "ix_proyectos_vitrina_sector_orden",
        "proyectos_vitrina",
        ["sector", "orden"],
        unique=False,
        schema=S,
    )

    op.create_table(
        "actividades_publicas",
        sa.Column("titulo", sa.String(length=220), nullable=False),
        sa.Column(
            "tipo", sa.String(length=40), server_default="evento", nullable=False
        ),
        sa.Column(
            "alcance", sa.String(length=40), server_default="local", nullable=False
        ),
        sa.Column("fecha_inicio", sa.DateTime(timezone=True), nullable=False),
        sa.Column("fecha_fin", sa.DateTime(timezone=True), nullable=True),
        sa.Column("lugar", sa.String(length=200), nullable=True),
        sa.Column(
            "modalidad",
            sa.String(length=40),
            server_default="presencial",
            nullable=False,
        ),
        sa.Column("descripcion", sa.Text(), nullable=True),
        sa.Column("enlace_externo", sa.String(length=500), nullable=True),
        sa.Column(
            "registro_feria_abierto",
            sa.Boolean(),
            server_default=sa.text("false"),
            nullable=False,
        ),
        sa.Column("cupos", sa.Integer(), nullable=True),
        sa.Column(
            "activo", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "fecha_creacion",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.Column(
            "actividades_publicasid",
            sa.BigInteger(),
            sa.Identity(always=False),
            nullable=False,
        ),
        sa.CheckConstraint(
            "tipo IN ('feria', 'convocatoria', 'evento')",
            name="ck_actividades_publicas_tipo",
        ),
        sa.CheckConstraint(
            "alcance IN ('local', 'internacional')",
            name="ck_actividades_publicas_alcance",
        ),
        sa.CheckConstraint(
            "modalidad IN ('presencial', 'virtual', 'hibrida')",
            name="ck_actividades_publicas_modalidad",
        ),
        sa.CheckConstraint(
            "fecha_fin IS NULL OR fecha_fin >= fecha_inicio",
            name="ck_actividades_publicas_fechas",
        ),
        sa.CheckConstraint(
            "cupos IS NULL OR cupos > 0",
            name="ck_actividades_publicas_cupos",
        ),
        sa.PrimaryKeyConstraint("actividades_publicasid"),
        schema=S,
    )
    op.create_index(
        "ix_actividades_publicas_activo_fecha",
        "actividades_publicas",
        ["activo", "fecha_inicio"],
        unique=False,
        schema=S,
    )

    op.create_table(
        "postulaciones_feria",
        sa.Column("nombre_emprendimiento", sa.String(length=160), nullable=False),
        sa.Column("sector", sa.String(length=40), nullable=False),
        sa.Column("nombre_contacto", sa.String(length=160), nullable=False),
        sa.Column("email", sa.String(length=254), nullable=False),
        sa.Column("telefono", sa.String(length=35), nullable=True),
        sa.Column(
            "origen", sa.String(length=40), server_default="uagrm", nullable=False
        ),
        sa.Column("descripcion_producto", sa.Text(), nullable=True),
        sa.Column(
            "requiere_energia",
            sa.Boolean(),
            server_default=sa.text("false"),
            nullable=False,
        ),
        sa.Column(
            "estado", sa.String(length=40), server_default="registrada", nullable=False
        ),
        sa.Column(
            "fecha_registro",
            sa.DateTime(timezone=True),
            server_default=sa.text("CURRENT_TIMESTAMP"),
            nullable=False,
        ),
        sa.Column(
            "postulaciones_feriaid",
            sa.BigInteger(),
            sa.Identity(always=False),
            nullable=False,
        ),
        sa.Column("actividades_publicasid", sa.BigInteger(), nullable=False),
        sa.CheckConstraint(
            "sector IN ('tecnologica', 'gastronomica', "
            "'textil_artesanal', 'verde_sostenible')",
            name="ck_postulaciones_feria_sector",
        ),
        sa.CheckConstraint(
            "origen IN ('uagrm', 'egresado', 'externo')",
            name="ck_postulaciones_feria_origen",
        ),
        sa.CheckConstraint(
            "estado IN ('registrada', 'confirmada', 'cancelada')",
            name="ck_postulaciones_feria_estado",
        ),
        sa.ForeignKeyConstraint(
            ["actividades_publicasid"],
            ["cieu.actividades_publicas.actividades_publicasid"],
            name="fk_postulaciones_feria_actividad",
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("postulaciones_feriaid"),
        schema=S,
    )
    op.create_index(
        "ix_postulaciones_feria_actividad",
        "postulaciones_feria",
        ["actividades_publicasid"],
        unique=False,
        schema=S,
    )
    op.create_index(
        "uq_postulaciones_feria_actividad_email",
        "postulaciones_feria",
        ["actividades_publicasid", sa.text("lower(email)")],
        unique=True,
        schema=S,
        postgresql_where=sa.text("estado <> 'cancelada'"),
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(
        "uq_postulaciones_feria_actividad_email",
        table_name="postulaciones_feria",
        schema=S,
    )
    op.drop_index(
        "ix_postulaciones_feria_actividad",
        table_name="postulaciones_feria",
        schema=S,
    )
    op.drop_table("postulaciones_feria", schema=S)
    op.drop_index(
        "ix_actividades_publicas_activo_fecha",
        table_name="actividades_publicas",
        schema=S,
    )
    op.drop_table("actividades_publicas", schema=S)
    op.drop_index(
        "ix_proyectos_vitrina_sector_orden",
        table_name="proyectos_vitrina",
        schema=S,
    )
    op.drop_table("proyectos_vitrina", schema=S)
    op.drop_index(
        "ix_aliados_institucionales_activo_orden",
        table_name="aliados_institucionales",
        schema=S,
    )
    op.drop_table("aliados_institucionales", schema=S)
    op.drop_index(
        "ix_mentores_publicos_activo_orden",
        table_name="mentores_publicos",
        schema=S,
    )
    op.drop_table("mentores_publicos", schema=S)
