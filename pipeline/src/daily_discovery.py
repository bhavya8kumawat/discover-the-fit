
import json
import requests
import xml.etree.ElementTree as ET

from pathlib import Path
from datetime import datetime, timezone

PROJECT = Path(__file__).resolve().parents[1]
DATA = PROJECT / "data"
DATA.mkdir(exist_ok=True)

OUTPUT = DATA / "daily_discovery.json"

FEEDS = {
    "Vogue": "https://www.vogue.com/feed/rss",
    "Fashionista": "https://fashionista.com/.rss/full/",
    "The Business of Fashion": "https://www.businessoffashion.com/feed/"
}

CATEGORIES = {
    "Fashion Trends": [
        "trend", "aesthetic", "style", "colour", "color",
        "season", "street style", "fashion forecast"
    ],
    "Runway & Fashion Weeks": [
        "runway", "fashion week", "catwalk", "collection",
        "pre-fall", "resort", "couture", "spring/summer",
        "autumn/winter"
    ],
    "Designers & Brands": [
        "designer", "creative director", "fashion house",
        "brand", "label", "designer collection"
    ],
    "Accessories & Products": [
        "bag", "shoe", "sneaker", "jewellery", "jewelry",
        "accessory", "accessories", "handbag", "denim",
        "dress", "jacket"
    ],
    "Textiles & Design": [
        "fabric", "textile", "print", "pattern", "embroidery",
        "silhouette", "craftsmanship", "material"
    ],
    "Fashion Business": [
        "revenue", "retail", "business", "investment",
        "acquisition", "market", "sales", "ceo", "industry"
    ]
}


def classify_article(title, description):
    text = (title + " " + description).lower()

    scores = {}

    for category, keywords in CATEGORIES.items():
        scores[category] = sum(
            1 for keyword in keywords if keyword in text
        )

    best_category = max(scores, key=scores.get)

    if scores[best_category] == 0:
        return "Other"

    return best_category


# Load existing collection first
articles_by_url = {}

if OUTPUT.exists():
    with open(OUTPUT, encoding="utf-8") as file:
        old_data = json.load(file)

    for article in old_data.get("articles", []):
        articles_by_url[article["url"]] = article

print("DISCOVER THE FIT - DAILY DISCOVERY")
print("----------------------------------")

for source, feed_url in FEEDS.items():

    print(f"\nChecking {source}...")

    try:
        response = requests.get(
            feed_url,
            timeout=20,
            headers={"User-Agent": "DiscoverTheFit/1.0"}
        )
        response.raise_for_status()

        root = ET.fromstring(response.content)

        for item in root.findall(".//item"):

            title = item.findtext("title", default="").strip()
            link = item.findtext("link", default="").strip()
            description = item.findtext(
                "description", default=""
            ).strip()

            if not title or not link:
                continue

            category = classify_article(title, description)

            if link in articles_by_url:
                # Refresh category for existing records
                articles_by_url[link]["category"] = category
                continue

            articles_by_url[link] = {
                "title": title,
                "description": description,
                "source": source,
                "url": link,
                "category": category,
                "collected_at": datetime.now(
                    timezone.utc
                ).isoformat()
            }

        print(f"Finished: {source}")

    except Exception as error:
        print(f"Could not read {source}: {error}")


# Save the complete collection
all_articles = list(articles_by_url.values())

category_counts = {}

for article in all_articles:
    category = article.get("category", "Other")
    category_counts[category] = (
        category_counts.get(category, 0) + 1
    )

with open(OUTPUT, "w", encoding="utf-8") as file:
    json.dump({
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "total_articles": len(all_articles),
        "category_counts": category_counts,
        "articles": all_articles
    }, file, indent=4, ensure_ascii=False)

print("\n----------------------------------")
print("TOTAL ARTICLES:", len(all_articles))
print("\nCATEGORY BREAKDOWN:")

for category, count in category_counts.items():
    print(f"{category}: {count}")

print("\nSaved:", OUTPUT)
