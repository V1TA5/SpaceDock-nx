"""add created column to gameversion

Revision ID: 2e6fa091a43a
Revises: 95f846ef3825
Create Date: 2026-11-27 08:12:48.960560

"""

# revision identifiers, used by Alembic.
revision = '2e6fa091a43a'
down_revision = '95f846ef3825'

from alembic import op
import sqlalchemy as sa


def upgrade() -> None:
    op.add_column('gameversion', sa.Column('created', sa.DateTime(), nullable=True, server_default=sa.func.now()))


def downgrade() -> None:
    op.drop_column('gameversion', 'created')
