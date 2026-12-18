
import json
from pathlib import Path

project_folder = Path(__file__).resolve().parents[1]
data_folder = project_folder / "data"

# Load Openverse images
with open(data_folder / "images.json", "r", encoding="utf-8") as file:
    openverse_images = json.load(file)

# Load approved Pixabay images
with open(data_folder / "approved_images.json", "r", encoding="utf-8") as file:
    pixabay_images = json.load(file)

# Keep the collections separate but combine their records
all_images = openverse_images + pixabay_images

# Remove duplicate IDs
unique_images = {
    image["image_id"]: image
    for image in all_images
}

final_images = list(unique_images.values())

# Save combined collection
output_file = data_folder / "combined_images.json"

with open(output_file, "w", encoding="utf-8") as file:
    json.dump(final_images, file, indent=4, ensure_ascii=False)

print("Openverse images:", len(openverse_images))
print("Approved Pixabay images:", len(pixabay_images))
print("Total unique records:", len(final_images))
print("Saved to:", output_file)
