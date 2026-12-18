
import streamlit as st
import json
from pathlib import Path

st.set_page_config(
    page_title="Fashion Image Review",
    page_icon="👗",
    layout="wide"
)

project_folder = Path(__file__).resolve().parents[1]
data_folder = project_folder / "data"

cache_file = data_folder / "pixabay_cache.json"
approved_file = data_folder / "approved_images.json"

with open(cache_file, "r", encoding="utf-8") as file:
    cache = json.load(file)

images = cache["images"]

if approved_file.exists():
    with open(approved_file, "r", encoding="utf-8") as file:
        approved = json.load(file)
else:
    approved = []

approved_ids = {
    image["image_id"] for image in approved
}

st.title("DISCOVER THE FIT")
st.subheader("Fashion Image Review Studio")

st.write("Review images and approve only relevant fashion photographs.")

if "current_index" not in st.session_state:
    st.session_state.current_index = 0

remaining = [
    image for image in images
    if image["image_id"] not in approved_ids
]

st.write(f"Approved: {len(approved)}")
st.write(f"Waiting for review: {len(remaining)}")

if not remaining:
    st.success("All Pixabay images have been reviewed!")
else:
    index = st.session_state.current_index % len(remaining)
    image = remaining[index]

    st.image(image["preview"], width=450)

    st.subheader(image["title"])
    st.write("Creator:", image["creator"])
    st.write("Tags:", image["tags"])

    st.markdown(
        f"[View original image on Pixabay]({image['source_page']})"
    )

    col1, col2 = st.columns(2)

    with col1:
        if st.button("Approve Fashion Photo"):
            approved.append(image)

            with open(approved_file, "w", encoding="utf-8") as file:
                json.dump(approved, file, indent=4)

            st.session_state.current_index += 1
            st.rerun()

    with col2:
        if st.button("Reject Image"):
            st.session_state.current_index += 1
            st.rerun()
