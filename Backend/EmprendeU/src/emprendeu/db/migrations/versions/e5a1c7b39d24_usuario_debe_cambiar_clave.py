"""usuario.debe_cambiar_clave

La clave temporal que genera el sistema (alta por administracion, registro de
emprendedor y admision) obliga a cambiarla en el primer ingreso. Las cuentas
existentes quedan en false.

Revision ID: e5a1c7b39d24
Revises: 8c3af904585b
Create Date: 2026-11-30 21:30:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "e5a1c7b39d24"
down_revision: str | Sequence[str] | None = "8c3af904585b"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "usuario",
        sa.Column(
            "debe_cambiar_clave",
            sa.Boolean(),
            server_default="false",
            nullable=False,
        ),
        schema="cieu",
    )


def downgrade() -> None:
    op.drop_column("usuario", "debe_cambiar_clave", schema="cieu")
