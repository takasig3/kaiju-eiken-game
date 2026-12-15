import { FLOOR, characters, difficulty, levels, startingCharacter } from "./levels.js";
import { Learning } from "./learning.js";
import { recordKey, saveProgress } from "./progress.js";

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
    this.start({ level: 0, speed: "normal", course: "e5", character: startingCharacter, style: 0, ghost: true });
    this.mode = "menu";
  }

  start(settings) {
    this.settings = settings;
    this.level = levels[settings.level];
    this.tuning = difficulty[settings.speed];
    this.learning = new Learning(settings.course, this.progress.review[settings.course]);
    this.mode = "play";
    this.queuedJump = false;
    this.time = 0;
    this.clock = 0;
    this.camera = 0;
    this.accumulator = 0;
    this.fails = 0;
    this.points = 0;
    this.coins = 0;
    this.relic = false;
    this.combo = 0;
    this.comboTime = 0;
    this.message = null;
    this.particles = [];
    this.trail = [];
    this.afterimage = 0;
    this.checkpoint = START;
    this.checkpointIndex = 0;
    this.collectibles = this.level.coins.map(([x, y]) => ({ x, y, taken: false }));
    this.enemies = this.level.enemies.map(([home, roam, chases]) => ({ home, x: home, roam, chases, alive: true }));
    this.gates = this.level.study.map(x => ({ x, resolved: false, question: null }));
    this.switchOn = false;
    this.decks = this.level.decks.map(deck => ({ ...deck, crumble: null }));
    this.boss = { x: this.level.bossX, y: FLOOR, health: this.level.boss + 1, shield: this.level.boss === 3, invincible: 0, attack: 1.6, shots: [] };
    this.samples = [];
    this.sampleAt = 0;
    this.record = this.progress.records[recordKey(settings.level, settings.speed)];
    this.activeGate = null;
    this.lastResult = null;
    this.respawn();
  }

  respawn() {
    this.player = { x: this.checkpoint, y: FLOOR, vx: 0, vy: 0, facing: 1, grounded: true, support: null,
      grace: 0, jumps: 0, buffer: 0, cut: false, land: 0, launch: 0, boost: 0, safety: .65, flight: null, gait: 0 };
    this.decks.forEach(deck => { deck.crumble = null; });
    this.boss.shots = [];
    this.boss.attack = 1.8;
    this.combo = 0;
    this.comboTime = 0;
    this.camera = clamp(this.player.x - this.view * .38, 0, Math.max(0, this.level.length - this.view));
  }

  flash(text, color = "#fff4c8") {
    this.message = { text, color, until: this.clock + 2 };
  }

  award(kind, value) {
    this.combo++;
    this.comboTime = 2.45;
    this.points += value * Math.min(5, this.combo);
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
    this.fails++;
    this.sound.play("retry");
    this.flash("もう一度！", "#ffd28c");
    this.sparks(this.player.x, Math.min(this.player.y, FLOOR), "#ffd09c", 18);
    this.time += 2;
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
    return !this.level.gaps.some(([from, to]) => x > from && x < to);
  }

  jump(air = false) {
    const p = this.player;
    p.vy = air ? -405 : -491;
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
    p.boost = Math.max(0, p.boost - dt);
    if (p.flight) {
      const trip = p.flight;
      const part = clamp((this.clock - trip.time) / trip.duration, 0, 1);
      p.x = trip.from + (trip.to - trip.from) * part;
      p.y = FLOOR - Math.sin(part * Math.PI) * trip.height;
      if (part === 1) {
        p.flight = null;
        p.grounded = true;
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
      p.vy = Math.max(p.vy, -237);
      p.cut = false;
    }

    const direction = Number(input.right) - Number(input.left);
    if (direction) p.facing = direction;
    const cruise = p.boost > 0 || input.dash ? DASH : MOVE;
    const speed = direction * cruise * this.tuning.speed;
    p.vx += clamp(speed - p.vx, -dt * (direction ? 2350 : 3400), dt * (direction ? 2350 : 3400));

    if (p.support && this.available(p.support)) {
      const before = deckPosition(p.support, this.clock - dt);
      const after = deckPosition(p.support, this.clock);
      p.x += after.x - before.x;
      p.y += after.y - before.y;
      if (p.support.kind === "belt") p.x += dt * p.support.speed;
      if (p.support.kind === "slide") p.x += dt * 88;
    }
    const foot = p.y;
    p.x = clamp(p.x + p.vx * dt, 23, this.level.length - 28);
    p.vy += dt * (p.vy < 0 ? 1080 : 1420);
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
      p.land = .16;
      this.sparks(p.x, p.y, "#ddd5a8", 8, 77);
    }
    p.vy = 0;
    if (p.support?.kind === "crumble" && p.support.crumble === null) p.support.crumble = this.clock;
    if ((this.level.springs ?? []).some(x => Math.abs(x - p.x) < 18) && landing === FLOOR) {
      p.vy = -650;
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
    if (p.flight || Math.abs(x - p.x) > radius || p.y < top || p.y - 43 > y) return false;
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
    if (!p.safety && !p.boost) {
      this.fail();
      return true;
    }
    return false;
  }

  opponents(previous, dt) {
    const p = this.player;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      if (enemy.chases && Math.abs(enemy.x - p.x) < 245) {
        enemy.x = clamp(enemy.x + Math.sign(p.x - enemy.x) * dt * 102 * this.tuning.patrol,
          enemy.home - enemy.roam, enemy.home + enemy.roam);
      } else {
        enemy.x = enemy.home + Math.sin(this.clock * this.tuning.patrol * 1.6 + enemy.home) * enemy.roam;
      }
      if (this.encounter(previous, enemy.x, FLOOR, 32, 37, () => {
        enemy.alive = false;
        this.award("stomp", 120);
        this.sparks(enemy.x, FLOOR - 25, "#ffbd89", 23, 150);
        this.flash("ナイス踏みつけ！");
      })) return true;
    }

    const boss = this.boss;
    if (!boss.health) return false;
    boss.invincible = Math.max(0, boss.invincible - dt);
    if (Math.abs(p.x - boss.x) < 425) {
      boss.attack -= dt;
      if (boss.attack <= 0) {
        const side = p.x < boss.x ? -1 : 1;
        boss.shots.push({ x: boss.x + side * 50, y: FLOOR - 16, vx: side * (120 + this.level.boss * 24) * this.tuning.patrol });
        boss.attack = this.level.boss === 3 ? 1.6 : 2.65;
      }
    }
    for (const shot of boss.shots) {
      shot.x += shot.vx * dt;
      if (!p.safety && !p.boost && !p.flight && Math.abs(shot.x - p.x) < 21 && p.y > shot.y - 10 && p.y - 40 < shot.y + 8) {
        this.fail();
        return true;
      }
    }
    boss.shots = boss.shots.filter(shot => Math.abs(shot.x - boss.x) < 660);
    return this.encounter(previous, boss.x, boss.y, 49, 76, () => {
      if (boss.invincible) return;
      boss.invincible = .35;
      this.award("stomp", 250);
      if (boss.shield) {
        boss.shield = false;
        this.flash("バリアを破った！");
      } else {
        boss.health--;
        this.flash(boss.health ? "ボスにヒット！" : "仲間になったよ！");
      }
      this.sparks(boss.x, FLOOR - 73, "#f6b3fc", 34, 170);
      if (!boss.health) boss.shots = [];
    });
  }

  collect() {
    const p = this.player;
    for (const coin of this.collectibles) {
      if (coin.taken || Math.abs(coin.x - p.x) > 21 || Math.abs(coin.y - (p.y - 28)) > 25) continue;
      coin.taken = true;
      this.coins++;
      this.award("coin", 30);
      this.sparks(coin.x, coin.y, "#ffe592", 5, 73);
    }
    const [rx, ry] = this.level.relic;
    if (!this.relic && (!this.level.hiddenRelic || this.switchOn)
        && Math.abs(rx - p.x) < 25 && Math.abs(ry - (p.y - 22)) < 25) {
      this.relic = true;
      this.award("good", 420);
      this.sparks(rx, ry, "#b7ffef", 28, 140);
      this.flash(this.level.badge + "を発見！");
    }
  }

  devices(previous) {
    const p = this.player;
    if (this.tuning.checkpoints) {
      const next = this.level.checkpoints[this.checkpointIndex];
      if (next !== undefined && p.grounded && this.onGround(p.x) && p.x >= next) {
        this.checkpointIndex++;
        this.checkpoint = p.x;
        this.flash("チェックポイント");
        this.sound.play("flag");
      }
    }
    if (p.flight) return;
    if (!this.switchOn && this.level.switches?.some(x => Math.abs(x - p.x) < 17 && p.grounded && this.onGround(p.x) && p.y === FLOOR)) {
      this.switchOn = true;
      this.flash("隠し足場がひらいた！");
      this.sound.play("flag");
    }
    const cannon = this.level.cannons?.find(device => previous.x < device.x && p.x >= device.x && p.y >= FLOOR - 36);
    if (cannon) {
      p.flight = { from: p.x, to: cannon.to, time: this.clock, duration: 1.25, height: 243 };
      p.buffer = 0;
      this.flash("大砲でひとっ飛び！");
      this.sound.play("spring");
    }
    const warp = this.level.warps?.find(device => previous.x < device.x && p.x >= device.x);
    if (warp) {
      p.x = warp.to;
      p.y = FLOOR;
      p.vy = 0;
      this.sparks(p.x, p.y - 28, "#af9af7", 25, 160);
      this.camera = Math.max(0, p.x - this.view * .38);
      this.flash("ワープ！");
      this.sound.play("portal");
    }
  }

  study(previous) {
    const p = this.player;
    const gate = this.gates.find(item => !item.resolved && item.x >= p.x - 10 && item.x - p.x < 490);
    this.activeGate = gate ?? null;
    if (!gate) return;
    gate.question ??= this.learning.next();
    if (previous.x >= gate.x || p.x < gate.x) return;
    gate.resolved = true;
    this.activeGate = null;
    const high = p.y < FLOOR - 51;
    const result = this.learning.answer(gate.question, high ? 0 : 1);
    if (result.correct) {
      p.boost = 2.15 + Math.min(3, this.learning.streak) * .4;
      if (this.level.boss === 3 && this.learning.streak >= 2) this.boss.shield = false;
      this.award("good", 220);
      this.sparks(p.x, p.y - 28, "#a9f5e9", 21, 132);
      this.flash(this.learning.streak > 1 ? "正解 " + this.learning.streak + "連続！" : "正解！ スター加速", "#a9f5e9");
    } else {
      this.sound.play("bad");
      this.flash("正解は「" + result.answer + "」", "#fff0be");
    }
  }

  finish() {
    const stars = 1 + Number(this.relic) + Number(this.time < 76 && this.coins >= 18);
    const id = recordKey(this.settings.level, this.settings.speed);
    const before = this.progress.records[id];
    const best = !before || this.time < before.time;
    const scores = [...(before?.scores ?? []), this.time].sort((a, b) => a - b).slice(0, 5);
    this.progress.records[id] = {
      time: best ? this.time : before.time, ghost: best ? this.samples : before.ghost, scores,
      stars: Math.max(stars, before?.stars ?? 0)
    };
    const previousCleared = this.progress.cleared;
    this.progress.cleared = Math.max(previousCleared, this.settings.level + 1);
    this.progress.learning += this.learning.correct;
    this.progress.review[this.settings.course] = this.learning.pending();
    saveProgress(this.progress);
    const boss = characters[this.level.boss];
    const unlocked = boss.unlockAt > previousCleared && boss.unlockAt <= this.progress.cleared;
    this.lastResult = { stars, best, scores, unlocked };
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
    this.devices(preceding);
    this.collect();
    this.study(preceding);
    while (this.time >= this.sampleAt && this.samples.length < 1000) {
      this.samples.push([Math.round(p.x), Math.round(p.y), p.facing]);
      this.sampleAt += 1 / 6;
    }
    const target = clamp(p.x - this.view * .42 - p.vx * .30, 0, Math.max(0, this.level.length - this.view));
    this.camera += (target - this.camera) * Math.min(1, dt * 8.5);
    if (p.x >= this.level.length - 80 && !this.boss.health) this.finish();
    else if (p.x >= this.level.length - 83 && this.boss.health && this.mode === "play") {
      if (!this.message || this.message.until < this.clock) this.flash("ボスには上からジャンプ！");
    }
  }

  tick(input, seconds) {
    if (this.mode !== "play") return;
    if (input.jumpPressed) this.queuedJump = true;
    this.accumulator += Math.min(seconds, .05);
    while (this.accumulator >= STEP && this.mode === "play") {
      this.step({ ...input, jumpPressed: this.queuedJump }, STEP);
      this.accumulator -= STEP;
      this.queuedJump = false;
    }
  }
}
