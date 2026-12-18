// Each language has a small text index and grouped MP3s. Download only the
// activity being used, not the whole book. Cache in-flight loads as well.
async function load(url, asJson, ctx) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await window.fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('Voice pack unavailable');
    if (asJson) return await response.json();
    return await ctx.decodeAudioData(await response.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }
}

function cached(cache, key, loader) {
  let pending = cache.get(key);
  if (pending) cache.delete(key);
  else pending = loader().catch((error) => {
    if (cache.get(key) === pending) cache.delete(key);
    throw error;
  });
  cache.set(key, pending);
  // Keep a few recent activities, not dozens of uncompressed mobile buffers.
  if (cache.size > 3) cache.delete(cache.keys().next().value);
  return pending;
}

export class StoryVoice {
  constructor() {
    this.indexes = new Map();
    this.packs = new Map();
    this.active = null;
  }

  supports(lang) {
    return lang === 'en' || lang === 'zh';
  }

  stop() {
    const token = this.active;
    if (!token) return;
    this.active = null;
    clearTimeout(token.timer);
    if (token.source) {
      token.source.onended = null;
      // start() may itself have failed (e.g. the output was interrupted).
      try { token.source.stop(); } catch { /* never started */ }
      token.source.disconnect();
    }
  }

  async play(ctx, lang, text, onStart, onDone, onFallback) {
    this.stop();
    // A superseded request may warm the cache but can never speak.
    const token = this.active = {};
    const fallback = () => {
      if (this.active !== token) return;
      this.stop();
      onFallback();
    };
    token.timer = setTimeout(fallback, 2500);
    let clipDuration = 0;
    try {
      const index = await cached(this.indexes, lang, () =>
        load(new URL('./voices/' + lang + '.json?v=20261217-voice', import.meta.url), true));
      if (this.active !== token) return;
      const clip = index[text];
      if (!Array.isArray(clip)) return fallback();
      const [name, start, duration] = clip;
      clipDuration = duration;
      const key = lang + '/' + name;
      const buffer = await cached(this.packs, key, () =>
        load(new URL('./voices/' + key, import.meta.url), false, ctx));
      if (this.active !== token) return;
      if (ctx.state !== 'running') await ctx.resume();
      if (this.active !== token) return;
      if (ctx.state !== 'running' || !(start >= 0 && duration > 0 && start + duration <= buffer.duration * 1000 + 1)) {
        return fallback();
      }
      const source = token.source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.onended = () => {
        if (this.active !== token) return;
        source.disconnect();
        this.active = null;
        onDone(true);
      };
      source.start(0, start / 1000, duration / 1000);
      clearTimeout(token.timer);
    } catch {
      return fallback();
    }
    onStart?.(clipDuration);
  }
}
