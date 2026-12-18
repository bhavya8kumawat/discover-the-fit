const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "GET" && req.method !== "POST") {
      return json({ error: "Method not allowed" }, 405);
    }

    const input = req.method === "GET"
      ? Object.fromEntries(new URL(req.url).searchParams.entries())
      : await req.json();
    const query = typeof input.query === "string" ? input.query.trim() : "";
    const page = Math.min(Math.max(Number(input.page) || 1, 1), 10);
    const perPage = Math.min(Math.max(Number(input.perPage) || 12, 1), 24);

    if (query.length < 2 || query.length > 120) {
      return json({ error: "Search must be between 2 and 120 characters." }, 400);
    }

    const apiKey = Deno.env.get("PEXELS_API_KEY");
    if (!apiKey) {
      return json({ error: "Live Pexels search is not connected yet." }, 503);
    }

    const url = new URL("https://api.pexels.com/v1/search");
    url.searchParams.set("query", query);
    url.searchParams.set("page", String(page));
    url.searchParams.set("per_page", String(perPage));
    url.searchParams.set("orientation", "portrait");

    const response = await fetch(url, {
      headers: { Authorization: apiKey },
    });

    if (!response.ok) {
      return json({ error: "The photo service could not complete that search." }, response.status);
    }

    const data = await response.json();
    if (!data || !Array.isArray(data.photos)) {
      return json({ error: "The photo service returned an unexpected response." }, 502);
    }

    return json({
      photos: data.photos.map((photo: Record<string, unknown>) => ({
        id: photo.id,
        width: photo.width,
        height: photo.height,
        alt: photo.alt,
        photographer: photo.photographer,
        photographer_url: photo.photographer_url,
        url: photo.url,
        src: photo.src,
      })),
      total_results: data.total_results,
      page: data.page,
      per_page: data.per_page,
    });
  } catch {
    return json({ error: "Live inspiration is temporarily unavailable." }, 500);
  }
});
