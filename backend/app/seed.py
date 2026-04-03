import sqlite3
from urllib.parse import quote


def _svg_image(name: str, accent_from: str, accent_to: str) -> str:
    svg = f"""
    <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 720'>
      <defs>
        <linearGradient id='g' x1='0%' y1='0%' x2='100%' y2='100%'>
          <stop offset='0%' stop-color='{accent_from}' />
          <stop offset='100%' stop-color='{accent_to}' />
        </linearGradient>
      </defs>
      <rect width='720' height='720' rx='56' fill='url(#g)' />
      <circle cx='570' cy='140' r='110' fill='rgba(255,255,255,0.28)' />
      <circle cx='150' cy='560' r='150' fill='rgba(255,255,255,0.2)' />
      <path d='M230 420c0-74 60-134 134-134h40c47 0 86 39 86 86 0 17-5 34-14 48 41 12 71 49 71 94 0 56-46 102-102 102H274c-56 0-102-46-102-102 0-45 30-82 72-94-9-14-14-31-14-48z' fill='rgba(255,255,255,0.88)' />
      <text x='64' y='118' fill='white' font-size='36' font-family='Segoe UI, Arial, sans-serif' opacity='0.85'>Amami Signature</text>
      <text x='64' y='646' fill='#4b2f38' font-size='52' font-weight='700' font-family='Segoe UI, Arial, sans-serif'>{name}</text>
    </svg>
    """
    return f"data:image/svg+xml;utf8,{quote(svg)}"


PRODUCTS = [
    {
        "slug": "rose-cloud-cake",
        "name": "Rose Cloud Cake",
        "category": "Cake",
        "collection": "Signature Cakes",
        "tagline": "Vanilla sponge with lychee cream and rose glaze.",
        "description": "A soft layered celebration cake finished with lychee cream, rosewater glaze, and delicate petal notes.",
        "price_cents": 4800,
        "accent_from": "#F8C7D8",
        "accent_to": "#F7E7D5",
        "inventory_count": 12,
        "is_featured": True,
        "is_hero": True,
    },
    {
        "slug": "lavender-macaron-box",
        "name": "Lavender Macaron Box",
        "category": "Macaron",
        "collection": "Parisian Selection",
        "tagline": "Twelve macarons with lavender vanilla ganache.",
        "description": "An elegant assortment of lavender, vanilla, pistachio, and raspberry macarons with a silk-finish shell.",
        "price_cents": 2400,
        "accent_from": "#D9CCFF",
        "accent_to": "#FDE4F2",
        "inventory_count": 20,
    },
    {
        "slug": "ivory-berry-tart",
        "name": "Ivory Berry Tart",
        "category": "Dessert",
        "collection": "Spring Dessert Bar",
        "tagline": "Creme diplomat, berries, and almond sable.",
        "description": "A crisp almond tart shell layered with pastry cream, creme diplomat, and a glossy crown of fresh berries.",
        "price_cents": 1800,
        "accent_from": "#FFE7EC",
        "accent_to": "#F4E9D8",
        "inventory_count": 9,
    },
    {
        "slug": "pistachio-velvet-entremet",
        "name": "Pistachio Velvet Entremet",
        "category": "Cake",
        "collection": "Signature Cakes",
        "tagline": "Pistachio mousse with praline crunch core.",
        "description": "An entremet with pistachio velvet finish, praline feuilletine crunch, and a creamy center.",
        "price_cents": 5200,
        "accent_from": "#DDE9D2",
        "accent_to": "#FFF1DA",
        "inventory_count": 7,
    },
    {
        "slug": "champagne-strawberry-eclair",
        "name": "Champagne Strawberry Eclair",
        "category": "Dessert",
        "collection": "Afternoon Patisserie",
        "tagline": "Choux pastry finished with a blush glaze.",
        "description": "A slender eclair filled with champagne cream and strawberry compote, topped with a soft pink mirror glaze.",
        "price_cents": 1300,
        "accent_from": "#FFD9D2",
        "accent_to": "#FFF1E6",
        "inventory_count": 16,
    },
    {
        "slug": "mango-silk-cheesecake",
        "name": "Mango Silk Cheesecake",
        "category": "Cake",
        "collection": "Seasonal Favourites",
        "tagline": "Bright mango curd over whipped cheesecake.",
        "description": "A chilled cheesecake with airy filling, biscuit base, and a luminous mango finish.",
        "price_cents": 4300,
        "accent_from": "#FFE4A8",
        "accent_to": "#FFF0D5",
        "inventory_count": 11,
    },
    {
        "slug": "sakura-financier-set",
        "name": "Sakura Financier Set",
        "category": "Dessert",
        "collection": "Tea Salon Pairings",
        "tagline": "Brown-butter cakes with sakura glaze.",
        "description": "Tender financiers glazed with sakura icing and finished with toasted almond edges.",
        "price_cents": 1600,
        "accent_from": "#F8D7E4",
        "accent_to": "#FCEFE8",
        "inventory_count": 14,
    },
    {
        "slug": "salted-caramel-opera",
        "name": "Salted Caramel Opera",
        "category": "Cake",
        "collection": "Midnight Collection",
        "tagline": "Coffee almond sponge with caramel ganache.",
        "description": "A glossy opera cake layered with coffee syrup, caramel buttercream, and dark chocolate glaze.",
        "price_cents": 5000,
        "accent_from": "#CFA17B",
        "accent_to": "#F3E2D4",
        "inventory_count": 8,
    },
    {
        "slug": "pearl-citrus-tartelette",
        "name": "Pearl Citrus Tartelette",
        "category": "Dessert",
        "collection": "Spring Dessert Bar",
        "tagline": "Lemon cream with candied citrus pearls.",
        "description": "A bright tart with lemon cream, citrus gel pearls, and a vanilla sable shell.",
        "price_cents": 1500,
        "accent_from": "#FFF1B6",
        "accent_to": "#FEF8E8",
        "inventory_count": 18,
    },
    {
        "slug": "black-sesame-mille-crepe",
        "name": "Black Sesame Mille Crepe",
        "category": "Cake",
        "collection": "Modern Classics",
        "tagline": "Paper-thin crepes with sesame pastry cream.",
        "description": "A mille crepe cake stacked with black sesame cream and a subtle toasted nut finish.",
        "price_cents": 4600,
        "accent_from": "#D8D2D8",
        "accent_to": "#EEE7EF",
        "inventory_count": 5,
    },
    {
        "slug": "hibiscus-berry-parfait",
        "name": "Hibiscus Berry Parfait",
        "category": "Dessert",
        "collection": "Afternoon Patisserie",
        "tagline": "Berry confit layered with hibiscus mousse.",
        "description": "A glass dessert of berry confit, hibiscus mousse, soft sponge, and whipped creme.",
        "price_cents": 1400,
        "accent_from": "#F6BDD0",
        "accent_to": "#FBE7EF",
        "inventory_count": 13,
    },
    {
        "slug": "vanilla-gold-choux-ring",
        "name": "Vanilla Gold Choux Ring",
        "category": "Dessert",
        "collection": "Tea Salon Pairings",
        "tagline": "Vanilla diplomat with crisp choux pearls.",
        "description": "A ring of crisp choux filled with vanilla diplomat cream and brushed with edible gold accents.",
        "price_cents": 2200,
        "accent_from": "#F2E2B9",
        "accent_to": "#FFF4D9",
        "inventory_count": 10,
    },
]


