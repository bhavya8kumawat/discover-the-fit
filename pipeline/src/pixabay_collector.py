
import os
import json
import time
import requests

from pathlib import Path
from datetime import datetime, timezone, timedelta
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("PIXABAY_API_KEY")

if not api_key:
    raise SystemExit("Pixabay API key not found.")

project = Path(__file__).resolve().parents[1]
data_folder = project / "data"
data_folder.mkdir(exist_ok=True)

archive_file = data_folder / "pixabay_search_archive.json"
combined_file = data_folder / "pixabay_cache.json"

searches = [
    "streetwear outfit",
    "y2k fashion outfit",
    "grunge fashion",
    "vintage clothing outfit",
    "minimalist fashion outfit",
    "casual college outfit",
    "indian indo western fashion",
    "fashion accessories bags shoes",
    "summer fashion outfit",
    "denim outfit fashion"
]

# Load existing archive
archive = {"searches": {}}

if archive_file.exists():
    with open(archive_file, "r", encoding="utf-8") as file:
        archive = json.load(file)

# Migrate old combined cache if needed
elif combined_file.exists():
    with open(combined_file, "r", encoding="utf-8") as file:
        old_cache = json.load(file)

    old_images = old_cache.get("images", [])

    if old_images:
        old_query = old_images[0].get(
            "search_query", "denim outfit fashion"
        )

        archive["searches"][old_query] = {
            "fetched_at": old_cache.get(
                "fetched_at",
                datetime.now(timezone.utc).isoformat()
            ),
            "images": old_images
        }

# Check cached searches
now = datetime.now(timezone.utc)

print("\nDISCOVER THE FIT - AUTOMATIC COLLECTOR")
print("--------------------------------------")

for query in searches:

    cached = archive["searches"].get(query)

    if cached:
        fetched_at = datetime.fromisoformat(cached["fetched_at"])

        if now - fetched_at < timedelta(hours=24):
            print(f"SKIPPED (cached): {query}")
            continue

    print(f"\nSearching: {query}")

    try:
        response = requests.get(
            "https://pixabay.com/api/",
            params={
                "key": api_key,
                "q": query,
                "category": "fashion",
                "image_type": "photo",
                "safesearch": "true",
                "per_page": 100,
                "order": "popular"
            },
            timeout=30
        )

        response.raise_for_status()
        data = response.json()

    except requests.RequestException as error:
        print("Request failed:", error)
        print("Keeping previous saved results.")
        continue

    new_images = []

    for image in data.get("hits", []):

        new_images.append({
            "image_id": f"pixabay_{image['id']}",
            "source": "Pixabay",
            "search_query": query,
            "title": image.get("tags"),
            "tags": image.get("tags"),
            "preview": image.get("previewURL"),
            "source_page": image.get("pageURL"),
            "creator": image.get("user")
        })

    archive["searches"][query] = {
        "fetched_at": datetime.now(timezone.utc).isoformat(),
        "images": new_images
    }

    # Save after every successful search
    with open(archive_file, "w", encoding="utf-8") as file:
        json.dump(archive, file, indent=4, ensure_ascii=False)

    print("Images returned:", len(new_images))

    # Pause between requests
    time.sleep(2)

# Combine all saved searches
unique_images = {}

for search_data in archive["searches"].values():
    for image in search_data["images"]:
        unique_images[image["image_id"]] = image

combined_images = list(unique_images.values())

with open(combined_file, "w", encoding="utf-8") as file:
    json.dump({
        "images": combined_images,
        "total_images": len(combined_images),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }, file, indent=4, ensure_ascii=False)

print("\n--------------------------------------")
print("TOTAL UNIQUE PIXABAY IMAGES:", len(combined_images))
print("Search archive:", archive_file)
print("Combined collection:", combined_file)
print("--------------------------------------")
