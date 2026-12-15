import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../quest/game.js';
import { Learning } from '../quest/learning.js';
import { questionBank } from '../quest/questions.js';
import { characters, FLOOR, levels, startingCharacter } from '../quest/levels.js';
import { recordKey } from '../quest/progress.js';
import { quadrupedAnimations, quadrupedFrame } from '../quest/quadrupeds.js';

const blank = () => ({ cleared: 0, learning: 0, records: {}, review: {} });
const game = new Game(blank(), { play() {} });
const base = { level: 0, speed: 'normal', character: 0, style: 0, ghost: true };
const params = { left: false, right: false, dash: false, jump: false, jumpPressed: false };
function step(g, input = {}) { g.tick({ ...params, ...input }, 1/120); }
function advance(g, count, input = {}) { for (let i=0;i<count;i++) step(g,input); }

test('the three quadrupeds are starters with distinct stride, aerial and landing poses', () => {
  assert.equal(game.settings.character, startingCharacter);
  const starters = characters.filter(character => character.animation);
  assert.deepEqual(starters.map(character => character.animation), ['raibolton', 'flarekitten', 'aquafin']);
  assert.equal(characters.find(character => character.name === '深淵の魔導王').unlockAt, 3);
  for (const character of starters) {
    assert.equal(character.unlockAt, 0);
    const animation = quadrupedAnimations[character.animation];
    const frame = pose => quadrupedFrame(animation, pose);
    const stride = [0, 17, 34, 51].map(gait => frame({ running: true, grounded: true, gait }));
    const frames = new Set([
      ...stride, frame({}),
      frame({ grounded: false, launch: .2, vy: -400 }),
      frame({ grounded: false, vy: 95 }),
      frame({ grounded: true, land: .12 })
    ]);
    assert.equal(frames.size, 8);
    assert.equal(frame({ running: true, grounded: true, gait: 68 }), stride[0]);
    for (const [x, y, w, h, ax, ay] of frames) {
      assert.ok(x >= 0 && y >= 0 && x + w <= 768 && y + h <= 512);
      assert.ok(ax >= x && ax <= x + w && ay >= y && ay <= y + h);
    }
  }
});

test('the grammar decks and spaced review present three distinct choices', () => {
  assert.equal(questionBank.flat().length, 36);
  for (let level = 0; level < questionBank.length; level++) {
    const learning = new Learning(level);
    for (let i = 0; i < questionBank[level].length; i++) {
      const q = learning.next();
      assert.equal(new Set(q.options).size, 3);
      assert.equal(learning.answer(q, q.options.indexOf(q.item[2])).correct, true);
    }
  }
  const learning = new Learning(0);
  const first = learning.next();
  learning.answer(first, (first.options.indexOf(first.item[2]) + 1) % 3);
  assert.notEqual(learning.next().item, first.item);
  assert.notEqual(learning.next().item, first.item);
  assert.equal(learning.next().item, first.item);
  const [prompt, options, answer] = first.item;
  const saved = [{ item: [prompt, options.slice(0, 2), answer], after: 0 }];
  assert.equal(new Learning(2, saved).next().options.length, 3);
});

test('the boss quiz freezes play for two seconds and a correct answer hits only after the arrow arrives', () => {
  const run = new Game(blank(), { play() {} });
  run.start(base);
  const deck = run.decks.find(item => item.id === 'arena');
  Object.assign(run.player, { x: 142, y: deck.y, support: deck });
  advance(run, 52);
  assert.ok(run.quiz);
  assert.equal(run.boss.active, true);
  const { x, y } = run.player;
  const time = run.time;
  const hp = run.boss.hp;
  const quiz = run.quiz;
  run.answer(quiz.question.options.indexOf(quiz.question.item[2]));
  run.answer((quiz.choice + 1) % 3);
  advance(run, 228, { right: true, jumpPressed: true, jump: true });
  assert.deepEqual([run.time, run.player.x, run.player.y, run.boss.hp], [time, x, y, hp]);
  advance(run, 20);
  assert.ok(run.boss.arrow);
  assert.equal(run.boss.hp, hp);
  advance(run, 54);
  assert.equal(run.boss.hp, hp - 1);
  assert.equal(run.learning.correct, 1);
});

test('each requested boss image is mapped to its stage and wrong answers launch distinct warning strikes', () => {
  for (const [index, level] of levels.entries()) {
    assert.equal(level.arena.asset, 'monster-0' + (index + 4) + '.webp');
    const run = new Game(blank(), { play() {} });
    run.start({ ...base, level: index });
    const arena = run.decks.find(deck => deck.id === 'arena');
    Object.assign(run.player, { x: 173, y: arena.y, support: arena });
    advance(run, 62);
    const quiz = run.quiz;
    run.answer((quiz.question.options.indexOf(quiz.question.item[2]) + 1) % 3);
    advance(run, 245);
    assert.equal(run.boss.hp, level.arena.hp);
    assert.equal(run.boss.volley.length, 5 + index * 2);
    assert.ok(run.boss.volley.every(attack => attack.at > run.clock));
    assert.ok(new Set(run.boss.volley.map(attack => attack.x)).size >= 5);
    advance(run, 90);
    assert.equal(run.fails, 1);
    assert.equal(run.player.y, arena.y);
    assert.equal(run.learning.review.length, 1);
  }
});

