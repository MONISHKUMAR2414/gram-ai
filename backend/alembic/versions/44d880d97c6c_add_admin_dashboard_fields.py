"""add admin dashboard fields

Revision ID: 44d880d97c6c
Revises: ecad717928cd
Create Date: 2026-08-15 13:07:25.166766

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '44d880d97c6c'
down_revision: Union[str, Sequence[str], None] = 'ecad717928cd'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    document_category = sa.Enum('GOVERNMENT', 'AGRICULTURE', 'HEALTHCARE', 'EDUCATION', 'OTHER', name='document_category')
    index_job_stage = sa.Enum('QUEUED', 'EXTRACTING', 'CHUNKING', 'EMBEDDING', 'INDEXING', 'COMPLETED', 'FAILED', name='index_job_stage')
    feedback_rating = sa.Enum('HELPFUL', 'NOT_HELPFUL', name='feedback_rating')

    document_category.create(op.get_bind(), checkfirst=True)
    index_job_stage.create(op.get_bind(), checkfirst=True)
    feedback_rating.create(op.get_bind(), checkfirst=True)

    op.add_column('documents', sa.Column('title', sa.String(length=255), nullable=True))
    op.add_column('documents', sa.Column('category', document_category, nullable=True))
    op.add_column('documents', sa.Column('language', sa.String(length=20), nullable=True))
    op.add_column('documents', sa.Column('state', sa.String(length=50), nullable=True))
    op.add_column('documents', sa.Column('source_url', sa.Text(), nullable=True))
    op.add_column('documents', sa.Column('index_stage', index_job_stage, nullable=True))
    op.add_column('documents', sa.Column('index_progress', sa.Integer(), nullable=False, server_default='0'))

    op.add_column('messages', sa.Column('feedback_rating', feedback_rating, nullable=True))
    op.add_column('messages', sa.Column('feedback_reason', sa.Text(), nullable=True))
    op.add_column('messages', sa.Column('latency_ms', sa.Integer(), nullable=True))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('messages', 'latency_ms')
    op.drop_column('messages', 'feedback_reason')
    op.drop_column('messages', 'feedback_rating')

    op.drop_column('documents', 'index_progress')
    op.drop_column('documents', 'index_stage')
    op.drop_column('documents', 'source_url')
    op.drop_column('documents', 'state')
    op.drop_column('documents', 'language')
    op.drop_column('documents', 'category')
    op.drop_column('documents', 'title')

    sa.Enum(name='document_category').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='index_job_stage').drop(op.get_bind(), checkfirst=True)
    sa.Enum(name='feedback_rating').drop(op.get_bind(), checkfirst=True)