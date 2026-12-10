// story.js — "Watch Story First, Then Practice" data + Play 1-10 Lab + gentle felt-piano & English voice audio.
import { scheduleFeltNote, scheduleWarmBell } from 'papercraft/lib/paper-music.js';

export const NUMBER_WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

/**
 * 8 Animated Story Scenes for "Watch Story" mode.
 * Each scene has two or three visual beats:
 *  - setup: characters enter the picnic mat
 *  - action: animated combine / split / hop motion on the 3D blocks + reveal of the new Number Block!
 */
export const WATCH_SCENES = [
  {
    id: 1,
    badge: 'Scene 1 of 8 · Meet One',
    title: 'Hello, One!',
    beats: [
      {
        duration: 3.4,
        equation: '1',
        text: 'One little red block wakes up on the sunny picnic mat.',
        speak: 'Hello! One little red block wakes up in Number Meadow!',
        stage: {
          actors: [{ n: 1, x: 0, z: -3.2 }],
          props: [{ kind: 'apple', x: 3.2, z: -2.5, scale: 1.05 }],
        },
        hopAll: true,
        chime: 1,
      },
      {
        duration: 3.0,
        equation: '1 · One',
        text: 'One hops happily beside one sweet red apple. "One!"',
        speak: 'One! One red block and one sweet red apple!',
        hopAll: true,
        confettiAt: [0, 2.5, -3.2],
      },
    ],
  },
  {
    id: 2,
    badge: 'Scene 2 of 8 · One Plus One',
    title: 'One Plus One Makes Two!',
    beats: [
      {
        duration: 3.6,
        equation: '1 + 1',
        text: 'Another red One hops along! One and One wave hello.',
        speak: 'Look! Another red One hops along! One plus one.',
        stage: {
          actors: [{ n: 1, x: -3.6, z: -3.2 }, { n: 1, x: 3.6, z: -3.2 }],
          operator: { sym: '+', x: 0, z: -3.2 },
          props: [{ kind: 'apple', x: -6.3, z: -2.3, scale: 0.9 }, { kind: 'apple', x: 6.3, z: -2.3, scale: 0.9 }],
        },
        hopAll: true,
      },
      {
        duration: 1.0,
        equation: '1 + 1 →',
        text: 'One and One hug together in the middle...',
        glideToCenter: true,
      },
      {
        duration: 3.8,
        equation: '1 + 1 = 2',
        text: 'Pop! One plus one makes Two! Two orange blocks with shiny glasses!',
        speak: 'Pop! One plus one makes Two! One, two!',
        stage: {
          actors: [{ n: 2, x: 0, z: -3.2 }],
          props: [{ kind: 'apple', x: -3.5, z: -2.4, scale: 0.95 }, { kind: 'apple', x: 3.5, z: -2.4, scale: 0.95 }],
        },
        celebrate: true,
        chime: 2,
        confettiAt: [0, 3.6, -3.2],
      },
    ],
  },
  {
    id: 3,
    badge: 'Scene 3 of 8 · Count to Three',
    title: 'Two Plus One Makes Three!',
    beats: [
      {
        duration: 3.6,
        equation: '2 + 1',
        text: 'Two finds golden paper stars! One more block comes to join.',
        speak: 'Two finds golden paper stars! One more block joins in. Two plus one!',
        stage: {
          actors: [{ n: 2, x: -3.8, z: -3.2 }, { n: 1, x: 3.8, z: -3.2 }],
          operator: { sym: '+', x: 0, z: -3.2 },
          props: [
            { kind: 'star', x: -6.5, z: -3.7, scale: 0.92 },
            { kind: 'star', x: 6.5, z: -3.7, scale: 0.92 },
          ],
        },
        hopAll: true,
      },
      {
        duration: 1.0,
        equation: '2 + 1 →',
        text: 'Two and One jump together...',
        glideToCenter: true,
      },
      {
        duration: 3.8,
        equation: '2 + 1 = 3',
        text: 'Hooray! Two plus one makes Three! One, two, three yellow blocks with a crown!',
        speak: 'Hooray! Two plus one makes Three! One, two, three!',
        stage: {
          actors: [{ n: 3, x: 0, z: -3.2 }],
          props: [
            { kind: 'star', x: -3.9, z: -2.7, scale: 0.95 },
            { kind: 'star', x: 3.9, z: -2.7, scale: 0.95 },
            { kind: 'star', x: 6.0, z: -4.1, scale: 0.85 },
          ],
        },
        celebrate: true,
        chime: 3,
        confettiAt: [0, 4.4, -3.2],
      },
    ],
  },
  {
    id: 4,
    badge: 'Scene 4 of 8 · Make a Square',
    title: 'Two Plus Two Makes Four!',
    beats: [
      {
        duration: 3.6,
        equation: '2 + 2',
        text: 'Two and Two march side by side across the picnic blanket.',
        speak: 'Two and Two march side by side! Two plus two!',
        stage: {
          actors: [{ n: 2, x: -3.9, z: -3.2 }, { n: 2, x: 3.9, z: -3.2 }],
          operator: { sym: '+', x: 0, z: -3.2 },
          props: [{ kind: 'apple', x: -6.8, z: -2.4, scale: 0.9 }],
        },
        hopAll: true,
      },
      {
        duration: 1.0,
        equation: '2 + 2 →',
        text: 'They link arms and fold into a sturdy square...',
        glideToCenter: true,
      },
      {
        duration: 3.8,
        equation: '2 + 2 = 4',
        text: 'Awesome! Two plus two makes Four! Four green blocks in a cozy square!',
        speak: 'Awesome! Two plus two makes Four! One, two, three, four!',
        stage: {
          actors: [{ n: 4, x: 0, z: -3.2 }],
          props: [
            { kind: 'star', x: -4.3, z: -2.7, scale: 0.9 },
            { kind: 'star', x: 4.3, z: -2.7, scale: 0.9 },
          ],
        },
        celebrate: true,
        chime: 4,
        confettiAt: [0, 3.8, -3.2],
      },
    ],
  },
  {
    id: 5,
    badge: 'Scene 5 of 8 · High Five',
    title: 'Four Plus One Makes Five!',
    beats: [
      {
        duration: 3.6,
        equation: '4 + 1',
        text: 'Four meets One by the daisy patch! Let us put them together.',
        speak: 'Four meets One by the daisies! Four plus one!',
        stage: {
          actors: [{ n: 4, x: -4.1, z: -3.2 }, { n: 1, x: 4.1, z: -3.2 }],
          operator: { sym: '+', x: 0, z: -3.2 },
          props: [{ kind: 'star', x: 6.7, z: -3.0, scale: 0.95 }],
        },
        hopAll: true,
      },
      {
        duration: 1.0,
        equation: '4 + 1 →',
        text: 'One hops right up onto Four...',
        glideToCenter: true,
      },
      {
        duration: 4.0,
        equation: '4 + 1 = 5',
        text: 'High Five! Four plus one makes Five! Five bright blue blocks and a star!',
        speak: 'High Five! Four plus one makes Five! One, two, three, four, five!',
        stage: {
          actors: [{ n: 5, x: 0, z: -3.4 }],
          props: [
            { kind: 'star', x: -3.9, z: -2.8, scale: 1.0 },
            { kind: 'star', x: 3.9, z: -2.8, scale: 1.0 },
          ],
        },
        celebrate: true,
        chime: 5,
        confettiAt: [0, 5.4, -3.4],
      },
    ],
  },
  {
    id: 6,
    badge: 'Scene 6 of 8 · Sharing Time',
    title: 'Five Take Away Two!',
    beats: [
      {
        duration: 3.8,
        equation: '5 − 2',
        text: 'Five brings 5 apples to the picnic. A fluffy bunny hops over to share!',
        speak: 'Five brings five apples! Let us share two with the fluffy bunny. Five take away two!',
        stage: {
          actors: [{ n: 5, x: -3.9, z: -3.4 }, { n: 2, x: 3.8, z: -3.2 }],
          operator: { sym: '-', x: 0, z: -3.2 },
          props: [
            { kind: 'bunny', x: 6.9, z: -2.5, scale: 1.05 },
            { kind: 'apple', x: 5.5, z: -1.8, scale: 0.8 },
          ],
        },
        hopAll: true,
      },
      {
        duration: 1.0,
        equation: '5 − 2 →',
        text: 'Two hops off to feed the bunny...',
        glideSplitRight: true,
      },
      {
        duration: 3.9,
        equation: '5 − 2 = 3',
        text: 'Five take away two leaves Three! The bunny munch-munches happily!',
        speak: 'Great sharing! Five take away two leaves Three! One, two, three!',
        stage: {
          actors: [{ n: 3, x: -1.2, z: -3.2 }],
          props: [
            { kind: 'bunny', x: 4.3, z: -2.5, scale: 1.1 },
            { kind: 'apple', x: 2.3, z: -2.1, scale: 0.88 },
          ],
        },
        celebrate: true,
        chime: 3,
        confettiAt: [-1.2, 4.2, -3.2],
      },
    ],
  },
  {
    id: 7,
    badge: 'Scene 7 of 8 · Little Songbird',
    title: 'Five Take Away One!',
    beats: [
      {
        duration: 3.7,
        equation: '5 − 1',
        text: 'Five meets a cheerful blue meadow bird and shares 1 sweet apple.',
        speak: 'Five meets a little blue bird and shares one apple! Five take away one!',
        stage: {
          actors: [{ n: 5, x: -3.9, z: -3.4 }, { n: 1, x: 3.8, z: -3.2 }],
          operator: { sym: '-', x: 0, z: -3.2 },
          props: [
            { kind: 'bird', x: 6.7, z: -2.6, scale: 1.05 },
            { kind: 'apple', x: 5.3, z: -1.9, scale: 0.8 },
          ],
        },
        hopAll: true,
      },
      {
        duration: 1.0,
        equation: '5 − 1 →',
        text: 'One skips over to the little bird...',
        glideSplitRight: true,
      },
      {
        duration: 3.9,
        equation: '5 − 1 = 4',
        text: 'Five take away one leaves Four! Four friendly green blocks wave!',
        speak: 'Wonderful! Five take away one leaves Four! One, two, three, four!',
        stage: {
          actors: [{ n: 4, x: -1.2, z: -3.2 }],
          props: [
            { kind: 'bird', x: 4.4, z: -2.6, scale: 1.1 },
            { kind: 'apple', x: 2.6, z: -2.0, scale: 0.85 },
          ],
        },
        celebrate: true,
        chime: 4,
        confettiAt: [-1.2, 3.8, -3.2],
      },
    ],
  },
  {
    id: 8,
    badge: 'Scene 8 of 8 · Picnic Parade',
    title: 'One, Two, Three, Four, Five!',
    beats: [
      {
        duration: 4.6,
        equation: '1 · 2 · 3 · 4 · 5',
        text: 'All five friends line up on the picnic blanket! Ready to try the Number Practice?',
        speak: 'Hooray! One, two, three, four, five! That was our story! Now let us play the practice game!',
        stage: {
          actors: [
            { n: 1, x: -7.6, z: -2.6 },
            { n: 2, x: -4.4, z: -3.0 },
            { n: 3, x: -1.2, z: -3.4 },
            { n: 4, x: 2.6, z: -3.4 },
            { n: 5, x: 6.6, z: -3.8 },
          ],
          props: [
            { kind: 'apple', x: -5.9, z: -1.6, scale: 0.85 },
            { kind: 'star', x: 0.6, z: -1.9, scale: 0.85 },
            { kind: 'bunny', x: 9.2, z: -2.4, scale: 0.95 },
          ],
        },
        paradeWave: true,
        celebrate: true,
        chime: 5,
        confettiAt: [0, 4.5, -3.4],
      },
    ],
  },
];

