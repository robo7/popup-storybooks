import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_LESSONS, NUMBER_WORDS, NUMBER_WORDS_ZH, UI_COPY, StoryAudio,
  getNumberSplits, cycleSplit, swipeStep, makeChoices, mergedPairLayout,
  splitMergeDelay, nextCustomPair,
} from '../story.js';

test('1–10: cycle through every ordered positive sum and back to the whole', () => {
  let total = 0;
  for (let n = 1; n <= 10; n++) {
    const pairs = getNumberSplits(n);
    assert.equal(pairs.length, n - 1);
    total += pairs.length;
    let current = null;
    for (let a = 1; a < n; a++) {
      current = cycleSplit(n, current);
      assert.deepEqual(current, [a, n - a]);
      assert.deepEqual(current, pairs[a - 1]);
    }
    assert.equal(cycleSplit(n, current), null);
    current = null;
    for (const pair of pairs.reverse()) {
      current = cycleSplit(n, current, -1);
      assert.deepEqual(current, pair);
    }
    assert.equal(cycleSplit(n, current, -1), null);
  }
  assert.equal(total, 45);
});

test('swipe: turn once horizontally, never on tap jitter or vertical movement', () => {
  for (const width of [150, 320, 390, 1440]) {
    assert.equal(swipeStep(-90, 12, width), 1);
    assert.equal(swipeStep(100, 18, width), -1);
    assert.equal(swipeStep(-12, 3, width), 0);
    assert.equal(swipeStep(90, -110, width), 0);
  }
});

test('Practice: 40 quizzes and custom sums/differences use number words only', () => {
  assert.equal(ALL_LESSONS.length, 40);
  for (const lang of ['en', 'zh']) {
    const copy = UI_COPY[lang];
    const noBlocks = line => assert.doesNotMatch(line, /方块|积木|blocks?|undefined/i);
    for (const item of ALL_LESSONS) {
      assert.equal(item.askSpeak[lang], copy.playAsk(item.a, item.op, item.b));
      assert.equal(item.solvedSpeak[lang], copy.playCorrect(item.a, item.op, item.b, item.answer));
      noBlocks(item.askSpeak[lang]);
      noBlocks(item.solvedSpeak[lang]);
    }
    for (let a = 1; a <= 10; a++) {
      for (let b = 1; b <= 9; b++) {
        for (const op of ['+', '-']) {
          const result = op === '+' ? a + b : a - b;
          if (result < 1 || result > 10) continue;
          noBlocks(copy.playAsk(a, op, b));
          noBlocks(copy.playCorrect(a, op, b, result));
          noBlocks(op === '-' ? copy.practiceHintSub(a, b) : copy.practiceHintAdd);
        }
      }
    }
    noBlocks(copy.playTryAgainSpeak);
  }
  assert.equal(UI_COPY.zh.playAsk(3, '-', 1), '三减一等于几？');
  assert.equal(UI_COPY.en.playCorrect(1, '+', 7, 8), 'One plus seven equals eight!');
});

// Drive browser speech events explicitly; these tests do not require a voice
// installed or access to the computer's actual audio output.
function narrator(t, lang = 'en') {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const said = [];
  globalThis.window = { speechSynthesis: {
    getVoices: () => [], speak: utterance => said.push(utterance), cancel() {},
  } };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; }
  };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.SpeechSynthesisUtterance;
  });
  const audio = new StoryAudio(lang);
  audio.unlocked = true;
  return { audio, said, advance: (ms = 550) => t.mock.timers.tick(ms) };
}

test('each light waits for speech start; slow or duplicate events do not skip a cell', t => {
  const { audio, said, advance } = narrator(t, 'zh');
  const beats = [];
  audio.playCount(3, n => beats.push(n));
  for (let i = 0; i < 3; i++) {
    advance();
    assert.equal(beats.length, i);
    assert.equal(said[i].text, '一二三'[i]);
    said[i].onstart();
    said[i].onstart();
    assert.equal(beats.length, i + 1);
    said[i].onend();
    advance();
  }
  assert.deepEqual(beats, [1, 2, 3]);
  assert.equal(said[3].text, '我是三！');
});

test('switching pages, language, or mode cancels stale events and delayed starts', t => {
  const { audio, said, advance } = narrator(t);
  const beats = [];
  audio.playCount(10, n => beats.push(n));
  audio.setLang('zh');
  said[0].onstart();
  said[0].onend();
  audio.playCount(3, n => beats.push(n), { delay: 360 });
  audio.speak('一加一等于几？');
  advance(2500);
  assert.deepEqual(beats, []);
  assert.deepEqual(said.map(u => u.text), ['One', '一加一等于几？']);
  audio.playCount(10, n => beats.push(n));
  said[2].onstart();
  audio.playCount(2, n => beats.push(n), { speak: false });
  said[2].onend();
  advance();
  advance();
  assert.deepEqual(beats, [1, 1, 2]);
});

test('muted, unavailable, failed, and stalled speech still light all ten cells', t => {
  const { audio, said, advance } = narrator(t);
  for (const mode of ['muted', 'failed', 'stalled', 'missing']) {
    const beats = [];
    audio.setMuted(mode === 'muted');
    if (mode === 'missing') delete window.speechSynthesis;
    audio.playCount(10, n => beats.push(n));
    if (mode === 'failed') said.at(-1).onerror();
    if (mode === 'stalled') advance(1900);
    for (let n = 1; n <= 10; n++) advance();
    assert.deepEqual(beats, [1,2,3,4,5,6,7,8,9,10], mode);
  }
  assert.equal(said.length, 2);
});

