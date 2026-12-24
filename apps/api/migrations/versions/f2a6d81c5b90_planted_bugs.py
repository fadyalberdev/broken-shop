"""planted bugs"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import ARRAY

revision = "f2a6d81c5b90"
down_revision = "e91b4c7d2a63"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "sandboxes",
        sa.Column("coupon_times", sa.Integer(), server_default=sa.text("1"), nullable=False),
    )
    op.add_column(
        "sandboxes",
        sa.Column("bugs", ARRAY(sa.String(30)), server_default=sa.text("'{}'"), nullable=False),
    )


def downgrade() -> None:
    op.drop_column("sandboxes", "bugs")
    op.drop_column("sandboxes", "coupon_times")
