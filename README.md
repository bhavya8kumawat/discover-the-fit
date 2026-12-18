# DISCOVER THE FIT

**YOUR STYLE. YOUR DISCOVERY.**

A fashion inspiration and discovery platform. A Python pipeline collects fashion photos and news, I review every image by hand, and a React website presents the approved images and headlines as a searchable inspiration feed.

> Student learning project (BCA, AI & ML), built with the help of AI coding tools: Bolt for the first version of the website and OpenAI Codex for the Python pipeline. All photos belong to their creators and are credited and linked on every card.

![Home page](docs/screenshot-home.png)

## Problem

Fashion inspiration is scattered across stock photo sites, social media and fashion magazines. Searching each one separately is slow, and automatic image search returns many photos that are not really about fashion. The goal of this project is to collect inspiration from several open sources, keep only relevant photos through a human review step, and browse everything in one place by style and category.

## How it works

```mermaid
flowchart LR
    subgraph pipeline["pipeline/ (Python)"]
        OV[Openverse API] --> C1[image_collector.py]
        PX[Pixabay API] --> C2[pixabay_collector.py]
        C1 --> R[Review studio<br/>universal_review.py<br/>Streamlit]
        C2 --> R
        R -->|approve / reject| A[(approved_images.json)]
        RSS[Vogue, Fashionista,<br/>Business of Fashion RSS] --> D[daily_discovery.py]
        D --> N[(daily_discovery.json)]
        A --> E[export_to_web.py]
        N --> E
    end
    E -->|discoveries.json| W
    subgraph web["web/ (React)"]
        W[Inspiration feed + Fashion news]
        P[Live Pexels search] -.->|optional, Supabase Edge Function| W
    end
```

1. **Collect.** `image_collector.py` searches Openverse (Creative Commons images) and `pixabay_collector.py` searches the Pixabay API for style keywords such as streetwear, Y2K, minimalist, vintage and Indo-Western. Results are cached in JSON, and Pixabay searches are reused for 24 hours to avoid extra API calls.
2. **Review.** `universal_review.py` is a Streamlit app that shows one image at a time with its creator, tags and licence. I approve or reject each image. Current data: **201 approved** and **600 rejected** images.
3. **News.** `daily_discovery.py` reads the RSS feeds of Vogue, Fashionista and The Business of Fashion and sorts each headline into a topic (designers and brands, fashion business, trends, runway, accessories) using keyword matching. Current data: **179 headlines**.
4. **Export.** `export_to_web.py` converts the approved images and the latest 60 headlines into `web/src/data/discoveries.json`, mapping each image to a website category from its search query and tags.
5. **Browse.** The React website shows the approved images together with 60 hand-picked Pexels photos, plus a Fashion news section.

## Features

**Website (`web/`)**
- Interactive home screen: a floating Pinterest-style collage of outfit photos that drifts with the cursor (parallax) and lifts on hover to show each look's aesthetic, a rotating headline word, one-click style searches and live counts of looks and headlines
- Masonry inspiration feed with search and filters by category (including Indian ethnic, saree, lehenga and Indo-Western), aesthetic, season and occasion
- Trending aesthetics and style stories that filter the feed
- Save looks and organise them into moodboards (stored in the browser with `localStorage`)
- Featured collections viewer
- Fashion news section with topic filters; each headline links to the original article
- Optional live Pexels search through a Supabase Edge Function, so the API key stays on the server
- Animated 3D hero (Three.js) with a fallback when WebGL is unavailable, responsive layout and reduced-motion support

**Pipeline (`pipeline/`)**
- Image collection from two APIs with caching
- Manual review studio with approve and reject decisions saved to JSON
- RSS news collection with keyword-based topic classification
- Streamlit gallery (`visual_gallery.py`) and news dashboard (`trend_dashboard.py`) for exploring the data in Python
- Export step that connects the pipeline to the website

## Screenshots

| Inspiration feed | Fashion news |
| --- | --- |
| ![Feed](docs/screenshot-feed.png) | ![News](docs/screenshot-news.png) |

![Featured collections](docs/screenshot-collections.png)