/**
 * 7 Interactive Practice Questions directly reinforcing the story the child just watched.
 */
export const PRACTICE_ITEMS = [
  {
    id: 1,
    badge: 'Practice 1 of 7 · Recognize',
    title: 'Find Number One!',
    text: 'Tap the block on the mat or pick the card for One!',
    speakText: 'Practice one! Find number One. Tap One on the mat or pick card One!',
    kind: 'recognize',
    answer: 1,
    equation: '?',
    solvedEquation: '1',
    choices: [1, 2, 3],
    stage: {
      actors: [{ n: 1, x: 0, z: -3.2 }],
      props: [{ kind: 'apple', x: 3.1, z: -2.6, scale: 1.05 }],
    },
    celebrationText: 'Star 1! You found One!',
    celebrationActors: [{ n: 1, x: 0, z: -3.2 }],
    celebrationProps: [{ kind: 'apple', x: 3.1, z: -2.6, scale: 1.05 }],
  },
  {
    id: 2,
    badge: 'Practice 2 of 7 · Add',
    title: 'One Plus One',
    text: 'What do 1 + 1 make together?',
    speakText: 'What do one plus one make?',
    kind: 'add',
    a: 1,
    b: 1,
    op: '+',
    answer: 2,
    equation: '1 + 1 = ?',
    solvedEquation: '1 + 1 = 2',
    choices: [1, 2, 3],
    stage: {
      actors: [{ n: 1, x: -3.6, z: -3.2 }, { n: 1, x: 3.6, z: -3.2 }],
      operator: { sym: '+', x: 0, z: -3.2 },
      props: [{ kind: 'apple', x: -6.2, z: -2.3, scale: 0.9 }, { kind: 'apple', x: 6.2, z: -2.3, scale: 0.9 }],
    },
    celebrationText: 'Yes! One plus one makes Two!',
    celebrationActors: [{ n: 2, x: 0, z: -3.2 }],
    celebrationProps: [{ kind: 'apple', x: -3.4, z: -2.4, scale: 0.95 }, { kind: 'apple', x: 3.4, z: -2.4, scale: 0.95 }],
  },
  {
    id: 3,
    badge: 'Practice 3 of 7 · Add',
    title: 'Two Plus One',
    text: 'Count them together! How many is 2 + 1?',
    speakText: 'Count them together! How many is two plus one?',
    kind: 'add',
    a: 2,
    b: 1,
    op: '+',
    answer: 3,
    equation: '2 + 1 = ?',
    solvedEquation: '2 + 1 = 3',
    choices: [2, 3, 4],
    stage: {
      actors: [{ n: 2, x: -3.8, z: -3.2 }, { n: 1, x: 3.8, z: -3.2 }],
      operator: { sym: '+', x: 0, z: -3.2 },
      props: [{ kind: 'star', x: -6.6, z: -3.8, scale: 0.92 }, { kind: 'star', x: 6.6, z: -3.8, scale: 0.92 }],
    },
    celebrationText: 'Hooray! Two plus one makes Three!',
    celebrationActors: [{ n: 3, x: 0, z: -3.2 }],
    celebrationProps: [{ kind: 'star', x: -3.9, z: -2.8, scale: 0.95 }, { kind: 'star', x: 3.9, z: -2.8, scale: 0.95 }],
  },
  {
    id: 4,
    badge: 'Practice 4 of 7 · Add',
    title: 'Two Plus Two',
    text: 'Put Two and Two together! What square do they make?',
    speakText: 'Put two and two together! What do two plus two make?',
    kind: 'add',
    a: 2,
    b: 2,
    op: '+',
    answer: 4,
    equation: '2 + 2 = ?',
    solvedEquation: '2 + 2 = 4',
    choices: [3, 4, 5],
    stage: {
      actors: [{ n: 2, x: -3.9, z: -3.2 }, { n: 2, x: 3.9, z: -3.2 }],
      operator: { sym: '+', x: 0, z: -3.2 },
      props: [{ kind: 'apple', x: -6.8, z: -2.4, scale: 0.9 }],
    },
    celebrationText: 'Awesome! Two plus two makes Four!',
    celebrationActors: [{ n: 4, x: 0, z: -3.2 }],
    celebrationProps: [{ kind: 'star', x: -4.2, z: -2.7, scale: 0.9 }, { kind: 'star', x: 4.2, z: -2.7, scale: 0.9 }],
  },
  {
    id: 5,
    badge: 'Practice 5 of 7 · Add',
    title: 'Four Plus One',
    text: 'Add One to Four! How many blocks now?',
    speakText: 'Add one to four! How many is four plus one?',
    kind: 'add',
    a: 4,
    b: 1,
    op: '+',
    answer: 5,
    equation: '4 + 1 = ?',
    solvedEquation: '4 + 1 = 5',
    choices: [4, 5, 6],
    stage: {
      actors: [{ n: 4, x: -4.1, z: -3.2 }, { n: 1, x: 4.1, z: -3.2 }],
      operator: { sym: '+', x: 0, z: -3.2 },
      props: [{ kind: 'star', x: 6.7, z: -3.1, scale: 0.95 }],
    },
    celebrationText: 'High Five! Four plus one makes Five!',
    celebrationActors: [{ n: 5, x: 0, z: -3.4 }],
    celebrationProps: [{ kind: 'star', x: -3.8, z: -2.8, scale: 1.0 }, { kind: 'star', x: 3.8, z: -2.8, scale: 1.0 }],
  },
  {
    id: 6,
    badge: 'Practice 6 of 7 · Take Away',
    title: 'Sharing With Bunnies',
    text: 'Five shares 2 apples with the bunny. How many stay? 5 − 2 = ?',
    speakText: 'Five shares two with the bunny! What is five minus two?',
    kind: 'sub',
    a: 5,
    b: 2,
    op: '-',
    answer: 3,
    equation: '5 − 2 = ?',
    solvedEquation: '5 − 2 = 3',
    choices: [2, 3, 4],
    stage: {
      actors: [{ n: 5, x: -4.0, z: -3.4 }, { n: 2, x: 3.9, z: -3.2 }],
      operator: { sym: '-', x: 0, z: -3.2 },
      props: [{ kind: 'bunny', x: 6.9, z: -2.5, scale: 1.05 }, { kind: 'apple', x: 5.5, z: -1.8, scale: 0.8 }],
    },
    celebrationText: 'Great sharing! Five take away two leaves Three!',
    celebrationActors: [{ n: 3, x: -1.2, z: -3.2 }],
    celebrationProps: [{ kind: 'bunny', x: 4.2, z: -2.5, scale: 1.1 }, { kind: 'apple', x: 2.3, z: -2.1, scale: 0.88 }],
  },
  {
    id: 7,
    badge: 'Practice 7 of 7 · Take Away',
    title: 'The Little Bird',
    text: 'Five shares 1 apple with the little bird. How many stay? 5 − 1 = ?',
    speakText: 'Last question! Five shares one with the little bird. What is five minus one?',
    kind: 'sub',
    a: 5,
    b: 1,
    op: '-',
    answer: 4,
    equation: '5 − 1 = ?',
    solvedEquation: '5 − 1 = 4',
    choices: [3, 4, 5],
    stage: {
      actors: [{ n: 5, x: -4.0, z: -3.4 }, { n: 1, x: 3.9, z: -3.2 }],
      operator: { sym: '-', x: 0, z: -3.2 },
      props: [{ kind: 'bird', x: 6.7, z: -2.6, scale: 1.05 }, { kind: 'apple', x: 5.3, z: -1.9, scale: 0.8 }],
    },
    celebrationText: 'You earned all 7 stars! Five take away one leaves Four!',
    celebrationActors: [{ n: 4, x: -1.2, z: -3.2 }],
    celebrationProps: [{ kind: 'bird', x: 4.4, z: -2.6, scale: 1.1 }, { kind: 'apple', x: 2.6, z: -2.0, scale: 0.85 }],
  },
];

