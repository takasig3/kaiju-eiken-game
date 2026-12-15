import { FLOOR, MAX_LIVES, characters, difficulty, levels, startingCharacter } from "./levels.js";
import { Learning } from "./learning.js";
import { compareRuns, recordKey, saveProgress } from "./progress.js";

const MOVE = 186;
const DASH = 324;
const STEP = 1 / 120;
const START = 106;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

export function deckPosition(deck, time) {
  const angle = time * (deck.rate ?? 0) + deck.x / 137;
  return { x: deck.x + (deck.dx ?? 0) * Math.sin(angle),
    y: deck.y + (deck.dy ?? 0) * (deck.kind === "orbit" ? Math.cos(angle) : Math.sin(angle)) };
}

export class Game {
  constructor(progress, sound) {
    this.progress = progress;
    this.sound = sound;
    this.view = 900;
    this.mode = "menu";
    this.start({ level: 0, speed: "normal", character: startingCharacter, style: 0, ghost: true });
    this.mode = "menu";
  }

  start(settings) {
    this.settings = settings;
    this.level = levels[settings.level];
    this.tuning = difficulty[settings.speed];
    this.learning = new Learning(settings.level, this.progress.review.grammar);
    this.mode = "play";
    this.queuedJump = false;
    this.time = 0;
    this.clock = 0;
    this.camera = 0;
    this.cameraY = 0;
    this.accumulator = 0;
    this.fails = 0;
    this.lives = MAX_LIVES;
    this.coins = 0;
    this.hiddenCoins = 0;
    this.relic = false;
    this.combo = 0;
    this.comboTime = 0;
    this.message = null;
    this.particles = [];
    this.trail = [];
    this.afterimage = 0;
    this.checkpoint = { x: START, y: FLOOR, deck: null };
    this.visitedCheckpoints = new Set();
    this.usedDevices = new Set();
    this.boss = { hp: this.level.arena.hp, active: false, next: 0, volley: [], arrow: null };
    this.quiz = null;
    this.collectibles = [
      ...this.level.coins.map(([x, y]) => ({ x, y, taken: false, revealed: true })),
      ...this.level.hiddenCoins.map(([x, y, needsSwitch]) => ({ x, y, needsSwitch, taken: false, hidden: true, revealed: false }))
    ];
    this.hearts = this.level.hearts.map(([x, y]) => ({ x, y, taken: false }));
    this.enemies = this.level.enemies.map(([home, roam, chases, y]) => ({ home, x: home, y, roam, chases, alive: true }));
    this.switchOn = false;
    this.decks = this.level.decks.map(deck => ({ ...deck, crumble: null }));
    this.samples = [];
    this.sampleAt = 0;
    this.record = this.progress.records[recordKey(settings.level, settings.speed)];
    this.lastResult = null;
    this.respawn();
  }

  respawn() {
    this.player = { x: this.checkpoint.x, y: this.checkpoint.y, vx: 0, vy: 0, facing: 1, grounded: true, support: this.checkpoint.deck,
      grace: 0, jumps: 0, buffer: 0, cut: false, land: 0, launch: 0, safety: .65, flight: null, gait: 0 };
    this.decks.forEach(deck => { deck.crumble = null; });
    this.cameraY = Math.min(0, this.player.y - 230);
    this.combo = 0;
    this.comboTime = 0;
    this.camera = this.horizontalView();
  }

  horizontalView() {
    if (this.view >= this.level.length) return (this.level.length - this.view) / 2;
    const p = this.player;
    const focus = this.boss.active ? p.x * .68 + this.level.arena.bossX * .32 : p.x - p.vx * .24;
    return clamp(focus - this.view * .46, 0, this.level.length - this.view);
  }

  flash(text, color = "#fff4c8") {
    this.message = { text, color, until: this.clock + 2 };
  }

  award(kind) {
    this.combo++;
    this.comboTime = 2.45;
    this.sound.play(kind, 1 + Math.min(this.combo, 8) * .045);
  }

