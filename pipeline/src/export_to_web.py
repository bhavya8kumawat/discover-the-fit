# Export the reviewed images and collected news into the website's data file.
#
# Reads:   pipeline/data/approved_images.json   (images you approved in the review studio)
#          pipeline/data/pixabay_cache.json     (search query used for each Pixabay image)
#          pipeline/data/daily_discovery.json   (fashion news collected from RSS feeds)
# Writes:  web/src/data/discoveries.json        (used by the React website)

import json
from datetime import datetime, timezone
from pathlib import Path

PIPELINE = Path(__file__).resolve().parent.parent
DATA = PIPELINE / "data"
OUTPUT = PIPELINE.parent / "web" / "src" / "data" / "discoveries.json"

MAX_NEWS = 60

# Keyword -> website category. Checked in order, first match wins.
# Every value must exist in the Category type in web/src/types.ts.
CATEGORY_RULES = [
    (("lehenga",), "Lehenga Inspiration"),
    (("saree", "sari"), "Saree Styling"),
    (("kurti", "salwar"), "Kurti Styling"),
    (("indo western", "indo-western", "fusion"), "Indo-Western"),
    (("indian", "ethnic"), "Indian Ethnic"),
    (("y2k",), "Y2K"),
    (("streetwear", "street", "urban", "harajuku", "grunge"), "Streetwear"),
    (("vintage", "retro"), "Vintage"),
    (("minimal",), "Minimal"),
    (("accessor", "bag", "shoe", "jewel", "sunglasses"), "Accessories"),
    (("summer",), "Summer Outfits"),
    (("winter", "coat"), "Winter Styling"),
    (("casual", "college", "denim"), "Casual Chic"),
    (("korean",), "Korean Fashion"),
    (("beauty", "makeup", "hair"), "Beauty"),
]


def load(name):
    with open(DATA / name, encoding="utf-8") as file:
        return json.load(file)


def pick_category(text):
    text = text.lower()
    for keywords, category in CATEGORY_RULES:
        if any(keyword in text for keyword in keywords):
            return category
    return "Outfits"


def clean_title(raw, fallback):
    # Pixabay titles are comma-separated tags; keep the first few words.
    parts = [p.strip() for p in (raw or "").split(",") if p.strip()]
    title = ", ".join(parts[:3]) if parts else fallback
    return title[:1].upper() + title[1:]


def aesthetic_from_query(query):
    # "grunge fashion" -> "Grunge", "casual college outfit" -> "Casual College"
    words = [w for w in query.split() if w.lower() not in {"fashion", "outfit", "clothing"}]
    return " ".join(words).title()


def pixabay_item(image, query):
    # dict.fromkeys removes repeated tags while keeping their order
    tags = list(dict.fromkeys(t.strip().lower() for t in image.get("tags", "").split(",") if t.strip()))
    # The search query is the most reliable signal; fall back to the photo's tags.
    category = pick_category(query) if query else "Outfits"
    if category == "Outfits":
        category = pick_category(image.get("tags", ""))
    # previewURL is a 150 px thumbnail; the same CDN path serves a 640 px version.
    url = image["preview"].replace("_150.", "_640.")
    title = clean_title(image.get("title"), "Fashion inspiration")
    return {
        "id": image["image_id"],
        "title": title,
        "category": category,
        "aesthetic": aesthetic_from_query(query) or category,
        "tags": tags[:6],
        "image": url,
        "alt": f"{title} (photo from Pixabay)",
        "source": "Pixabay",
        "sourceUrl": image["source_page"],
        "creator": image.get("creator") or "Pixabay contributor",
        "width": 640,
        "height": 800,
    }


def openverse_item(image):
    aesthetic = (image.get("aesthetic") or "Fashion").replace(" fashion", "").strip()
    title = image.get("title") or f"{aesthetic} inspiration"
    licence = image.get("license", "").upper()
    version = image.get("license_version", "")
    return {
        "id": f"openverse_{image['image_id']}",
        "title": title,
        "category": pick_category(f"{aesthetic} {title}"),
        "aesthetic": aesthetic.title(),
        "tags": [aesthetic.lower(), "openverse"],
        "image": image["image_url"],
        "alt": f"{title} (photo via Openverse)",
        "source": "Openverse",
        "sourceUrl": image["source_page"],
        "creator": image.get("creator") or "Unknown creator",
        "license": f"CC {licence} {version}".strip() if licence else None,
        "width": 640,
        "height": 800,
    }


def main():
    approved = load("approved_images.json")
    cache = load("pixabay_cache.json")
    records = cache.get("images", []) if isinstance(cache, dict) else cache
    queries = {r["image_id"]: r.get("search_query", "") for r in records if "image_id" in r}

    inspirations = []
    seen = set()
    for image in approved:
        if image["image_id"] in seen:
            continue
        seen.add(image["image_id"])
        if image.get("source") == "Pixabay" and image.get("preview"):
            inspirations.append(pixabay_item(image, queries.get(image["image_id"], "")))
        elif image.get("image_url"):
            inspirations.append(openverse_item(image))

    news_file = load("daily_discovery.json")
    articles = sorted(
        news_file.get("articles", []),
        key=lambda a: a.get("collected_at", ""),
        reverse=True,
    )
    # Take headlines from each publication in turn so one feed does not fill the page.
    by_source = {}
    for a in articles:
        by_source.setdefault(a.get("source", ""), []).append(a)
    mixed = []
    while any(by_source.values()):
        for items in by_source.values():
            if items:
                mixed.append(items.pop(0))

    news = [
        {
            # Headline, source and link only: the full article stays on the publisher's site.
            "title": a["title"].replace("\ufffd", "'"),
            "source": a["source"],
            "url": a["url"],
            "category": a.get("category", "Other"),
            "collectedAt": a.get("collected_at"),
        }
        for a in mixed[:MAX_NEWS]
        if a.get("title") and a.get("url")
    ]

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT, "w", encoding="utf-8") as file:
        json.dump(
            {
                "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                "newsCollectedAt": news_file.get("updated_at") or (articles[0].get("collected_at") if articles else None),
                "inspirations": inspirations,
                "news": news,
            },
            file,
            ensure_ascii=False,
            indent=2,
        )

    print(f"Exported {len(inspirations)} images and {len(news)} news headlines to {OUTPUT}")


if __name__ == "__main__":
    main()
