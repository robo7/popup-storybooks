// story.js — Complete 1-10 Shape-Matched Bilingual (EN / ZH) Number Meadow curriculum + short playful toy-marimba chimes & natural speech.
// Every number 1..10 has its own category with 2 addition + 2 subtraction lessons matched to the 3D block geometry.

import { StoryVoice } from './story-voice.js?v=20261218-4';

export const NUMBER_WORDS = [
  'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen',
];
export const NUMBER_WORDS_ZH = [
  '零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八',
];
let _lastAnswerSlot = -1;

function equationWords(a, op, b, lang) {
  if (lang === 'zh') return `${NUMBER_WORDS_ZH[a]}${op === '+' ? '加' : '减'}${NUMBER_WORDS_ZH[b]}`;
  return `${NUMBER_WORDS[a]} ${op === '+' ? 'plus' : 'minus'} ${NUMBER_WORDS[b].toLowerCase()}`;
}

export const UI_COPY = {
  en: {
    pageTitle: 'Number Meadow — 1–10 Pop-Up Storybook',
    foldBook: 'Fold Book',
    openBook: 'Open Book',
    modeMeet: 'Meet 1–10',
    modePractice: 'Practice',
    langSwitch: '中文',
    langAria: 'Switch to Chinese',
    soundToggleAria: 'Toggle sound',
    tapToRead: 'Tap to Read',
    practiceTabQuiz: '1–10 Quizzes',
    practiceTabCustom: 'Add & Subtract',
    pickTopic: '1–10',
    prev: 'Back',
    next: 'Next',
    addTag: 'Add',
    subTag: 'Subtract',
    playAsk: (a, op, b) => `What is ${equationWords(a, op, b, 'en')}?`,
    playCorrect: (a, op, b, ans) => `${equationWords(a, op, b, 'en')} equals ${NUMBER_WORDS[ans].toLowerCase()}!`,
    playTryAgainSpeak: 'Try another number!',
    practiceHintSub: (a, b) => `Start at ${NUMBER_WORDS[a]}. Count back ${NUMBER_WORDS[b]}.`,
    practiceHintAdd: 'Count them together!',
    meetIntro: (n) => `I am ${NUMBER_WORDS[n]}!`,
    meetSplitSpeak: (n, a, b) => `${equationWords(a, '+', b, 'en')} equals ${NUMBER_WORDS[n].toLowerCase()}!`,
    previousNumber: 'Previous number',
    nextNumber: 'Next number',
    countOne: 'Count to 1',
    makeNumber: (n) => `Make ${n}`,
    nextSum: 'Next sum',
    wholeNumber: (n) => `Show ${n}`,
    splitLabel: 'Ways to add',
  },
  zh: {
    pageTitle: '数字草坪 — 1–10 立体书启蒙',
    foldBook: '合上书',
    openBook: '打开书',
    modeMeet: '认识 1–10',
    modePractice: '做练习',
    langSwitch: 'EN',
    langAria: 'Switch to English',
    soundToggleAria: '开关声音',
    tapToRead: '点我朗读',
    practiceTabQuiz: '1–10 练习',
    practiceTabCustom: '自由加减',
    pickTopic: '选题',
    prev: '上一题',
    next: '下一题',
    addTag: '加法',
    subTag: '减法',
    playAsk: (a, op, b) => `${equationWords(a, op, b, 'zh')}等于几？`,
    playCorrect: (a, op, b, ans) => `${equationWords(a, op, b, 'zh')}等于${NUMBER_WORDS_ZH[ans]}！`,
    playTryAgainSpeak: '换个数字试试！',
    practiceHintSub: (a, b) => `从${NUMBER_WORDS_ZH[a]}开始，往回数${NUMBER_WORDS_ZH[b]}下。`,
    practiceHintAdd: '一起数一数！',
    meetIntro: (n) => `我是${NUMBER_WORDS_ZH[n]}！`,
    meetSplitSpeak: (n, a, b) => `${equationWords(a, '+', b, 'zh')}等于${NUMBER_WORDS_ZH[n]}！`,
    previousNumber: '上一个数字',
    nextNumber: '下一个数字',
    countOne: '数一数',
    makeNumber: (n) => `拆一拆 ${n}`,
    nextSum: '换个加法',
    wholeNumber: (n) => `回到 ${n}`,
    splitLabel: '加法组合',
  },
};

