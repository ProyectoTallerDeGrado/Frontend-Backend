"""Permite decidir qué documentos se distribuyen al Coach sin conexión."""

import sqlalchemy as sa
from alembic import op

revision = "c49f6f79cf21"
down_revision = "e5a1c7b39d24"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Las guías anteriores ya se distribuían a la app. Las nuevas requieren autorización.
    op.add_column(
        "documentos_conocimiento",
        sa.Column(
            "disponible_sin_conexion",
            sa.Boolean(),
            nullable=False,
            server_default=sa.true(),
        ),
        schema="cieu",
    )
    op.alter_column(
        "documentos_conocimiento",
        "disponible_sin_conexion",
        server_default=sa.false(),
        schema="cieu",
    )


def downgrade() -> None:
    op.drop_column("documentos_conocimiento", "disponible_sin_conexion", schema="cieu")
