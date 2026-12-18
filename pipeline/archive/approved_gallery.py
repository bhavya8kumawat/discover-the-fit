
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

with open(approved_file, "r", encoding="utf-8") as file:
    images = json.load(file)

st.title("DISCOVER THE FIT")
st.subheader("YOUR STYLE. YOUR DISCOVERY.")

st.write("Explore your curated fashion inspiration collection.")

st.write(f"Total approved images: {len(images)}")

# Filter by source
sources = sorted(set(
    image.get("source", "Openverse")
    for image in images
))

selected_source = st.selectbox(
    "Image source",
    ["All Sources"] + sources
)

if selected_source != "All Sources":
    images = [
        image for image in images
        if image.get("source", "Openverse") == selected_source
    ]

# Display images
columns = st.columns(4)

for index, image in enumerate(images):

    with columns[index % 4]:

        url = (
            image.get("preview")
            or image.get("thumbnail")
            or image.get("image_url")
        )

        if url:
            st.image(url, use_container_width=True)

        st.caption(image.get("title") or "Fashion inspiration")
        st.caption(image.get("source", "Openverse"))

        link = image.get("source_page") or image.get("foreign_landing_url")

        if link:
            st.markdown(f"[View original]({link})")