/** Gentle felt-piano chimes + friendly slow English Web Speech narration for a 4-year-old. */
export class StoryAudio {
  constructor() {
    this.muted = false;
    this.ctx = null;
    this.cache = new Map();
    this.scale = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76]; // C major scale for counting 1..10
    this.voice = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const pickVoice = () => {
        const vs = window.speechSynthesis.getVoices() || [];
        this.voice =
          vs.find((v) => /en[-_](US|GB)/i.test(v.lang) && /(Samantha|Karen|Daniel|Google US English|Moira|Tessa)/i.test(v.name)) ||
          vs.find((v) => /^en/i.test(v.lang)) ||
          null;
      };
      pickVoice();
      window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
    }
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof AudioContext !== 'undefined') {
      this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = m;
    if (m && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  cancelSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text, { rate = 0.88, pitch = 1.06 } = {}) {
    if (this.muted || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = rate;
      u.pitch = pitch;
      if (this.voice) u.voice = this.voice;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech synthesis errors on headless browsers
    }
  }

  /** Play a warm ascending counting melody of n felt-piano notes. */
  chimeCount(n) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + 0.02;
    const count = Math.max(1, Math.min(10, n));
    for (let i = 0; i < count; i++) {
      scheduleFeltNote(ctx, ctx.destination, this.cache, this.scale[i], 0.22, now + i * 0.16, {
        seed: 10 + i,
        pan: ((i / Math.max(1, count - 1)) - 0.5) * 0.4,
        warmth: 1.1,
      });
    }
  }

  /** Joyful soft celebration chord (felt piano + warm bell). */
  chimeCelebrate() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + 0.02;
    [60, 64, 67, 72].forEach((midi, i) => {
      scheduleFeltNote(ctx, ctx.destination, this.cache, midi, 0.24, now + i * 0.085, { seed: 40 + i, warmth: 1.15 });
    });
    scheduleWarmBell(ctx, ctx.destination, 72, now + 0.34, { vel: 0.1, dur: 1.8 });
  }

  /** Soft gentle nudge note (not a harsh buzzer!). */
  chimeNudge() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + 0.02;
    scheduleFeltNote(ctx, ctx.destination, this.cache, 62, 0.16, now, { seed: 91, warmth: 1.2 });
    scheduleFeltNote(ctx, ctx.destination, this.cache, 60, 0.14, now + 0.12, { seed: 92, warmth: 1.2 });
  }
}

/** Generate 3 friendly distinct multiple-choice answers in [1..10] containing the exact answer. */
export function makeChoices(answer) {
  const set = new Set([answer]);
  const candidates = [answer - 1, answer + 1, answer - 2, answer + 2, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    .filter((v) => v >= 1 && v <= 10 && v !== answer);
  for (const c of candidates) {
    if (set.size >= 3) break;
    set.add(c);
  }
  return Array.from(set).sort((a, b) => a - b);
}