/**
 * Shape-matched 1-10 curriculum:
 * Block geometries in blocks.js:
 *   1 (1x1), 2 (1x2), 3 (1x3), 4 (2x2), 5 (1x5),
 *   6 (2x3), 7 (1x7), 8 (2x4), 9 (3x3), 10 (2x5).
 * Every number group 1..10 contains 2 addition + 2 subtraction equations matched to those exact shapes
 * (e.g., 4 -> 2+2=4, 1+3=4, 5-1=4, 8-4=4; 6 -> 3+3=6, 4+2=6, 8-2=6, 9-3=6; 10 -> 5+5=10, 6+4=10, 10-5=5, 10-2=8).
 */
const CURRICULUM_SPECS = {
  1: [
    { a: 1, op: '+', b: 1, ans: 2 },
    { a: 1, op: '+', b: 2, ans: 3 },
    { a: 2, op: '-', b: 1, ans: 1 },
    { a: 3, op: '-', b: 2, ans: 1 },
  ],
  2: [
    { a: 1, op: '+', b: 1, ans: 2 },
    { a: 2, op: '+', b: 2, ans: 4 },
    { a: 3, op: '-', b: 1, ans: 2 },
    { a: 4, op: '-', b: 2, ans: 2 },
  ],
  3: [
    { a: 2, op: '+', b: 1, ans: 3 },
    { a: 1, op: '+', b: 2, ans: 3 },
    { a: 4, op: '-', b: 1, ans: 3 },
    { a: 6, op: '-', b: 3, ans: 3 },
  ],
  4: [
    { a: 2, op: '+', b: 2, ans: 4 },
    { a: 1, op: '+', b: 3, ans: 4 },
    { a: 5, op: '-', b: 1, ans: 4 },
    { a: 8, op: '-', b: 4, ans: 4 },
  ],
  5: [
    { a: 3, op: '+', b: 2, ans: 5 },
    { a: 4, op: '+', b: 1, ans: 5 },
    { a: 6, op: '-', b: 1, ans: 5 },
    { a: 10, op: '-', b: 5, ans: 5 },
  ],
  6: [
    { a: 3, op: '+', b: 3, ans: 6 },
    { a: 4, op: '+', b: 2, ans: 6 },
    { a: 8, op: '-', b: 2, ans: 6 },
    { a: 9, op: '-', b: 3, ans: 6 },
  ],
  7: [
    { a: 5, op: '+', b: 2, ans: 7 },
    { a: 4, op: '+', b: 3, ans: 7 },
    { a: 8, op: '-', b: 1, ans: 7 },
    { a: 10, op: '-', b: 3, ans: 7 },
  ],
  8: [
    { a: 4, op: '+', b: 4, ans: 8 },
    { a: 6, op: '+', b: 2, ans: 8 },
    { a: 9, op: '-', b: 1, ans: 8 },
    { a: 10, op: '-', b: 2, ans: 8 },
  ],
  9: [
    { a: 6, op: '+', b: 3, ans: 9 },
    { a: 5, op: '+', b: 4, ans: 9 },
    { a: 10, op: '-', b: 1, ans: 9 },
    { a: 9, op: '-', b: 3, ans: 6 },
  ],
  10: [
    { a: 5, op: '+', b: 5, ans: 10 },
    { a: 6, op: '+', b: 4, ans: 10 },
    { a: 10, op: '-', b: 5, ans: 5 },
    { a: 10, op: '-', b: 2, ans: 8 },
  ],
};

function blockScale(n) {
  if (n === 7) return 0.76;
  if (n === 10) return 0.86;
  if (n === 8 || n === 5) return 0.92;
  return 1;
}

function blockCols(n) {
  if (n === 9) return 3;
  if (n === 4 || n === 6 || n === 8 || n === 10) return 2;
  return 1;
}

function buildLessonStage(a, op, b) {
  const leftW = blockCols(a) * 1.4;
  const rightW = blockCols(b) * 1.4;
  return {
    actors: [
      { n: a, x: -(2.5 + leftW * 0.68), z: -3.4, scale: blockScale(a) },
      { n: b, x: 2.5 + rightW * 0.68, z: -3.4, scale: blockScale(b) },
    ],
    operator: { sym: op, x: 0, z: -3.2 },
    props: [],
  };
}

