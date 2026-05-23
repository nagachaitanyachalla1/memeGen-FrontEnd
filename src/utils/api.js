const BASE = "https://memegenerator-6prk.onrender.com";

// Deterministic color from any tone string — works for both old fixed tones and new AI-chosen tones
const PALETTE = [
  "#f5576c", // pink
  "#4facfe", // blue
  "#43e97b", // green
  "#a18cd1", // purple
  "#fda085", // orange
  "#f093fb", // magenta
  "#f7c948", // yellow
  "#00eaff", // cyan
  "#ff6b6b", // coral
  "#4ecdc4", // teal
];

function hashColor(str) {
  if (!str) return "#888";
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
    hash |= 0;
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) {
    // Try to surface the backend's own message (important for 503 AI errors)
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body.message) message = body.message;
    } catch {
      /* ignore parse errors */
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

/**
 * POST /api/memes/suggest
 * @param {File} file  - required, the uploaded photo
 * @param {string} [tone] - optional, user-selected vibe. If omitted, AI picks all 6 tones.
 */
export async function generateSuggestions(file, tone) {
  const form = new FormData();
  form.append("image", file);
  if (tone && tone.trim()) {
    form.append("tone", tone.trim());
  }

  try {
    const suggestions = await request("/api/memes/suggest", {
      method: "POST",
      body: form,
    });
    return suggestions.map(enrichSuggestion);
  } catch (err) {
    // 503 means AI backend is down — propagate a clean message, not a raw HTTP error
    if (err.status === 503) {
      const clean = new Error(
        "AI meme suggestions are not available right now. Please try again in a moment.",
      );
      clean.status = 503;
      throw clean;
    }
    throw err;
  }
}

/**
 * POST /api/memes
 * Saves the fully rendered meme (canvas export as data URL) to the backend.
 */
export async function saveMemeToBackend({
  imageDataUrl,
  topText,
  bottomText,
  tone,
}) {
  return request("/api/memes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      imageDataUrl,
      topText,
      bottomText,
      template: "classic",
      tone: tone || "custom",
    }),
  });
}

/** GET /api/memes — gallery feed, normalized for frontend use. */
export async function fetchGallery() {
  const memes = await request("/api/memes");
  return memes.map(normalizeMeme);
}

/** GET /api/memes/:id — single meme, normalized. */
export async function fetchMeme(id) {
  const meme = await request(`/api/memes/${id}`);
  return normalizeMeme(meme);
}

/** POST /api/memes/:id/react */
export async function reactToMeme(id, emoji) {
  return request(`/api/memes/${id}/react`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emoji }),
  });
}

/** Enrich a backend suggestion with a display color. Tone text is kept as-is (AI-chosen). */
function enrichSuggestion(s) {
  return {
    ...s,
    toneKey: s.tone, // raw backend value, sent back when saving
    toneColor: hashColor(s.tone),
    // s.tone is kept exactly as returned — could be "student-life", "Hinglish", "savage", etc.
  };
}

/** Normalize a backend meme object for GalleryCard / SharedMemePage. */
export function normalizeMeme(m) {
  return {
    ...m,
    imageUrl: m.imageDataUrl || m.imageUrl || null,
    toneColor: hashColor(m.tone),
    // tone: kept as-is from backend — dynamic, AI-chosen
    createdAt: m.createdAt ? new Date(m.createdAt).getTime() : Date.now(),
    reactions: m.reactions || { "😂": 0, "🔥": 0, "💀": 0, "🤯": 0, "❤️": 0 },
  };
}
