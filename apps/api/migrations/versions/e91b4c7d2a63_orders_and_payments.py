"""orders and payments"""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "e91b4c7d2a63"
down_revision = "c37d5e9a1f02"
branch_labels = None
depends_on = None


def _belongs_to(table: str, kind: type[sa.types.TypeEngine], **options: bool) -> sa.Column:
    name = {"sandboxes": "sandbox_id", "orders": "order_id"}[table]
    key = sa.ForeignKey(f"{table}.id", ondelete="CASCADE")
    return sa.Column(name, kind(), key, nullable=False, **options)


def upgrade() -> None:
    op.create_table(
        "orders",
        sa.Column("id", sa.Integer(), primary_key=True),
        _belongs_to("sandboxes", sa.Uuid),
        sa.Column("subtotal_cents", sa.Integer(), nullable=False),
        sa.Column("coupon_code", sa.String(20), nullable=True),
        sa.Column("percent_off", sa.Integer(), nullable=True),
        sa.Column("discount_cents", sa.Integer(), nullable=False),
        sa.Column("total_cents", sa.Integer(), nullable=False),
        sa.Column("paid_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_orders_sandbox_id", "orders", ["sandbox_id"])
    op.create_index(
        "orders_one_unpaid",
        "orders",
        ["sandbox_id"],
        unique=True,
        postgresql_where=sa.text("paid_at IS NULL"),
    )
    op.create_table(
        "order_items",
        _belongs_to("orders", sa.Integer, primary_key=True),
        sa.Column("product_id", sa.Integer(), sa.ForeignKey("products.id"), primary_key=True),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("line_cents", sa.Integer(), nullable=False),
    )
    op.create_table(
        "payments",
        sa.Column("id", sa.Integer(), primary_key=True),
        _belongs_to("orders", sa.Integer),
        sa.Column("attempt", sa.Integer(), nullable=False),
        sa.Column("succeeded", sa.Boolean(), nullable=False),
        sa.Column("amount_cents", sa.Integer(), nullable=False),
        sa.UniqueConstraint("order_id", "attempt", name="payments_one_per_attempt"),
    )
    op.create_table(
        "events",
        sa.Column("id", sa.Integer(), primary_key=True),
        _belongs_to("sandboxes", sa.Uuid),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.clock_timestamp(),
            nullable=False,
        ),
        sa.Column("kind", sa.String(40), nullable=False),
        sa.Column("data", JSONB(), nullable=False),
    )
    op.create_index("ix_events_sandbox_id", "events", ["sandbox_id"])


def downgrade() -> None:
    for table in ("events", "payments", "order_items", "orders"):
        op.drop_table(table)