function buildAnswerStage(ans) {
  return {
    actors: [{ n: ans, x: 0, z: -3.5, scale: blockScale(ans) }],
    props: [],
  };
}

function countSeq(n, lang) {
  const arr = [];
  for (let i = 1; i <= Math.min(n, 10); i++) {
    arr.push(lang === 'zh' ? NUMBER_WORDS_ZH[i] : NUMBER_WORDS[i]);
  }
  return lang === 'zh' ? arr.join('、') : arr.join(', ');
}

function buildLesson(groupNum, slotIdx, { a, op, b, ans }) {
  const glyph = op === '+' ? '+' : '−';
  const enOp = op === '+' ? 'plus' : 'minus';
  const zhOp = op === '+' ? '加' : '减';
  const isAdd = op === '+';

  return {
    id: `${groupNum}-${slotIdx}`,
    group: groupNum,
    slot: slotIdx, // 0,1 = add; 2,3 = sub
    kind: isAdd ? 'add' : 'sub',
    a,
    op,
    b,
    answer: ans,
    equation: `${a} ${glyph} ${b}`,
    questionEq: `${a} ${glyph} ${b} = ?`,
    solvedEq: `${a} ${glyph} ${b} = ${ans}`,
    choices: makeChoices(ans),
    stage: buildLessonStage(a, op, b),
    answerStage: buildAnswerStage(ans),
    askSpeak: {
      en: UI_COPY.en.playAsk(a, op, b),
      zh: UI_COPY.zh.playAsk(a, op, b),
    },
    solvedSpeak: {
      en: UI_COPY.en.playCorrect(a, op, b, ans),
      zh: UI_COPY.zh.playCorrect(a, op, b, ans),
    },
    beats: [
      {
        duration: 2.8,
        equation: `${a} ${glyph} ${b}`,
        speak: {
          en: `${NUMBER_WORDS[a]} ${enOp} ${NUMBER_WORDS[b]}.`,
          zh: `${NUMBER_WORDS_ZH[a]}${zhOp}${NUMBER_WORDS_ZH[b]}。`,
        },
        stage: buildLessonStage(a, op, b),
        hopAll: true,
      },
      {
        duration: 0.95,
        equation: `${a} ${glyph} ${b} →`,
        glideToCenter: isAdd,
        glideSplitRight: !isAdd,
      },
      {
        duration: 3.1,
        equation: `${a} ${glyph} ${b} = ${ans}`,
        speak: {
          en: `${NUMBER_WORDS[a]} ${enOp} ${NUMBER_WORDS[b]} equals ${NUMBER_WORDS[ans]}! ${ans <= 5 ? countSeq(ans, 'en') + '!' : ''}`.trim(),
          zh: `${NUMBER_WORDS_ZH[a]}${zhOp}${NUMBER_WORDS_ZH[b]}等于${NUMBER_WORDS_ZH[ans]}！${ans <= 5 ? countSeq(ans, 'zh') + '！' : ''}`.trim(),
        },
        stage: buildAnswerStage(ans),
        celebrate: true,
      },
    ],
  };
}

/** 10 Number Groups (1..10), each containing 4 shape-matched lessons (2 add + 2 sub). */
export const NUMBER_GROUPS = Array.from({ length: 10 }, (_, idx) => {
  const num = idx + 1;
  return {
    num,
    lessons: CURRICULUM_SPECS[num].map((spec, sIdx) => buildLesson(num, sIdx, spec)),
  };
});

/** Flat list of all 40 lessons in 1..10 order. */
export const ALL_LESSONS = NUMBER_GROUPS.flatMap((g) => g.lessons);

const NOVELTY_VOICE_RE =
  /\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Eddy|Flo|Fred|Good News|Grandma|Grandpa|Jester|Junior|Kathy|Organ|Ralph|Reed|Rocko|Sandy|Shelley|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/i;

