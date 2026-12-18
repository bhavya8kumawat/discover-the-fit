
import json
import streamlit as st
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
DATA_FILE = PROJECT / "data" / "approved_images.json"

st.set_page_config(
    page_title="Discover the Fit",
    page_icon="✦",
    layout="wide"
)

AESTHETICS = {
    "Coquette": ["coquette", "bow", "lace", "ribbon", "pink"],
    "Old Money": ["old money", "classic", "elegant", "blazer", "luxury"],
    "Y2K": ["y2k", "2000s", "retro", "metallic", "low rise"],
    "Balletcore": ["balletcore", "ballet", "tutu", "ballet flats"],
    "Streetwear": ["streetwear", "urban", "oversized", "sneaker"],
    "Grunge": ["grunge", "punk", "leather", "distressed"],
    "Boho": ["boho", "bohemian", "fringe", "floral"],
    "Minimalist": ["minimalist", "minimal", "neutral", "simple"]
}

st.markdown("""
<style>
.stApp {
    background: #faf8f5;
}
h1, h2, h3 {
    font-family: Georgia, serif;
}
</style>
""", unsafe_allow_html=True)

st.caption("YOUR STYLE. YOUR DISCOVERY.")
st.title("DISCOVER THE FIT")
st.subheader("Explore fashion your way.")

if not DATA_FILE.exists():
    st.error("Approved image collection not found.")
    st.stop()

with open(DATA_FILE, encoding="utf-8") as file:
    data = json.load(file)

if isinstance(data, dict):
    images = data.get("images", data.get("approved_images", []))
else:
    images = data

images = [
    image for image in images
    if image.get("preview") or image.get("image_url")
]

def get_search_text(image):
    return " ".join([
        str(image.get("title", "")),
        str(image.get("tags", "")),
        str(image.get("search_query", ""))
    ]).lower()

def matches_aesthetic(image, aesthetic):
    keywords = AESTHETICS[aesthetic]
    text = get_search_text(image)

    return any(keyword in text for keyword in keywords)

st.metric("Fashion photographs", len(images))

st.divider()

selected = st.selectbox(
    "Explore an aesthetic",
    ["All Styles"] + list(AESTHETICS.keys())
)

search = st.text_input(
    "Search photos",
    placeholder="Search outfits, colours, styles..."
)

filtered = images

if selected != "All Styles":
    filtered = [
        image for image in filtered
        if matches_aesthetic(image, selected)
    ]

if search:
    filtered = [
        image for image in filtered
        if search.lower() in get_search_text(image)
    ]

st.subheader(f"{selected} · {len(filtered)} photos")

columns = st.columns(3)

for index, image in enumerate(filtered):
    with columns[index % 3]:
        image_url = image.get("preview") or image.get("image_url")

        st.image(image_url, use_container_width=True)

        st.caption(image.get("search_query", "Fashion inspiration"))

        st.write(image.get("title", "Fashion photograph")[:100])

        if image.get("source_page"):
            st.markdown(
                f"[View original photo]({image['source_page']})"
            )

if not filtered:
    st.info("No matching photos yet. We'll improve the collection as we add more sources.")
 