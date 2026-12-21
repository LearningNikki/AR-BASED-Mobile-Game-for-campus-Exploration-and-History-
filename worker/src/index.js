const ALLOWED_ORIGIN = "https://learningnikki.github.io";

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    if (url.pathname !== "/api/chat" || request.method !== "POST") {
      return Response.json({ error: "Not found" }, { status: 404, headers: cors });
    }
    if (origin !== ALLOWED_ORIGIN) return Response.json({ error: "Origin not allowed" }, { status: 403, headers: cors });
    if (!env.GEMINI_API_KEY) return Response.json({ error: "The Gemini API key is not configured on the server." }, { status: 503, headers: cors });
    try {
      const body = await request.json();
      const message = String(body.message || "").slice(0, 4000);
      if (!message.trim()) return Response.json({ error: "Please enter a message." }, { status: 400, headers: cors });
      const brief = String(body.brief || "").slice(0, 3000);
      const scenes = Array.isArray(body.scenes) ? body.scenes.slice(0, 10).map(s => ({
        time: String(s.time || "").slice(0, 30),
        name: String(s.name || "").slice(0, 100),
        desc: String(s.desc || "").slice(0, 500)
      })) : [];
      const parts = [{ text:
        "You are Creator AI Studio, a helpful UGC advertising creative assistant. Help the creator improve hooks, scripts, scene plans, captions, voiceovers and visual direction. Be concise, practical and friendly. Respect product packaging accuracy. Do not invent product claims, clinical results, endorsements or ingredients. If the user asks to change the storyboard, return clear suggested scene edits in readable text; do not claim the app has applied edits unless it has. Use natural Nigerian English when appropriate.\n\nCurrent creative brief:\n" + brief +
        "\n\nCurrent storyboard:\n" + JSON.stringify(scenes) +
        "\n\nCreator's request:\n" + message
      }];
      if (body.image && typeof body.image.data === "string" && body.image.data.length < 5000000) {
        parts.push({ inlineData: { mimeType: String(body.image.mimeType || "image/jpeg"), data: body.image.data } });
        parts.push({ text: "The attached image is the creator's product reference. Describe only visible packaging details and use it to guide your suggestions." });
      }
      const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(env.GEMINI_API_KEY), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0.75, maxOutputTokens: 900 }
        })
      });
      const result = await upstream.json();
      if (!upstream.ok) {
        const msg = result?.error?.message || "Gemini could not complete the request.";
        return Response.json({ error: msg }, { status: upstream.status === 429 ? 429 : 502, headers: cors });
      }
      const reply = (result.candidates || []).flatMap(c => c.content?.parts || []).map(p => p.text || "").join("\n").trim();
      if (!reply) return Response.json({ error: "Gemini returned an empty response. Please try again." }, { status: 502, headers: cors });
      return Response.json({ reply }, { headers: { ...cors, "Cache-Control": "no-store" } });
    } catch (error) {
      return Response.json({ error: "Could not process the AI request. Please try again." }, { status: 400, headers: cors });
    }
  }
};
