import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ALL_LESSONS, NUMBER_WORDS, NUMBER_WORDS_ZH, StoryAudio, UI_COPY } from '../story.js';

const root = new URL('../voices/', import.meta.url);
const indexOf = lang => JSON.parse(readFileSync(new URL(lang + '.json', root), 'utf8'));

for (const lang of ['en', 'zh']) {
  test(lang + ': every spoken number, question, answer, split and hint has a full recording', () => {
    const index = indexOf(lang);
    const t = UI_COPY[lang];
    const spoken = new Set([t.practiceHintAdd, t.playTryAgainSpeak]);
    for (const item of ALL_LESSONS) {
      spoken.add(item.askSpeak[lang]);
      spoken.add(item.solvedSpeak[lang]);
      if (item.op === '-') spoken.add(t.practiceHintSub(item.a, item.b));
    }
    for (let a = 1; a <= 10; a++) {
      spoken.add((lang === 'en' ? NUMBER_WORDS : NUMBER_WORDS_ZH)[a]);
      spoken.add(t.meetIntro(a));
      for (let b = 1; b <= 9; b++) {
        for (const op of ['+', '-']) {
          const c = op === '+' ? a + b : a - b;
          if (c < 1 || c > 10) continue;
          spoken.add(t.playAsk(a, op, b));
          spoken.add(t.playCorrect(a, op, b, c));
          if (op === '+') spoken.add(t.meetSplitSpeak(c, a, b));
        }
      }
    }
    assert.deepEqual(new Set(Object.keys(index)), spoken);
    const ends = new Map();
    for (const [name, offset, ms] of Object.values(index)) {
      assert.match(name, /^[a-z0-9-]+-[a-f0-9]{8}\.mp3$/);
      if (!ends.has(name)) {
        const bytes = readFileSync(new URL(lang + '/' + name, root));
        const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 8);
        assert.ok(name.endsWith('-' + hash + '.mp3'));
      }
      assert.ok(offset >= (ends.get(name) || 0) + 50 && ms >= 280);
      ends.set(name, offset + ms);
    }
  });
}

function device(t) {
  const events = [];
  const fetches = [];
  const clips = indexOf('en');
  const audio = new StoryAudio('en');
  const pack = { duration: 50 };
  audio.unlocked = true;
  audio.ctx = {
    state: 'running',
    decodeAudioData: async () => pack,
    createBufferSource() {
      return {
        start(when, offset, length) { events.push({ source: this, offset, length }); },
        stop() { this.stopped = true; }, connect() {}, disconnect() {},
      };
    },
  };
  globalThis.window = {
    async fetch(url) {
      fetches.push(url.pathname);
      return { ok: true, json: async () => clips, arrayBuffer: async () => new ArrayBuffer(1) };
    },
  };
  t.after(() => { audio.cancelSpeech(); delete globalThis.window; delete globalThis.SpeechSynthesisUtterance; });
  const frame = () => new Promise(resolve => setImmediate(resolve));
  return { events, fetches, audio, clips, frame };
}

test('recordings work without OS speech, reuse the same pack, and cancel stale loads and ended events', async t => {
  const { events, fetches, audio, clips, frame } = device(t);
  const beats = [];
  audio.playCount(3, n => beats.push(n));
  assert.deepEqual(beats, []);
  await frame();
  assert.deepEqual(beats, [1]);
  assert.equal(events[0].offset, clips.One[1] / 1000);
  const previous = events[0].source;
  const oldEnd = previous.onended;
  audio.speak('Two');
  audio.speak('Three');
  await frame();
  assert.equal(previous.stopped, true);
  oldEnd();
  assert.equal(fetches.length, 2);
  assert.equal(events.length, 2);
  assert.equal(events[1].offset, clips.Three[1] / 1000);
  assert.equal(events[1].length, clips.Three[2] / 1000);
  audio.setMuted(true);
  assert.equal(events[1].source.stopped, true);
  audio.setMuted(false);
  audio.speak('Two');
  audio.setLang('zh');
  await frame();
  assert.equal(events.length, 2);
  assert.deepEqual(beats, [1]);
});

test('a fresh page can interrupt a pending download without playing the old clip or a stale fallback', async t => {
  const { events, audio, frame } = device(t);
  const { promise, resolve } = Promise.withResolvers();
  const original = window.fetch;
  window.fetch = url => url.pathname.endsWith('.mp3') ? promise : original(url);
  let stale = false;
  audio.speak('One', { onDone: () => { stale = true; } });
  await frame();
  audio.cancelSpeech();
  resolve({ ok: false });
  await frame();
  assert.deepEqual(events, []);
  assert.equal(stale, false);
});

test('failed pack retries on replay; unknown lines and unsupported media fall back to system speech only once', async t => {
  const { events, audio, frame } = device(t);
  const said = [];
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  window.speechSynthesis = { getVoices: () => [], speak: u => said.push(u.text), cancel() {} };
  const original = window.fetch;
  window.fetch = url => url.pathname.endsWith('.mp3') ? Promise.reject(new Error('offline')) : original(url);
  audio.speak('One');
  await frame();
  window.fetch = original;
  audio.speak('Two');
  await frame();
  assert.equal(events.length, 1);
  audio.speak('Future line');
  await frame();
  assert.deepEqual(said, ['One', 'Future line']);
});
