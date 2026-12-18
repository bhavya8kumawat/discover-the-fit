
import streamlit as st
import json
from pathlib import Path

st.set_page_config(
    page_title="DISCOVER THE FIT",
    page_icon="👗",
    layout="wide"
)

project = Path(__file__).resolve().parents[1]
data_folder = project / "data"

approved_file = data_folder / "approved_images.json"

if not approved_file.exists():
    st.error("Approved image collection not found.")
    st.stop()

with open(approved_file, "r", encoding="utf-8") as file:
    images = json.load(file)

st.title("DISCOVER THE FIT")
st.subheader("YOUR STYLE. YOUR DISCOVERY.")
st.write("Find inspiration. Explore aesthetics. Discover your style.")

# Search bar
search = st.text_input("Search fashion inspiration")

# Aesthetic filter
aesthetics = sorted(set(
    image.get("search_query", image.get("aesthetic", "Other"))
    for image in images
))

selected = st.selectbox(
    "Explore an aesthetic",
    ["All Styles"] + aesthetics
)

# Filter images
filtered_images = images

if selected != "All Styles":
    filtered_images = [
        image for image in filtered_images
        if image.get("search_query", image.get("aesthetic", "Other")) == selected
    ]

if search:
    filtered_images = [
        image for image in filtered_images
        if search.lower() in (
            str(image.get("title", "")) + " " +
            str(image.get("tags", ""))
        ).lower()
    ]

st.write(f"Showing {len(filtered_images)} images")

# Gallery
columns = st.columns(4)

for index, image in enumerate(filtered_images):

    with columns[index % 4]:

        image_url = (
            image.get("preview")
            or image.get("thumbnail")
            or image.get("image_url")
        )

        if image_url:
            st.image(image_url, use_container_width=True)

        st.caption(image.get("title") or "Fashion inspiration")

        st.caption(
            "Source: " + image.get("source", "Openverse")
        )

        source_page = (
            image.get("source_page")
            or image.get("foreign_landing_url")
        )

        if source_page:
            st.markdown(f"[View original image]({source_page})")
