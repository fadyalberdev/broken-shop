"""products in two languages"""

import sqlalchemy as sa
from alembic import op

revision = "8b1f0c2d7e44"
down_revision = "5a4cdbf035f7"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column("products", "name", new_column_name="name_en")
    op.alter_column("products", "description", new_column_name="description_en")
    # Rows that already exist need a value. The seed runs next and writes the real one.
    op.add_column(
        "products", sa.Column("name_ar", sa.String(120), nullable=False, server_default="")
    )
    op.add_column(
        "products", sa.Column("description_ar", sa.Text(), nullable=False, server_default="")
    )
    op.add_column(
        "products", sa.Column("category", sa.String(20), nullable=False, server_default="cameras")
    )
    op.add_column(
        "products", sa.Column("position", sa.Integer(), nullable=False, server_default="0")
    )
    for column in ("name_ar", "description_ar", "category", "position"):
        op.alter_column("products", column, server_default=None)
    op.create_check_constraint(
        "products_category_known",
        "products",
        "category IN ('cameras', 'lenses', 'film', 'gear')",
    )


def downgrade() -> None:
    op.drop_constraint("products_category_known", "products")
    for column in ("position", "category", "description_ar", "name_ar"):
        op.drop_column("products", column)
    op.alter_column("products", "description_en", new_column_name="description")
    op.alter_column("products", "name_en", new_column_name="name")
