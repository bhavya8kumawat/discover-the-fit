
import os
import requests
from dotenv import load_dotenv

# Load API key from .env
load_dotenv()

api_key = os.getenv("PIXABAY_API_KEY")

if not api_key:
    print("API key not found. Check your .env file.")
    raise SystemExit

# Pixabay image search
api_url = "https://pixabay.com/api/"

params = {
    "key": api_key,
    "q": "fashion outfit clothing",
    "image_type": "photo",
    "category": "fashion",
    "safesearch": "true",
    "per_page": 10
}

print("Connecting to Pixabay...")

response = requests.get(
    api_url,
    params=params,
    timeout=30
)

print("Status code:", response.status_code)

response.raise_for_status()

data = response.json()

print("Total matching images:", data.get("total"))

for image in data.get("hits", []):

    print("-----------------------------")
    print("Image ID:", image.get("id"))
    print("Tags:", image.get("tags"))
    print("Preview:", image.get("previewURL"))
    print("Image page:", image.get("pageURL"))

print("\nPixabay connection successful!")