function scoreEnVoice(v) {
  if (!v || !v.lang || !/^en\b/i.test(v.lang)) return -1000;
  const name = v.name || '';
  if (NOVELTY_VOICE_RE.test(name)) return -500;
  let score = 0;
  if (/^en[-_]US$/i.test(v.lang)) score += 30;
  else if (/^en[-_]GB$/i.test(v.lang)) score += 22;
  else score += 10;
  if (/(Premium|Enhanced|Natural|Neural|Siri|Online)/i.test(name)) score += 50;
  if (/(Google US English|Microsoft Aria|Microsoft Jenny|Samantha|Ava|Allison|Zoe|Nicky|Karen|Moira|Tessa|Victoria|Daniel|Alex)/i.test(name)) score += 35;
  if (/Compact/i.test(name)) score -= 12;
  if (v.localService) score += 4;
  return score;
}

function scoreZhVoice(v) {
  if (!v || !v.lang || !/^zh/i.test(v.lang)) return -1000;
  const name = v.name || '';
  if (NOVELTY_VOICE_RE.test(name)) return -500;
  let score = 0;
  if (/^zh[-_](CN|Hans)/i.test(v.lang)) score += 35;
  else if (/^zh[-_]TW/i.test(v.lang)) score += 15;
  else score += 5;
  if (/(Premium|Enhanced|Natural|Neural|Siri|Online)/i.test(name)) score += 50;
  if (/(Tingting|Ting-Ting|Xiaoxiao|Xiaoyi|Yunjian|Meijia|Lili|Google 普通话|Microsoft Xiaoxiao)/i.test(name)) score += 35;
  if (/Compact/i.test(name)) score -= 12;
  if (v.localService) score += 4;
  return score;
}

/** Play one short, playful toy-xylophone / marimba "ding" note (crisp & childlike, never drawn out). */
function playToyDing(ctx, freq, startTime, { vol = 0.2, dur = 0.2 } = {}) {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, startTime);
  master.gain.linearRampToValueAtTime(vol, startTime + 0.005);
  master.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
  master.connect(ctx.destination);

  // Warm woody marimba fundamental + bright playful sparkle overtone
  [
    { type: 'sine', ratio: 1, gain: 1.0, decay: dur },
    { type: 'triangle', ratio: 2.0, gain: 0.22, decay: dur * 0.45 },
  ].forEach(({ type, ratio, gain: gVal, decay }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq * ratio, startTime);
    g.gain.setValueAtTime(gVal, startTime);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);
    osc.connect(g);
    g.connect(master);
    osc.start(startTime);
    osc.stop(startTime + decay + 0.015);
  });
}

/** Play one soft, short playful "boop" for gentle wrong-choice nudge (~0.11s). */
function playSoftBoop(ctx, fStart, fEnd, startTime, { vol = 0.14, dur = 0.1 } = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(fStart, startTime);
  osc.frequency.exponentialRampToValueAtTime(fEnd, startTime + dur);
  g.gain.setValueAtTime(0.0001, startTime);
  g.gain.linearRampToValueAtTime(vol, startTime + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + dur + 0.015);
}