PROMOTIONS = [
    {
        "eyebrow": "Weekend Delivery",
        "title": "Complimentary macaron sleeve on orders over $75",
        "description": "Pair celebration cakes with a pastel macaron sleeve for a high-touch gifting moment.",
        "cta_label": "Shop Pairings",
        "target_slug": "lavender-macaron-box",
        "accent_from": "#F8DCEB",
        "accent_to": "#FFF4E8",
    },
    {
        "eyebrow": "Seasonal Edit",
        "title": "Spring dessert bar now live",
        "description": "Citrus, berry, and sakura textures arranged for an elegant afternoon table.",
        "cta_label": "Explore Spring Menu",
        "target_slug": "ivory-berry-tart",
        "accent_from": "#FCE7D7",
        "accent_to": "#F5E8FF",
    },
]


def seed_database(connection: sqlite3.Connection) -> None:
    existing_product = connection.execute("SELECT id FROM products LIMIT 1").fetchone()
    if existing_product is not None:
        return

    for item in PRODUCTS:
        connection.execute(
            """
            INSERT INTO products (
                slug, name, category, collection, tagline, description, price_cents,
                image_url, accent_from, accent_to, inventory_count, is_featured, is_hero
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item["slug"],
                item["name"],
                item["category"],
                item["collection"],
                item["tagline"],
                item["description"],
                item["price_cents"],
                _svg_image(item["name"], item["accent_from"], item["accent_to"]),
                item["accent_from"],
                item["accent_to"],
                item["inventory_count"],
                int(item.get("is_featured", False)),
                int(item.get("is_hero", False)),
            ),
        )

    for item in PROMOTIONS:
        connection.execute(
            """
            INSERT INTO promotions (
                title, eyebrow, description, cta_label, target_slug,
                accent_from, accent_to, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                item["title"],
                item["eyebrow"],
                item["description"],
                item["cta_label"],
                item["target_slug"],
                item["accent_from"],
                item["accent_to"],
                1,
            ),
        )

    connection.commit()
