import sqlite3
from contextlib import asynccontextmanager
from pathlib import Path
from uuid import uuid4

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .admin.routes import router as admin_router
from .auth.config import AdminAuthConfigurationError, validate_cognito_settings
from .database import DATABASE_PATH, create_db_and_tables, get_connection
from .schemas import (
    CartItemRequest,
    CartItemResponse,
    CatalogSection,
    CheckoutLineItem,
    CheckoutRequest,
    CheckoutResponse,
    HeroContent,
    HomepagePayload,
    ProductCard,
    ProductDetail,
    ProductPagePayload,
    PromotionCard,
)
from .seed import seed_database


UPLOADS_DIR = Path(__file__).resolve().parents[1] / "uploads"


def _price_label(price_cents: int) -> str:
    return f"${price_cents / 100:.2f}"


def _to_product_card(product: sqlite3.Row) -> ProductCard:
    return ProductCard(
        id=product["id"],
        slug=product["slug"],
        name=product["name"],
        category=product["category"],
        collection=product["collection"],
        tagline=product["tagline"],
        price_cents=product["price_cents"],
        price_label=_price_label(product["price_cents"]),
        image_url=product["image_url"],
        accent_from=product["accent_from"],
        accent_to=product["accent_to"],
        inventory_count=product["inventory_count"],
    )


def _to_product_detail(product: sqlite3.Row) -> ProductDetail:
    base = _to_product_card(product)
    return ProductDetail(**base.model_dump(), description=product["description"])


def _section_title(page: int) -> str:
    titles = {
        1: "Best Sellers",
        2: "Celebration Favourites",
        3: "Afternoon Indulgence",
    }
    return titles.get(page, f"Bakery Edit {page}")


def _section_description(page: int) -> str:
    descriptions = {
        1: "Start with the products customers reach for first.",
        2: "Layered cakes and pastries selected for gifting and milestone moments.",
        3: "Lighter pastries and plated desserts designed for lingering browsing.",
    }
    return descriptions.get(page, "A curated continuation of the Amami collection.")


def _paginated_products(connection: sqlite3.Connection, page: int, page_size: int) -> tuple[list[sqlite3.Row], bool, int | None]:
    offset = (page - 1) * page_size
    products = connection.execute(
        """
        SELECT * FROM products
        ORDER BY is_featured DESC, is_hero DESC, id ASC
        LIMIT ? OFFSET ?
        """,
        (page_size, offset),
    ).fetchall()
    total = connection.execute("SELECT COUNT(*) AS total FROM products").fetchone()["total"]
    has_more = total > page * page_size
    next_page = page + 1 if has_more else None
    return products, has_more, next_page


@asynccontextmanager
async def lifespan(_: FastAPI):
    create_db_and_tables()
    (UPLOADS_DIR / "products").mkdir(parents=True, exist_ok=True)
    app.state.product_uploads_dir = UPLOADS_DIR / "products"
    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.row_factory = sqlite3.Row
        seed_database(connection)

    try:
        validate_cognito_settings()
        app.state.admin_auth_config_error = None
    except AdminAuthConfigurationError as exc:
        app.state.admin_auth_config_error = str(exc)

    yield


app = FastAPI(title="Amami Chocolate Factory API", lifespan=lifespan)
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(admin_router)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/homepage", response_model=HomepagePayload)
def get_homepage(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=4, ge=1, le=8),
    connection: sqlite3.Connection = Depends(get_connection),
) -> HomepagePayload:
    hero_product = connection.execute("SELECT * FROM products WHERE is_hero = 1 LIMIT 1").fetchone()
    featured_product = connection.execute("SELECT * FROM products WHERE is_featured = 1 LIMIT 1").fetchone()
    if hero_product is None or featured_product is None:
        raise HTTPException(status_code=500, detail="Seed data is incomplete")

    promotions = connection.execute("SELECT * FROM promotions WHERE is_active = 1 ORDER BY id ASC").fetchall()
    products, has_more, next_page = _paginated_products(connection, page, page_size)
    print(hero_product)
    return HomepagePayload(
        brand_name="Amami Chocolate Factory",
        hero=HeroContent(
            eyebrow="Luxury Bakery Experience",
            title="Pastel pastry moments designed for immediate craving.",
            description="Explore signature cakes, macarons, and plated desserts through a premium storefront built for fast browsing and elegant impulse buying.",
            primary_cta_label="Order Now",
            secondary_cta_label="Browse Collection",
            primary_cta_target="#shop",
            secondary_cta_target="#collections",
            image_url=hero_product["image_url"],
            accent_from=hero_product["accent_from"],
            accent_to=hero_product["accent_to"],
        ),
        featured_product=_to_product_detail(featured_product),
        promotions=[
            PromotionCard(
                id=item["id"],
                eyebrow=item["eyebrow"],
                title=item["title"],
                description=item["description"],
                cta_label=item["cta_label"],
                target_slug=item["target_slug"],
                accent_from=item["accent_from"],
                accent_to=item["accent_to"],
            )
            for item in promotions
        ],
        sections=[
            CatalogSection(
                id=f"section-{page}",
                title=_section_title(page),
                description=_section_description(page),
                products=[_to_product_card(product) for product in products],
            )
        ],
        next_page=next_page,
        has_more=has_more,
    )