  sparks(x, y, color, amount, spread = 100) {
    const used = Math.min(amount, 160 - this.particles.length);
    for (let i = 0; i < used; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * spread + 16;
      this.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 35,
        color, life: .22 + Math.random() * .3, size: 2 + Math.random() * 4 });
    }
  }

  fail() {
    if (this.mode !== "play") return;
    this.fails++;
    this.lives--;
    this.sound.play("retry");
    this.sparks(this.player.x, Math.min(this.player.y, FLOOR), "#ffd09c", 18);
    this.time += 2;
    if (this.boss.active) {
      this.boss.volley = [];
      this.boss.next = this.clock + 1;
      this.quiz = null;
    }
    if (!this.lives) {
      this.mode = "gameover";
      return;
    }
    this.flash("ライフ あと" + this.lives, "#ffd28c");
    this.respawn();
  }

  surface(deck, x, time) {
    const { x: left, y: top } = deckPosition(deck, time);
    return { left, y: top + (deck.rise ?? 0) * clamp((x - left) / deck.w, 0, 1) };
  }

  available(deck) {
    return (deck.kind !== "secret" || this.switchOn) && (deck.crumble === null || this.clock - deck.crumble < .44);
  }

  onGround(x) {
    return x >= 22 && x <= this.level.length - 22;
  }

  jump(air = false) {
    const p = this.player;
    p.vy = air ? -431 : -517;
    p.grounded = false;
    p.support = null;
    p.jumps = air ? 2 : 1;
    p.grace = 0;
    p.cut = true;
    p.launch = .2;
    p.buffer = 0;
    this.sound.play(air ? "air" : "jump");
    this.sparks(p.x, p.y, air ? "#a9f3f2" : "#eadbaf", air ? 10 : 5);
  }

  move(input, dt) {
    const p = this.player;
    const previous = { x: p.x, y: p.y };
    p.safety = Math.max(0, p.safety - dt);
    p.land = Math.max(0, p.land - dt);
    p.launch = Math.max(0, p.launch - dt);
    if (p.flight) {
      const trip = p.flight;
      const part = clamp((this.clock - trip.time) / trip.duration, 0, 1);
      p.x = trip.from + (trip.to - trip.from) * part;
      p.y = trip.fromY + (trip.target.y - trip.fromY) * part - Math.sin(part * Math.PI) * 66;
      if (part === 1) {
        p.flight = null;
        p.grounded = true;
        p.support = trip.target;
        p.jumps = 0;
        p.land = .16;
      }
      return previous;
    }

    p.grace = p.grounded ? this.tuning.grace : Math.max(0, p.grace - dt);
    if (input.jumpPressed) p.buffer = .145;
    if (p.buffer > 0 && p.grace > 0) this.jump();
    else if (input.jumpPressed && p.jumps < 2) this.jump(true);
    else p.buffer = Math.max(0, p.buffer - dt);
    if (!input.jump && p.cut) {
      if (p.vy < -237) p.vy = Math.min(-237, p.vy + 4600 * dt);
      else p.cut = false;
    }

    const direction = Number(input.right) - Number(input.left);
    if (direction) p.facing = direction;
    const cruise = input.dash ? DASH : MOVE;
    const speed = direction * cruise * this.tuning.speed;
    const acceleration = p.grounded
      ? (direction ? 2550 : 3350)
      : (direction ? 1510 : 510 + Math.abs(p.vx) * 1.15);
    p.vx += clamp(speed - p.vx, -dt * acceleration, dt * acceleration);

    if (p.support && this.available(p.support)) {
      const before = deckPosition(p.support, this.clock - dt);
      const after = deckPosition(p.support, this.clock);
      p.x += after.x - before.x;
      p.y += after.y - before.y;
      if (p.support.kind === "belt") p.x += dt * p.support.speed;
      if (p.support.kind === "slide") p.x += dt * 88;
    }
    const foot = p.y;
    const arena = this.level.arena;
    const left = this.boss.active ? arena.x + 12 : 23;
    const right = this.boss.active ? arena.x + arena.w - 12 : this.level.length - 28;
    p.x = clamp(p.x + p.vx * dt, left, right);
    const apex = Math.min(1, Math.abs(p.vy) / 156);
    const normalGravity = p.vy < 0 ? 1200 : 1660;
    const gravity = p.grounded ? normalGravity : 525 + (normalGravity - 525) * apex * apex * (3 - 2 * apex);
    p.vy = Math.min(770, p.vy + dt * gravity);
    p.y += p.vy * dt;
    const wasGrounded = p.grounded;
    const support = p.support;
    p.support = null;
    p.grounded = false;
    if (!wasGrounded && p.grace === 0 && p.jumps === 0) p.jumps = 1;
    if (p.vy < 0) return previous;

    let landing = this.onGround(p.x) && foot <= FLOOR && p.y >= FLOOR ? FLOOR : Infinity;
    for (const deck of this.decks) {
      if (!this.available(deck)) continue;
      const spot = this.surface(deck, p.x, this.clock);
      const carried = support === deck && wasGrounded;
      const oldTop = this.surface(deck, previous.x, this.clock - dt).y;
      if (p.x + 8 > spot.left && p.x - 8 < spot.left + deck.w && (carried || (foot <= Math.max(oldTop, spot.y) + 2 && p.y >= spot.y))
          && spot.y < landing) {
        landing = spot.y;
        p.support = deck;
      }
    }
    if (landing === Infinity) return previous;
    p.y = landing;
    p.grounded = true;
    p.cut = false;
    p.jumps = 0;
    if (!wasGrounded && p.vy > 145) {
      p.land = .12 + Math.min(p.vy, 550) * .00012;
      this.sparks(p.x, p.y, "#ddd5a8", 8, 77);
    }
    p.vy = 0;
    if (p.support?.kind === "crumble" && p.support.crumble === null) p.support.crumble = this.clock;
    if ((this.level.springs ?? []).some(x => Math.abs(x - p.x) < 18) && landing === FLOOR) {
      p.vy = -683;
      p.grounded = false;
      p.grace = 0;
      p.launch = .25;
      this.sound.play("spring");
      this.sparks(p.x, p.y, "#a5f5d9", 15, 130);
      this.flash("トランポリン！");
    }
    return previous;
  }

  encounter(previous, x, y, radius, height, stomp) {
    const p = this.player;
    const top = y - height;
    if (p.flight || Math.abs(x - p.x) > radius || p.y < top || p.y - 37 > y) return false;
    if (p.vy > 0 && previous.y <= top + 3) {
      p.y = top;
      p.vy = -375;
      p.grounded = false;
      p.jumps = 0;
      p.cut = false;
      p.safety = Math.max(.32, p.safety);
      p.launch = .2;
      stomp();
      return false;
    }
    if (!p.safety) {
      this.fail();
      return true;
    }
    return false;
  }

  opponents(previous, dt) {
    const p = this.player;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      if (enemy.chases && Math.abs(enemy.y - p.y) < 55 && Math.abs(enemy.x - p.x) < 245) {
        enemy.x = clamp(enemy.x + Math.sign(p.x - enemy.x) * dt * 102 * this.tuning.patrol,
          enemy.home - enemy.roam, enemy.home + enemy.roam);
      } else {
        enemy.x = enemy.home + Math.sin(this.clock * this.tuning.patrol * 1.6 + enemy.home) * enemy.roam;
      }
      if (this.encounter(previous, enemy.x, enemy.y, 32, 37, () => {
        enemy.alive = false;
        this.award("stomp");
        this.sparks(enemy.x, enemy.y - 25, "#ffbd89", 23, 150);
        this.flash("ナイス踏みつけ！");
      })) return true;
    }

    return false;
  }

  collect() {
    const p = this.player;
    if (this.lives < MAX_LIVES) {
      const heart = this.hearts.find(item => !item.taken && Math.abs(item.x - p.x) < 22
        && Math.abs(item.y - (p.y - 25)) < 22);
      if (heart) {
        heart.taken = true;
        this.lives++;
        this.sound.play("good");
        this.sparks(heart.x, heart.y, "#ffa6bb", 15, 112);
        this.flash("ライフ回復！", "#ffbad0");
      }
    }
    for (const coin of this.collectibles) {
      if (coin.taken || (coin.needsSwitch && !this.switchOn)) continue;
      const horizontal = Math.abs(coin.x - p.x);
      const vertical = Math.abs(coin.y - (p.y - 28));
      if (!coin.revealed && horizontal < 105 && vertical < 72) coin.revealed = true;
      if (horizontal > 21 || vertical > 25) continue;
      coin.taken = true;
      this.coins++;
      if (coin.hidden) {
        this.hiddenCoins++;
        this.flash("かくしコイン発見！", "#a9f5e9");
      }
      this.award("coin");
      this.sparks(coin.x, coin.y, "#ffe592", 5, 73);
    }
    const [rx, ry] = this.level.relic;
    if (!this.relic && (!this.level.hiddenRelic || this.switchOn)
        && Math.abs(rx - p.x) < 25 && Math.abs(ry - (p.y - 22)) < 25) {
      this.relic = true;
      this.award("good");
      this.sparks(rx, ry, "#b7ffef", 28, 140);
      this.flash(this.level.badge + "を発見！");
    }
  }

  devices() {
    const p = this.player;
    if (!p.grounded || p.flight) return;
    const deck = p.support;
    if (deck && this.tuning.checkpoints && this.level.checkpoints.includes(deck.id)
        && !this.visitedCheckpoints.has(deck.id) && deck.y < this.checkpoint.y) {
      this.visitedCheckpoints.add(deck.id);
      this.checkpoint = { x: deck.x + deck.w / 2, y: deck.y, deck };
      this.flash("チェックポイント");
      this.sound.play("flag");
    }
    const nearby = device => Math.abs(device.x - p.x) < 16 && Math.abs(device.y - p.y) < 3;
    if (!this.switchOn && this.level.switches?.some(nearby)) {
      this.switchOn = true;
      this.flash("隠し足場がひらいた！");
      this.sound.play("flag");
    }
    const cannon = this.level.cannons?.find(device => !this.usedDevices.has(device) && nearby(device));
    const warp = this.level.warps?.find(device => !this.usedDevices.has(device) && nearby(device));
    const device = cannon || warp;
    if (!device) return;
    this.usedDevices.add(device);
    const target = this.decks.find(item => item.id === device.target);
    if (cannon) {
      p.flight = { from: p.x, fromY: p.y, to: device.toX, target, time: this.clock, duration: .98 };
      p.grounded = false;
      p.buffer = 0;
      this.flash("大砲でひとっ飛び！");
      this.sound.play("spring");
    } else {
      Object.assign(p, { x: warp.toX, y: target.y, support: target, vx: 0, vy: 0 });
      this.sparks(p.x, p.y - 28, "#af9af7", 25, 160);
      this.flash("ワープ！");
      this.sound.play("portal");
    }
  }

  askBoss() {
    this.quiz = { question: this.learning.next(), freeze: 2, choice: null };
    this.queuedJump = false;
  }

  answer(index) {
    if (this.mode !== "play" || !this.quiz || this.quiz.choice !== null
        || !Number.isInteger(index) || index < 0 || index >= this.quiz.question.options.length) return;
    this.quiz.choice = index;
    if (this.quiz.freeze <= 0) this.gradeBoss();
  }

  gradeBoss() {
    const { question, choice } = this.quiz;
    const result = this.learning.answer(question, choice);
    const arena = this.level.arena;
    this.quiz = null;
    if (result.correct) {
      this.boss.arrow = { x: this.player.x, y: this.player.y - 31, age: 0 };
      this.award("good");
      this.flash("正解！ 光の矢が飛ぶ", "#a9f5e9");
    } else {
      this.sound.play("bad");
      this.flash("正解は「" + result.answer + "」。光る床から離れよう！", "#ffe2b2");
      this.boss.volley = Array.from({ length: arena.attacks }, (_, i) => {
        const offset = i === 0 ? 0 : Math.ceil(i / 2) * 52 * (i % 2 ? -1 : 1);
        const width = arena.w - 46;
        const position = this.player.x - arena.x - 23 + offset;
        return { x: arena.x + 23 + ((position % width + width) % width), at: this.clock + .62 + i * .19 };
      });
      this.boss.next = this.boss.volley.at(-1).at + .8;
    }
  }

  bossBattle(dt) {
    const boss = this.boss;
    const p = this.player;
    const arena = this.level.arena;
    if (!boss.active && p.grounded && p.support?.id === "arena") {
      boss.active = true;
      boss.next = this.clock + .35;
      this.checkpoint = { x: arena.startX, y: arena.y, deck: p.support };
      this.flash(arena.name);
    }
    if (!boss.active || !boss.hp) return;
    if (boss.arrow) {
      boss.arrow.age += dt;
      if (boss.arrow.age < .42) return;
      boss.arrow = null;
      boss.hp--;
      boss.next = this.clock + .85;
      this.sparks(arena.bossX, arena.y - 60, arena.color, 36, 175);
      this.sound.play(boss.hp ? "stomp" : "clear");
      this.flash(boss.hp ? "ボスにヒット！" : "ボス撃破！ ゴールへ！");
      return;
    }

    boss.volley = boss.volley.filter(attack => this.clock < attack.at + .27);
    if (!p.safety && p.y > arena.y - 102 && boss.volley.some(attack =>
      this.clock >= attack.at && Math.abs(attack.x - p.x) < 23)) {
      this.fail();
      return true;
    }
    if (!this.quiz && this.clock >= boss.next) this.askBoss();
  }

  finish() {
    const stars = 1 + Number(this.relic) + Number(this.time < 76 && this.coins >= Math.ceil(this.collectibles.length * .55));
    const id = recordKey(this.settings.level, this.settings.speed);
    const before = this.progress.records[id];
    const run = { coins: this.coins, time: this.time };
    const best = !before?.scores?.length || compareRuns(run, before.scores[0]) < 0;
    const fastest = !before || this.time < before.time;
    const scores = [...(before?.scores ?? []), run].sort(compareRuns).slice(0, 5);
    this.progress.records[id] = {
      time: fastest ? this.time : before.time, ghost: fastest ? this.samples : before.ghost, scores,
      stars: Math.max(stars, before?.stars ?? 0)
    };
    const previousCleared = this.progress.cleared;
    this.progress.cleared = Math.max(previousCleared, this.settings.level + 1);
    this.progress.learning += this.learning.correct;
    this.progress.review.grammar = this.learning.pending();
    saveProgress(this.progress);
    const reward = characters[this.level.rewardCharacter];
    const unlocked = reward && reward.unlockAt > previousCleared && reward.unlockAt <= this.progress.cleared;
    this.lastResult = { stars, best, fastest, scores, unlocked: unlocked ? reward.name : null };
    this.mode = "result";
    this.sound.play("clear");
  }

  ghost() {
    const trace = this.settings.ghost && this.record?.ghost;
    if (!trace || this.time > this.record.time || trace.length < 2) return null;
    const sample = this.time * 6;
    const i = Math.min(trace.length - 2, Math.floor(sample));
    const a = trace[i], b = trace[i + 1];
    const t = clamp(sample - i, 0, 1);
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, facing: a[2] };
  }

  step(input, dt) {
    this.clock += dt;
    this.time += dt;
    this.comboTime = Math.max(0, this.comboTime - dt);
    if (!this.comboTime) this.combo = 0;
    this.particles = this.particles.filter(particle => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 235 * dt;
      return (particle.life -= dt) > 0;
    });
    this.trail = this.trail.filter(echo => (echo.life -= dt) > 0);
    this.afterimage -= dt;
    const p = this.player;
    if (Math.abs(p.vx) > 245 || p.flight) {
      if (this.afterimage <= 0) {
        this.trail.push({ x: p.x, y: p.y, size: 20, life: .17, facing: p.facing });
        this.afterimage = .041;
      }
    }
    const preceding = this.move(input, dt);
    if (p.grounded) p.gait += Math.abs(p.x - preceding.x);
    if (p.y > FLOOR + 48) return this.fail();
    if (this.opponents(preceding, dt)) return;
    this.devices();
    this.collect();
    if (this.bossBattle(dt)) return;
    while (this.time >= this.sampleAt && this.samples.length < 1000) {
      this.samples.push([Math.round(p.x), Math.round(p.y), p.facing]);
      this.sampleAt += 1 / 6;
    }
    const target = this.horizontalView();
    this.camera += (target - this.camera) * Math.min(1, dt * 8.5);
    const verticalTarget = clamp(p.y - 230 + clamp(p.vy * .10, -48, 32), this.level.arena.y - 325, 0);
    this.cameraY += (verticalTarget - this.cameraY) * (1 - Math.exp(-7.8 * dt));
    if (this.boss.active && !this.boss.hp && p.x >= this.level.arena.exitX && p.grounded && p.support?.id === "arena") this.finish();
  }

  tick(input, seconds) {
    if (this.mode !== "play") return;
    if (this.quiz?.freeze > 0) {
      this.quiz.freeze = Math.max(0, this.quiz.freeze - seconds);
      this.queuedJump = false;
      this.accumulator = 0;
      if (!this.quiz.freeze && this.quiz.choice !== null) this.gradeBoss();
      return;
    }
    if (input.jumpPressed) this.queuedJump = true;
    this.accumulator += Math.min(seconds, .05);
    while (this.accumulator >= STEP && this.mode === "play" && !(this.quiz?.freeze > 0)) {
      this.step({ ...input, jumpPressed: this.queuedJump }, STEP);
      this.accumulator -= STEP;
      this.queuedJump = false;
    }
  }
}