## Tech stack

| Part | Tools |
| --- | --- |
| Pipeline | Python, Requests, Streamlit, python-dotenv, xml.etree (RSS parsing), JSON storage |
| Data sources | Openverse API, Pixabay API, publisher RSS feeds, Pexels API (optional live search) |
| Website | React 18, TypeScript, Vite, Tailwind CSS, Three.js (React Three Fiber), Lucide icons |
| Server function | Supabase Edge Function (Deno) |

## Folder structure

```text
discover-the-fit/
├── pipeline/
│   ├── src/
│   │   ├── image_collector.py      # Openverse image search
│   │   ├── pixabay_collector.py    # Pixabay image search (needs API key)
│   │   ├── combine_images.py       # Merges Openverse results with approved images
│   │   ├── universal_review.py     # Streamlit review studio (approve / reject)
│   │   ├── visual_gallery.py       # Streamlit gallery of approved images
│   │   ├── daily_discovery.py      # RSS fashion news collector
│   │   ├── trend_dashboard.py      # Streamlit news dashboard
│   │   ├── check_images.py         # Quick count of collected images per aesthetic
│   │   └── export_to_web.py        # Exports approved images + news to the website
│   ├── archive/                    # Earlier versions of the gallery and review pages
│   ├── data/                       # Collected, approved and rejected image metadata, news
│   ├── requirements.txt
│   └── .env.example
├── web/
│   ├── src/
│   │   ├── components/             # Navbar, hero, feed, cards, news, drawer, modals
│   │   ├── data/                   # Hand-picked content + generated discoveries.json
│   │   ├── hooks/useSaved.ts       # Saved looks and moodboards
│   │   └── services/pexelsApi.ts   # Live search client
│   ├── supabase/functions/pexels-search/   # Server-side Pexels proxy
│   ├── package.json
│   └── .env.example
└── docs/                           # Screenshots
```

## Getting started

### Requirements

- Python 3.10 or newer
- Node.js 18 or newer
- Optional: a free [Pixabay API key](https://pixabay.com/api/docs/) to collect new images
- Optional: a Supabase project and a [Pexels API key](https://www.pexels.com/api/) for live search

### Run the website

```bash
cd web
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173). The feed and news work without any keys, using the data already exported from the pipeline.

To enable live search, copy `web/.env.example` to `web/.env`, fill in your Supabase URL and anon key, deploy `supabase/functions/pexels-search`, and set `PEXELS_API_KEY` as a secret on the Supabase function (never in the browser).

### Run the pipeline

```bash
cd pipeline
python -m venv .venv
.venv\Scripts\activate          # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
copy .env.example .env          # then add your Pixabay key (macOS/Linux: cp)

python src/image_collector.py           # collect Openverse images
python src/pixabay_collector.py         # collect Pixabay images
streamlit run src/universal_review.py   # review and approve images
python src/daily_discovery.py           # collect fashion news
python src/export_to_web.py             # update the website data
```

Optional Streamlit views: `streamlit run src/visual_gallery.py` and `streamlit run src/trend_dashboard.py`.

## Limitations and future improvements

- Image categories and news topics come from simple keyword matching, not a trained model. A next step is to classify images with an image model (for example CLIP) and compare it with my manual review decisions.
- Pixabay images are shown from Pixabay's CDN. Pixabay asks API users not to hotlink images permanently, so a public deployment should download and host the approved images instead.
- Only headlines and links are shown for news, never the article text, to respect the publishers' copyright.
- Saved looks and moodboards live in the browser only; there are no user accounts yet.
- The 3D hero makes the JavaScript bundle large (about 950 KB before compression); it is loaded separately but could be optimised further.
- Legal and footer pages are placeholders.

## Credits

Photos by their creators on [Pexels](https://www.pexels.com), [Pixabay](https://pixabay.com) and [Openverse](https://openverse.org) (licences shown on the source pages). News headlines belong to their publishers and link back to the original articles.

## Author

**Bhavya Kumawat**, BCA student specialising in AI & ML. [GitHub](https://github.com/bhavya8kumawat)