@app.get("/api/products", response_model=ProductPagePayload)
def get_products(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=4, ge=1, le=8),
    connection: sqlite3.Connection = Depends(get_connection),
) -> ProductPagePayload:
    products, has_more, next_page = _paginated_products(connection, page, page_size)
    return ProductPagePayload(
        section=CatalogSection(
            id=f"section-{page}",
            title=_section_title(page),
            description=_section_description(page),
            products=[_to_product_card(product) for product in products],
        ),
        next_page=next_page,
        has_more=has_more,
    )


@app.get("/api/products/{product_slug}", response_model=ProductDetail)
def get_product(product_slug: str, connection: sqlite3.Connection = Depends(get_connection)) -> ProductDetail:
    product = connection.execute("SELECT * FROM products WHERE slug = ? LIMIT 1", (product_slug,)).fetchone()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return _to_product_detail(product)


@app.post("/api/cart/items", response_model=CartItemResponse)
def add_cart_item(
    payload: CartItemRequest,
    connection: sqlite3.Connection = Depends(get_connection),
) -> CartItemResponse:
    product = connection.execute("SELECT * FROM products WHERE id = ? LIMIT 1", (payload.product_id,)).fetchone()
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    if payload.quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")
    if product["inventory_count"] < payload.quantity:
        raise HTTPException(status_code=409, detail="Item is currently unavailable in the requested quantity")

    return CartItemResponse(
        product_id=product["id"],
        slug=product["slug"],
        name=product["name"],
        quantity=payload.quantity,
        price_cents=product["price_cents"],
        price_label=_price_label(product["price_cents"]),
        message=f"{product['name']} added to cart.",
    )


@app.post("/api/checkout", response_model=CheckoutResponse)
def checkout_order(
    payload: CheckoutRequest,
    connection: sqlite3.Connection = Depends(get_connection),
) -> CheckoutResponse:
    customer_name = payload.customer_name.strip()
    customer_email = payload.customer_email.strip()

    if not customer_name:
        raise HTTPException(status_code=400, detail="Customer name is required")
    if not customer_email:
        raise HTTPException(status_code=400, detail="Customer email is required")
    if not payload.items:
        raise HTTPException(status_code=400, detail="At least one cart item is required")

    line_items: list[CheckoutLineItem] = []
    subtotal_cents = 0

    for item in payload.items:
        if item.quantity < 1:
            raise HTTPException(status_code=400, detail="Each cart item must have a quantity of at least 1")

        product = connection.execute(
            "SELECT * FROM products WHERE id = ? LIMIT 1",
            (item.product_id,),
        ).fetchone()
        if product is None:
            raise HTTPException(status_code=404, detail="One of the selected products no longer exists")
        if product["inventory_count"] < item.quantity:
            raise HTTPException(
                status_code=409,
                detail=f"{product['name']} is unavailable in the requested quantity",
            )

        line_total_cents = product["price_cents"] * item.quantity
        subtotal_cents += line_total_cents
        line_items.append(
            CheckoutLineItem(
                product_id=product["id"],
                name=product["name"],
                quantity=item.quantity,
                unit_price_cents=product["price_cents"],
                unit_price_label=_price_label(product["price_cents"]),
                line_total_cents=line_total_cents,
                line_total_label=_price_label(line_total_cents),
            )
        )

    order_number = f"AM-{uuid4().hex[:8].upper()}"

    with connection:
        cursor = connection.execute(
            """
            INSERT INTO orders (
                order_number, customer_name, customer_email, customer_phone,
                delivery_notes, subtotal_cents, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                order_number,
                customer_name,
                customer_email,
                payload.customer_phone.strip() if payload.customer_phone else None,
                payload.delivery_notes.strip() if payload.delivery_notes else None,
                subtotal_cents,
                "pending",
            ),
        )
        order_id = cursor.lastrowid

        for line_item in line_items:
            connection.execute(
                """
                INSERT INTO order_items (
                    order_id, product_id, product_name, quantity,
                    unit_price_cents, line_total_cents
                ) VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    order_id,
                    line_item.product_id,
                    line_item.name,
                    line_item.quantity,
                    line_item.unit_price_cents,
                    line_item.line_total_cents,
                ),
            )
            connection.execute(
                "UPDATE products SET inventory_count = inventory_count - ? WHERE id = ?",
                (line_item.quantity, line_item.product_id),
            )

    return CheckoutResponse(
        order_id=order_id,
        order_number=order_number,
        status="pending",
        customer_name=customer_name,
        subtotal_cents=subtotal_cents,
        subtotal_label=_price_label(subtotal_cents),
        items=line_items,
        message="Order received. A bakery specialist will follow up shortly.",
    )
