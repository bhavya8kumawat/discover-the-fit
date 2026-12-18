
import streamlit as st
import json
from pathlib import Path

st.set_page_config(
    page_title="DISCOVER THE FIT | Image Review",
    page_icon="👗",
    layout="wide"
)

project = Path(__file__).resolve().parents[1]
data = project / "data"
data.mkdir(exist_ok=True)

approved_file = data / "approved_images.json"
rejected_file = data / "rejected_images.json"

# Load Openverse records
with open(data / "images.json", encoding="utf-8") as f:
    openverse = json.load(f)

# Load Pixabay records
with open(data / "pixabay_cache.json", encoding="utf-8") as f:
    pixabay = json.load(f)["images"]

# Combine both sources
all_images = openverse + pixabay

# Load previous decisions
def load_records(path):
    if path.exists():
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    return []

approved = load_records(approved_file)
rejected = load_records(rejected_file)

approved_ids = {x["image_id"] for x in approved}
rejected_ids = {x["image_id"] for x in rejected}

# Remove duplicates
unique_images = {
    image["image_id"]: image
    for image in all_images
    if image.get("image_id")
}

pending = [
    image for image in unique_images.values()
    if image["image_id"] not in approved_ids
    and image["image_id"] not in rejected_ids
]

st.title("DISCOVER THE FIT")
st.subheader("Universal Fashion Review Studio")

st.write("Review fashion images from all our image sources.")

col1, col2, col3 = st.columns(3)
col1.metric("Approved", len(approved))
col2.metric("Rejected", len(rejected))
col3.metric("Pending", len(pending))

if "index" not in st.session_state:
    st.session_state.index = 0

if pending:

    st.progress(
        (len(approved) + len(rejected)) / len(unique_images)
    )

    index = st.session_state.index % len(pending)
    image = pending[index]

    st.write(f"Image {index + 1} of {len(pending)} pending")

    image_url = (
        image.get("thumbnail")
        or image.get("preview")
        or image.get("image_url")
    )

    if image_url:
        st.image(image_url, width=500)

    st.subheader(image.get("title") or "Fashion image")
    st.write("Source:", image.get("source", "Openverse"))
    st.write("Creator:", image.get("creator"))
    st.write("Tags:", image.get("tags", "Not available"))

    st.write("Licence:", image.get("license", "Check source page"))

    source_page = image.get("source_page") or image.get("foreign_landing_url")

    if source_page:
        st.markdown(f"[View original source]({source_page})")

    c1, c2 = st.columns(2)

    with c1:
        if st.button("✅ Approve image", use_container_width=True):
            approved.append(image)

            with open(approved_file, "w", encoding="utf-8") as f:
                json.dump(approved, f, indent=4, ensure_ascii=False)

            st.session_state.index += 1
            st.rerun()

    with c2:
        if st.button("❌ Reject image", use_container_width=True):
            rejected.append(image)

            with open(rejected_file, "w", encoding="utf-8") as f:
                json.dump(rejected, f, indent=4, ensure_ascii=False)

            st.session_state.index += 1
            st.rerun()

else:
    st.success("All images have been reviewed!")
    st.write("Your approved fashion collection is ready for the next stage.")
