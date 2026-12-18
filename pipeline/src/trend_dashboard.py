
import json
import streamlit as st
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
DATA_FILE = PROJECT / "data" / "daily_discovery.json"

st.set_page_config(
    page_title="Discover the Fit",
    page_icon="✦",
    layout="wide"
)

st.markdown("""
<style>
.stApp {
    background: #faf8f5;
}
h1, h2, h3 {
    font-family: Georgia, serif;
    color: #292421;
}
.article {
    background: white;
    padding: 22px;
    border-radius: 12px;
    border: 1px solid #eee8e2;
    margin-bottom: 15px;
}
.small-label {
    color: #987c70;
    font-size: 12px;
    letter-spacing: 2px;
    text-transform: uppercase;
}
</style>
""", unsafe_allow_html=True)

st.markdown("<p class='small-label'>YOUR STYLE. YOUR DISCOVERY.</p>",
            unsafe_allow_html=True)

st.title("DISCOVER THE FIT")
st.subheader("The Fashion Discovery Journal")
st.write("Explore fashion stories, trends, designers and creative inspiration.")

if not DATA_FILE.exists():
    st.warning("Run daily_discovery.py first.")
    st.stop()

with open(DATA_FILE, encoding="utf-8") as file:
    data = json.load(file)

articles = data.get("articles", [])

st.divider()

col1, col2 = st.columns(2)

with col1:
    st.metric("Total discoveries", len(articles))

with col2:
    st.metric(
        "Fashion categories",
        len(set(a.get("category", "Other") for a in articles))
    )

st.divider()

categories = ["All"] + sorted(
    set(a.get("category", "Other") for a in articles)
)

selected_category = st.selectbox(
    "Explore a fashion category",
    categories
)

search = st.text_input("Search discoveries", placeholder="Try runway, vintage, designer...")

sources = ["All"] + sorted(
    set(a.get("source", "Unknown") for a in articles)
)

selected_source = st.selectbox("Publication", sources)

filtered = articles

if selected_category != "All":
    filtered = [
        a for a in filtered
        if a.get("category", "Other") == selected_category
    ]

if selected_source != "All":
    filtered = [
        a for a in filtered
        if a.get("source") == selected_source
    ]

if search:
    filtered = [
        a for a in filtered
        if search.lower() in (
            a.get("title", "") + " " +
            a.get("description", "")
        ).lower()
    ]

st.divider()
st.subheader(f"Discoveries ({len(filtered)})")

for article in filtered:
    with st.container(border=True):
        st.caption(
            f"{article.get('category', 'Other')}  ·  "
            f"{article.get('source', 'Unknown')}"
        )

        st.subheader(article.get("title", "Untitled"))

        description = article.get("description", "")
        st.write(description[:350] + ("..." if len(description) > 350 else ""))

        st.markdown(
            f"[Read original article]({article['url']})"
        )

st.divider()
st.caption("DISCOVER THE FIT © 2026 · YOUR STYLE. YOUR DISCOVERY.")
