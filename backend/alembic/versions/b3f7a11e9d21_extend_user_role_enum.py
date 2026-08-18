"""extend user_role enum with new roles

Revision ID: b3f7a11e9d21
Revises: 44d880d97c6c
Create Date: 2026-08-15 13:35:00.000000

"""
from typing import Sequence, Union

from alembic import op
from sqlalchemy import text


revision: str = 'b3f7a11e9d21'
down_revision: Union[str, Sequence[str], None] = '44d880d97c6c'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add new roles to the existing user_role enum."""
    bind = op.get_bind()
    bind.execute(text("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'KNOWLEDGE_MANAGER'"))
    bind.execute(text("ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'SUPPORT_AGENT'"))


def downgrade() -> None:
    """PostgreSQL cannot remove enum values; no-op downgrade."""
    pass