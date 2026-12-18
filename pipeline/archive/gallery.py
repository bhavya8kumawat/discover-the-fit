
import streamlit as st
import json
from pathlib import Path

# Page settings
st.set_page_config(
    page_title="DISCOVER THE FIT",
    page_icon="👗",
    layout="wide"
)

# Load image data
project_folder = Path(__file__).resolve().parents[1]
json_file = project_folder / "data" / "images.json"

with open(json_file, "r", encoding="utf-8") as file:
    images = json.load(file)

# Website heading
st.title("DISCOVER THE FIT")
st.subheader("YOUR STYLE. YOUR DISCOVERY.")

st.write("Explore fashion inspiration from different aesthetics.")

# Aesthetic filter
aesthetics = sorted(set(
    image["aesthetic"] for image in images
))

selected_aesthetic = st.selectbox(
    "Choose your fashion aesthetic",
    ["All Aesthetics"] + aesthetics
)

# Filter images
if selected_aesthetic == "All Aesthetics":
    filtered_images = images
else:
    filtered_images = [
        image for image in images
        if image["aesthetic"] == selected_aesthetic
    ]

st.write(f"Showing {len(filtered_images)} images")

# Display gallery
columns = st.columns(4)

for index, image in enumerate(filtered_images):

    with columns[index % 4]:

        image_url = image.get("thumbnail") or image.get("image_url")

        if image_url:
            st.image(image_url, use_container_width=True)

        st.caption(image.get("title") or "Fashion inspiration")
        st.caption("Style: " + image["aesthetic"])