/** Storybook recordings first; system speech is a fallback for unsupported devices. */
export class StoryAudio {
  constructor(lang = 'en') {
    this.lang = lang === 'zh' ? 'zh' : 'en';
    this.muted = false;
    this.unlocked = false;
    this.ctx = null;
    this.recording = new StoryVoice();
    this._lastSpeechEnd = -Infinity;
    this.scale = [72, 74, 76, 77, 79, 81, 83, 84, 86, 88];
    this.voices = { en: null, zh: null };
    this.pendingSpeech = null;
    this._speakTimer = null;
    this._activeUtterance = null;
    this._countTimer = null;
    this._countRun = null;
    this._seqTimer = null;
    this._seqRun = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this._pickVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => this._pickVoices());
    }
  }

  setLang(lang) {
    this.lang = lang === 'zh' ? 'zh' : 'en';
    this._pickVoices();
    this.cancelSpeech();
  }

  _pickVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const vs = window.speechSynthesis.getVoices() || [];
    if (!vs.length) return;
    let bestEn = null; let scoreEn = -999;
    let bestZh = null; let scoreZh = -999;
    for (const v of vs) {
      const se = scoreEnVoice(v);
      if (se > scoreEn) { scoreEn = se; bestEn = v; }
      const sz = scoreZhVoice(v);
      if (sz > scoreZh) { scoreZh = sz; bestZh = v; }
    }
    if (bestEn && scoreEn > -100) this.voices.en = bestEn;
    if (bestZh && scoreZh > -100) this.voices.zh = bestZh;
  }

  ensureCtx() {
    if (this.muted) return null;
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!this.ctx && AC) {
      this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock({ playPending = true } = {}) {
    const firstUnlock = !this.unlocked;
    this.unlocked = true;
    const ctx = this.ensureCtx();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this._pickVoices();
      try {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
      } catch {
        // ignore
      }
    }
    if (firstUnlock && playPending && this.pendingSpeech && !this.muted) {
      const pending = this.pendingSpeech;
      this.pendingSpeech = null;
      if (pending.lines) this.speakSequence(pending.lines, pending.opts);
      else this.speak(pending.text, pending.opts);
    } else if (!playPending) {
      this.pendingSpeech = null;
    }
  }

  setMuted(m) {
    this.muted = m;
    if (m) {
      this.pendingSpeech = null;
      this.cancelSpeech();
    }
  }

  _stopCount() {
    clearTimeout(this._countTimer);
    this._countTimer = null;
    this._countRun = null;
  }

  _stopSeq() {
    clearTimeout(this._seqTimer);
    this._seqTimer = null;
    this._seqRun = null;
  }

  get narrating() {
    return Boolean(this.recording.active || this._activeUtterance || this._speakTimer || this._seqRun) ||
      performance.now() - this._lastSpeechEnd < 320;
  }

  cancelSpeech() {
    this._stopCount();
    this._stopSeq();
    this._stopVoice();
  }

  _stopVoice() {
    this.recording.stop();
    this.pendingSpeech = null;
    if (this._speakTimer) {
      clearTimeout(this._speakTimer);
      this._speakTimer = null;
    }
    const active = this._activeUtterance;
    this._activeUtterance = null;
    if (active && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  speak(text, opts = {}) {
    this._stopCount();
    this._stopSeq();
    this._utter(text, opts);
  }

  /** Speak one or more lines in order, optionally delaying the first line after an SFX chime. */
  speakSequence(lines, { delay = 0, gap = 260 } = {}) {
    this.cancelSpeech();
    const queue = (Array.isArray(lines) ? lines : [lines]).filter(Boolean);
    if (!queue.length || this.muted || typeof window === 'undefined') return;
    if (!this.unlocked) {
      this.pendingSpeech = { lines: queue, opts: { delay: 0, gap } };
      return;
    }
    const run = this._seqRun = {};
    const step = (index) => {
      if (this._seqRun !== run || this.muted) return;
      this._utter(queue[index], {
        onDone: () => {
          if (this._seqRun !== run) return;
          if (index + 1 < queue.length) {
            this._seqTimer = setTimeout(() => {
              if (this._seqRun === run) step(index + 1);
            }, gap);
          } else {
            this._seqRun = null;
          }
        },
      });
    };
    if (delay > 0) {
      this._seqTimer = setTimeout(() => {
        if (this._seqRun === run) step(0);
      }, delay);
    } else {
      step(0);
    }
  }

  _utter(text, opts = {}) {
    const interrupted = Boolean(this._activeUtterance);
    this._stopVoice();
    if (this.muted || !text || typeof window === 'undefined') return;
    if (!this.unlocked) {
      this.pendingSpeech = { text, opts };
      return;
    }
    const done = (ok) => {
      this._lastSpeechEnd = performance.now();
      opts.onDone?.(ok);
    };
    const fallback = () => this._synthesize(text, { ...opts, onDone: done }, interrupted);
    const ctx = window.fetch && this.ensureCtx();
    if (ctx?.decodeAudioData && this.recording.supports(this.lang)) {
      this.recording.play(ctx, this.lang, text, opts.onStart, done, fallback);
    } else {
      fallback();
    }
  }

  _synthesize(text, { rate, pitch = 1, onStart, onDone }, interrupted) {
    if (!window.speechSynthesis) return onDone(false);
    const finalRate = rate ?? (this.lang === 'zh' ? 0.96 : 0.94);
    try {
      const synth = window.speechSynthesis;
      if (!this.voices[this.lang]) this._pickVoices();
      const startUtterance = () => {
        this._speakTimer = null;
        if (this.muted) return;
        try {
          if (synth.paused) synth.resume();
          const u = new SpeechSynthesisUtterance(text);
          const v = this.voices[this.lang];
          u.lang = v?.lang || (this.lang === 'zh' ? 'zh-CN' : 'en-US');
          u.rate = finalRate;
          u.pitch = pitch;
          if (v) u.voice = v;
          this._activeUtterance = u;
          const finish = (ok) => {
            if (this._activeUtterance !== u) return;
            this._activeUtterance = null;
            onDone?.(ok);
          };
          u.onstart = () => {
            if (this._activeUtterance !== u) return;
            this.pendingSpeech = null;
            onStart?.();
          };
          u.onend = () => finish(true);
          u.onerror = () => finish(false);
          synth.speak(u);
        } catch {
          this._activeUtterance = null;
          onDone?.(false);
        }
      };

      if (interrupted && (synth.speaking || synth.pending)) {
        this._speakTimer = setTimeout(startUtterance, 60);
      } else {
        startUtterance();
      }
    } catch {
      onDone?.(false);
    }
  }

  chimeDing(midi = 84) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const hz = 440 * Math.pow(2, (midi - 69) / 12);
    playToyDing(ctx, hz, ctx.currentTime + 0.01, { vol: 0.2, dur: 0.2 });
  }

  // One utterance per number: mobile engines often omit word boundary events.
  // A silent clock keeps the same lesson usable with speech off or unavailable.
  playCount(n, onBeat, { delay = 0, speak = true } = {}) {
    this.cancelSpeech();
    const words = this.lang === 'zh' ? NUMBER_WORDS_ZH : NUMBER_WORDS;
    const run = this._countRun = {};
    let voiced = speak && !this.muted && this.unlocked &&
      typeof window !== 'undefined' && Boolean(window.speechSynthesis ||
        (window.fetch && this.recording.supports(this.lang) && this.ensureCtx()?.decodeAudioData));
    const later = (fn, ms) => {
      clearTimeout(this._countTimer);
      this._countTimer = setTimeout(() => {
        if (this._countRun === run) fn();
      }, ms);
    };
    const count = (i) => {
      let displayedAt = null;
      let finished = false;
      const show = () => {
        if (this._countRun !== run || finished || displayedAt !== null) return;
        displayedAt = performance.now();
        onBeat(i);
        if (!voiced && speak && this.unlocked) this.chimeDing(this.scale[i - 1]);
      };
      const finish = (ok) => {
        if (this._countRun !== run || finished) return;
        if (!ok) voiced = false;
        show();
        finished = true;
        later(() => {
          if (i < n) count(i + 1);
          else {
            this._stopCount();
            if (voiced) this.speak(UI_COPY[this.lang].meetIntro(n));
          }
        }, Math.max(voiced && i === n ? 210 : 80, 520 - (performance.now() - displayedAt)));
      };
      if (!voiced) return finish(false);
      // No speech engine should be able to leave the child waiting indefinitely.
      later(() => {
        this._stopVoice();
        finish(false);
      }, this.ctx?.decodeAudioData ? 4200 : 1850);
      this._utter(words[i], { onStart: show, onDone: finish });
    };
    if (delay > 0) later(() => count(1), delay);
    else count(1);
  }

  /** Playful 0.50s ascending toy-marimba celebration fanfare (C6 -> E6 -> G6 -> C7). */
  chimeCelebrate() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + 0.01;
    playToyDing(ctx, 1046.5, now, { vol: 0.17, dur: 0.16 });
    playToyDing(ctx, 1318.51, now + 0.09, { vol: 0.18, dur: 0.16 });
    playToyDing(ctx, 1567.98, now + 0.18, { vol: 0.2, dur: 0.18 });
    playToyDing(ctx, 2093.0, now + 0.28, { vol: 0.24, dur: 0.24 });
  }

  /** Gentle descending cartoon pity chime (~0.48s total) for wrong answers. */
  chimePity() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + 0.01;
    playSoftBoop(ctx, 440, 415, now, { vol: 0.15, dur: 0.14 });
    playSoftBoop(ctx, 392, 370, now + 0.14, { vol: 0.14, dur: 0.14 });
    playSoftBoop(ctx, 349, 277, now + 0.28, { vol: 0.15, dur: 0.22 });
  }

  /** Backwards-compatible alias for wrong-choice nudge SFX. */
  chimeNudge() {
    this.chimePity();
  }
}