function climb(run) {
  const course = run.level.decks;
  let reached = new Set();
  for (let i = 0; i < 30 && !run.boss.active; i++) {
    const p = run.player;
    const target = course.find(deck => deck.y < p.y - 26);
    const arena = run.level.arena;
    const goalX = target ? target.x + target.w / 2 : arena.startX;
    const top = target?.y ?? arena.y;
    step(run, { jumpPressed: true, jump: true, right: p.x < goalX });
    let secondJump = false;
    for (let tick = 0; tick < 220; tick++) {
      const airJump = !secondJump && p.jumps === 1 && p.vy > -28 && p.y > top - 43;
      if (airJump) secondJump = true;
      step(run, { jumpPressed: airJump, jump: true, right: p.x < goalX - 4, left: p.x > goalX + 4 });
      if (run.boss.active || (p.grounded && !p.flight)) break;
    }
    if (p.support) reached.add(p.support.id);
  }
  return reached;
}

test('all three vertical routes can be climbed and cleared through the boss and goal', () => {
  for (const [level, config] of levels.entries()) {
    const run = new Game(blank(), { play() {} });
    run.start({ ...base, level });
    // Keep the route test deterministic. Enemy collision is tested separately.
    run.enemies.forEach(enemy => { enemy.alive = false; });
    const reached = climb(run);
    assert.ok(run.boss.active, config.name + ' ' + [...reached]);
    assert.ok(reached.size >= 7, config.name);
    assert.ok(run.player.y < FLOOR - 1100);
    for (let ticks = 0; ticks < 3000 && run.boss.hp; ticks++) {
      if (run.quiz?.choice === null) {
        const q = run.quiz.question;
        run.answer(q.options.indexOf(q.item[2]));
      }
      step(run);
    }
    assert.equal(run.boss.hp, 0, config.name);
    for (let ticks = 0; ticks < 360 && run.mode === 'play'; ticks++) step(run, { right: true });
    assert.equal(run.mode, 'result', config.name);
    assert.ok(run.progress.records[recordKey(level, 'normal')]);
  }
});

test('side enemies can be stomped and hidden coins reveal at their elevation', () => {
  const run = new Game(blank(), { play() {} });
  run.start(base);
  const enemy = run.enemies[0];
  enemy.roam = 0;
  Object.assign(run.player, { x: enemy.home, y: enemy.y - 38, vy: 210, grounded: false });
  step(run);
  assert.equal(enemy.alive, false);
  assert.ok(run.player.vy < 0);
  const hidden = run.collectibles.find(coin => coin.hidden);
  assert.equal(hidden.revealed, false);
  Object.assign(run.player, { x: hidden.x, y: hidden.y + 28, vy: 0 });
  run.collect();
  assert.equal(hidden.revealed, true);
  assert.equal(run.hiddenCoins, 1);
});

test('rankings prefer coins then time, with fastest ghost saved separately', () => {
  const race = new Game(blank(), { play() {} });
  const runs = [[11, 18], [17, 29], [17, 26], [22, 40]];
  for (const [coins, time] of runs) {
    race.start(base);
    race.coins = coins;
    race.time = time;
    race.samples = [[coins, 300, 1], [coins + 1, 300, 1]];
    race.finish();
  }
  const record = race.progress.records[recordKey(0, 'normal')];
  assert.deepEqual(record.scores.map(({ coins, time }) => [coins, time]), [[22, 40], [17, 26], [17, 29], [11, 18]]);
  assert.equal(record.time, 18);
  assert.equal(record.ghost[0][0], 11);
  assert.equal(race.lastResult.best, true);
  assert.equal(race.lastResult.fastest, false);
});

test('three lives, single-use heart pickups and clean game-over retries', () => {
  const run = new Game(blank(), { play() {} });
  run.start(base);
  const heart = run.hearts[0];
  Object.assign(run.player, { x: heart.x, y: heart.y + 25 });
  run.collect();
  assert.equal(heart.taken, false, 'save the heart while lives are full');
  run.fail();
  assert.equal(run.lives, 2);
  Object.assign(run.player, { x: heart.x, y: heart.y + 25 });
  run.collect();
  assert.equal(run.lives, 3);
  assert.equal(heart.taken, true);
  run.fail();
  Object.assign(run.player, { x: heart.x, y: heart.y + 25 });
  run.collect();
  assert.equal(run.lives, 2);
  run.fail();
  assert.equal(run.mode, 'play');
  assert.equal(run.lives, 1);
  run.fail();
  assert.equal(run.mode, 'gameover');
  assert.equal(run.lives, 0);
  assert.equal(run.progress.records[recordKey(0, 'normal')], undefined);
  run.start(base);
  assert.equal(run.mode, 'play');
  assert.equal(run.lives, 3);
  assert.equal(run.hearts[0].taken, false);
});

test('jump eases through the apex and keeps momentum after direction is released', () => {
  const run = new Game(blank(), { play() {} });
  run.start(base);
  run.player.x = 43;
  step(run, { jump: true, jumpPressed: true });
  let nearApex = 0;
  let highest = FLOOR;
  for (let i = 0; i < 190 && !run.player.grounded; i++) {
    step(run, { jump: true });
    highest = Math.min(highest, run.player.y);
    if (Math.abs(run.player.vy) < 95) nearApex++;
  }
  assert.ok(nearApex >= 28);
  assert.ok(highest < FLOOR - 85);

  run.start(base);
  run.player.vx = 183;
  step(run, { jump: true, jumpPressed: true, right: true });
  const x = run.player.x;
  advance(run, 15, { jump: true });
  assert.ok(run.player.x > x + 15);
  assert.ok(run.player.vx > 85);
  advance(run, 27, { left: true, jump: true });
  assert.ok(run.player.vx < 0);

  run.start(base);
  run.player.vx = 183;
  advance(run, 15);
  assert.equal(run.player.vx, 0);
});
