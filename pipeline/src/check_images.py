
import json
from pathlib import Path
from collections import Counter

project_folder = Path(__file__).resolve().parents[1]
json_file = project_folder / "data" / "images.json"

with open(json_file, "r", encoding="utf-8") as file:
    images = json.load(file)

aesthetic_counts = Counter(
    image["aesthetic"] for image in images
)

print("FASHION IMAGE COLLECTION REPORT")
print("--------------------------------")

for aesthetic, count in aesthetic_counts.items():
    print(f"{aesthetic}: {count} images")

print("--------------------------------")
print("Total images:", len(images))