/** Ordered positive pairs: a child can see 1 + 7 as well as 7 + 1. */
export function getNumberSplits(n) {
  return Array.from({ length: n - 1 }, (_, i) => [i + 1, n - i - 1]);
}

/** Compute flush edge-to-edge centered X positions and grounded badge X for two merged blocks. */
export function mergedPairLayout(leftCols, rightCols, unit, scale = 1, leftRows = 1, rightRows = 1) {
  const wA = leftCols * unit * scale;
  const wB = rightCols * unit * scale;
  const seam = 0.04 * scale;
  const leftX = -(wB + seam) / 2;
  const rightX = (wA + seam) / 2;
  let badgeX = 0;
  if (leftRows > rightRows) {
    const maxOnLeft = leftX + wA / 2 - 0.42 * scale;
    badgeX = Math.max(leftX, Math.min(0, maxOnLeft));
  } else if (rightRows > leftRows) {
    const minOnRight = rightX - wB / 2 + 0.42 * scale;
    badgeX = Math.min(rightX, Math.max(0, minOnRight));
  }
  return {
    leftX,
    rightX,
    badgeX,
    totalWidth: wA + wB + seam,
  };
}

/** Milliseconds after speech start when "equals" / "等于" begins, so merge runs in sync with it. */
export function splitMergeDelay(durationMs, lang = 'en') {
  if (typeof durationMs === 'number' && durationMs > 0) {
    const ratio = lang === 'zh' ? 0.42 : 0.44;
    return Math.round(Math.max(420, Math.min(820, durationMs * ratio)));
  }
  return lang === 'zh' ? 540 : 640;
}

