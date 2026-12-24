"""private carts"""

import sqlalchemy as sa
from alembic import op

revision = "c37d5e9a1f02"
down_revision = "8b1f0c2d7e44"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Rows that already exist need a value. The seed runs next and writes the real one.
    op.add_column(
        "products", sa.Column("sold_out", sa.Boolean(), nullable=False, server_default=sa.false())
    )
    op.alter_column("products", "sold_out", server_default=None)
    op.create_table(
        "coupons",
        sa.Column("code", sa.String(20), primary_key=True),
        sa.Column("percent_off", sa.Integer(), nullable=False),
        sa.CheckConstraint("percent_off BETWEEN 1 AND 100", name="coupons_percent"),
    )
    op.create_table(
        "sandboxes",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column("coupon_code", sa.String(20), sa.ForeignKey("coupons.code"), nullable=True),
    )
    op.create_index("ix_sandboxes_created_at", "sandboxes", ["created_at"])
    op.create_table(
        "cart_items",
        sa.Column(
            "sandbox_id",
            sa.Uuid(),
            sa.ForeignKey("sandboxes.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("product_id", sa.Integer(), sa.ForeignKey("products.id"), primary_key=True),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.CheckConstraint("quantity BETWEEN 1 AND 9", name="cart_items_quantity"),
    )


def downgrade() -> None:
    op.drop_table("cart_items")
    op.drop_table("sandboxes")
    op.drop_table("coupons")
    op.drop_column("products", "sold_out")