test('custom 1-9 ranges cover 0..18 words and choice generation', () => {
  assert.equal(NUMBER_WORDS.length, 19);
  assert.equal(NUMBER_WORDS_ZH.length, 19);
  assert.equal(NUMBER_WORDS[0], 'Zero');
  assert.equal(NUMBER_WORDS[18], 'Eighteen');
  assert.equal(NUMBER_WORDS_ZH[0], '零');
  assert.equal(NUMBER_WORDS_ZH[18], '十八');
  assert.equal(UI_COPY.en.playCorrect(9, '+', 9, 18), 'Nine plus nine equals eighteen!');
  assert.equal(UI_COPY.zh.playCorrect(9, '+', 9, 18), '九加九等于十八！');
  assert.equal(UI_COPY.en.playCorrect(5, '-', 5, 0), 'Five minus five equals zero!');
  assert.equal(UI_COPY.zh.playCorrect(5, '-', 5, 0), '五减五等于零！');

  for (const [ans, min, max] of [[18, 2, 18], [0, 0, 9], [11, 2, 18]]) {
    const choices = makeChoices(ans, { min, max });
    assert.equal(choices.length, 3);
    assert.equal(new Set(choices).size, 3);
    assert.ok(choices.includes(ans));
    assert.ok(choices.every((c) => c >= min && c <= max));
  }
});

test('speakSequence delays after chime, chains lines, and cancels cleanly', t => {
  const { audio, said, advance } = narrator(t, 'zh');
  audio.speakSequence(['换个数字试试！', '一加二等于几？'], { delay: 500, gap: 260 });
  assert.equal(said.length, 0);
  assert.equal(audio.narrating, true);

  advance(499);
  assert.equal(said.length, 0);
  advance(1);
  assert.deepEqual(said.map((u) => u.text), ['换个数字试试！']);
  said[0].onstart();
  said[0].onend();

  advance(259);
  assert.equal(said.length, 1);
  advance(1);
  assert.deepEqual(said.map((u) => u.text), ['换个数字试试！', '一加二等于几？']);
  said[1].onstart();
  said[1].onend();
  assert.equal(audio._seqRun, null);
  audio._lastSpeechEnd -= 400;
  assert.equal(audio.narrating, false);

  audio.speakSequence(['三减一等于二！'], { delay: 500 });
  advance(200);
  audio.cancelSpeech();
  advance(400);
  assert.equal(said.length, 2);
});

test('mergedPairLayout joins uneven and symmetric pairs centered at x=0 with grounded badgeX', () => {
  const u = 1.38;
  const asym = mergedPairLayout(2, 1, u, 1, 2, 1); // 4 (2x2) + 1 (1x1)
  assert.ok(asym.leftX < 0 && asym.rightX > 0);
  const leftOuter = asym.leftX - (2 * u) / 2;
  const leftInner = asym.leftX + (2 * u) / 2;
  const rightInner = asym.rightX - (1 * u) / 2;
  const rightOuter = asym.rightX + (1 * u) / 2;
  assert.ok(Math.abs(leftOuter + rightOuter) < 1e-9);
  assert.ok(Math.abs((rightInner - leftInner) - 0.04) < 1e-9);
  assert.ok(asym.badgeX >= asym.leftX && asym.badgeX <= 0);

  const tallLeft = mergedPairLayout(1, 1, u, 1, 3, 1); // 3 (1x3) + 1 (1x1)
  assert.ok(tallLeft.badgeX < 0 && tallLeft.badgeX >= tallLeft.leftX);
  assert.ok(tallLeft.badgeX <= tallLeft.leftX + u / 2 - 0.41);

  const tallRight = mergedPairLayout(1, 1, u, 0.92, 2, 3); // 2 (1x2) + 3 (1x3)
  assert.ok(tallRight.badgeX > 0 && tallRight.badgeX <= tallRight.rightX);

  const sym = mergedPairLayout(1, 1, u, 1, 2, 2); // 2 + 2
  assert.ok(Math.abs(sym.leftX + sym.rightX) < 1e-9);
  assert.equal(sym.badgeX, 0);
});

test('splitMergeDelay syncs with equals/等于 and nextCustomPair generates varied 1..9 pairs', () => {
  assert.equal(splitMergeDelay(1820, 'en'), 801);
  assert.equal(splitMergeDelay(1320, 'zh'), 554);
  assert.equal(splitMergeDelay(4000, 'en'), 820);
  assert.equal(splitMergeDelay(500, 'zh'), 420);
  assert.equal(splitMergeDelay(undefined, 'en'), 640);
  assert.equal(splitMergeDelay(undefined, 'zh'), 540);

  for (let i = 0; i < 20; i++) {
    const [aAdd, bAdd] = nextCustomPair('+', 3, 2);
    assert.ok(aAdd >= 1 && aAdd <= 9 && bAdd >= 1 && bAdd <= 9);
    assert.ok(!(aAdd === 3 && bAdd === 2));

    const [aSub, bSub] = nextCustomPair('-', 5, 2);
    assert.ok(aSub >= 1 && aSub <= 9 && bSub >= 1 && bSub <= 9 && aSub >= bSub);
    assert.ok(!(aSub === 5 && bSub === 2));
  }
});