/** Pick a fresh random (a, b) in 1..9 for Add & Subtract that differs from the current pair. */
export function nextCustomPair(op, prevA, prevB) {
  const pairs = [];
  for (let a = 1; a <= 9; a++) {
    for (let b = 1; b <= 9; b++) {
      if (op === '-' && b > a) continue;
      if (a === prevA && b === prevB) continue;
      pairs.push([a, b]);
    }
  }
  return pairs[Math.floor(Math.random() * pairs.length)] || [prevA, prevB];
}

// Index zero is the whole number; each next position is the left addend.
export function cycleSplit(n, current, direction = 1) {
  const a = ((current?.[0] ?? 0) + direction + n) % n;
  return a === 0 ? null : [a, n - a];
}

export function swipeStep(dx, dy, width) {
  const distance = Math.max(30, Math.min(72, width * 0.08));
  return Math.abs(dx) >= distance && Math.abs(dx) >= Math.abs(dy) * 1.5
    ? (dx < 0 ? 1 : -1) : 0;
}

/**
 * Generate 3 distinct friendly choices in [min..max] containing `answer`, with the correct
 * answer distributed across Left (0), Middle (1), and Right (2) — never stuck in the middle.
 */
export function makeChoices(answer, { min = 1, max = 10 } = {}) {
  const near = [answer - 2, answer - 1, answer + 1, answer + 2, answer - 3, answer + 3]
    .filter((v) => v >= min && v <= max && v !== answer);
  const fallback = [];
  for (let v = min; v <= max; v++) {
    if (v !== answer && !near.includes(v)) fallback.push(v);
  }

  // Shuffle near distractors so distractor pairs vary cleanly
  for (let i = near.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [near[i], near[j]] = [near[j], near[i]];
  }
  const pool = [...near, ...fallback];
  const distractors = [pool[0], pool[1]];

  // Pick a target slot in {0, 1, 2} avoiding immediate repetition of the same position
  const slots = [0, 1, 2].filter((s) => s !== _lastAnswerSlot);
  const targetSlot = slots[Math.floor(Math.random() * slots.length)];
  _lastAnswerSlot = targetSlot;

  const out = [];
  let di = 0;
  for (let s = 0; s < 3; s++) {
    if (s === targetSlot) out.push(answer);
    else out.push(distractors[di++]);
  }
  return out;
}
