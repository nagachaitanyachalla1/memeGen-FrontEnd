const KEYS = {
  MEMES: 'magic_meme_memes',
  REACTIONS: 'magic_meme_reactions',
};

const EMOJIS = ['😂', '🔥', '💀', '🤯', '❤️'];

function defaultReactions() {
  return Object.fromEntries(EMOJIS.map(e => [e, 0]));
}

export function saveMeme(meme) {
  // TODO: Replace with backend API call — localStorage has ~5MB limit per origin
  const memes = getMemes();
  const existing = memes.findIndex(m => m.id === meme.id);
  if (existing >= 0) {
    memes[existing] = meme;
  } else {
    memes.unshift(meme);
  }
  try {
    localStorage.setItem(KEYS.MEMES, JSON.stringify(memes));
    return true;
  } catch {
    console.warn('localStorage quota exceeded — meme not saved');
    return false;
  }
}

export function getMemes() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.MEMES) || '[]');
  } catch {
    return [];
  }
}

export function getMemeById(id) {
  return getMemes().find(m => m.id === id) || null;
}

export function generateMemeId() {
  return 'mm-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function getReactions(memeId) {
  try {
    const all = JSON.parse(localStorage.getItem(KEYS.REACTIONS) || '{}');
    return all[memeId] || defaultReactions();
  } catch {
    return defaultReactions();
  }
}

export function addReaction(memeId, emoji) {
  try {
    const all = JSON.parse(localStorage.getItem(KEYS.REACTIONS) || '{}');
    if (!all[memeId]) all[memeId] = defaultReactions();
    all[memeId][emoji] = (all[memeId][emoji] || 0) + 1;
    localStorage.setItem(KEYS.REACTIONS, JSON.stringify(all));
    return { ...all[memeId] };
  } catch {
    return defaultReactions();
  }
}
