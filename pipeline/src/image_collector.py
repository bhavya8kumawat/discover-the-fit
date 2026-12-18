
import requests
import json
import time
from pathlib import Path

api_url = "https://api.openverse.org/v1/images/"

searches = {
    "Streetwear": [
        "streetwear fashion",
        "street style outfit"
    ],
    "Y2K": [
        "Y2K fashion",
        "2000s fashion outfit"
    ],
    "Old Money": [
        "old money fashion",
        "preppy fashion outfit"
    ],
    "Grunge": [
        "grunge fashion",
        "alternative fashion outfit"
    ],
    "Clean Girl": [
        "clean minimalist fashion",
        "minimalist casual outfit"
    ],
    "Baddie": [
        "baddie fashion outfit",
        "trendy casual fashion"
    ],
    "Vintage": [
        "vintage clothing outfit",
        "retro fashion outfit"
    ],
    "Indo Western": [
        "indo western outfit",
        "Indian fusion fashion"
    ]
}

project_folder = Path(__file__).resolve().parents[1]
data_folder = project_folder / "data"
data_folder.mkdir(exist_ok=True)

json_file = data_folder / "images.json"

# Load existing records so we don't lose them
if json_file.exists():
    with open(json_file, "r", encoding="utf-8") as file:
        existing_images = json.load(file)
else:
    existing_images = []

image_records = {
    image["image_id"]: image
    for image in existing_images
    if image.get("image_id")
}

for aesthetic, queries in searches.items():

    for query in queries:

        print(f"\nSearching: {query}")

        params = {
            "q": query,
            "page_size": 20,
            "license_type": "commercial",
            "category": "photograph",
            "mature": "false"
        }

        try:
            response = requests.get(
                api_url,
                params=params,
                timeout=30
            )

            response.raise_for_status()
            data = response.json()

            results = data.get("results", [])
            print("Results received:", len(results))

            for image in results:

                image_id = image.get("id")

                if not image_id:
                    continue

                if image_id not in image_records:
                    image_records[image_id] = {
                        "image_id": image_id,
                        "title": image.get("title"),
                        "creator": image.get("creator"),
                        "image_url": image.get("url"),
                        "thumbnail": image.get("thumbnail"),
                        "source_page": image.get("foreign_landing_url"),
                        "license": image.get("license"),
                        "license_version": image.get("license_version"),
                        "license_url": image.get("license_url"),
                        "attribution": image.get("attribution"),
                        "aesthetic": aesthetic
                    }

            time.sleep(1.5)

        except requests.RequestException as error:
            print("Search failed:", error)

# Save combined collection
final_images = list(image_records.values())

with open(json_file, "w", encoding="utf-8") as file:
    json.dump(
        final_images,
        file,
        indent=4,
        ensure_ascii=False
    )

print("\n-----------------------------")
print("Collection completed!")
print("Previous images:", len(existing_images))
print("Total unique images:", len(final_images))
print("Saved to:", json_file)
