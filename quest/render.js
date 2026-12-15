import { FLOOR, HEIGHT, characters, levels, styles } from "./levels.js";
import { deckPosition } from "./game.js";
import { quadrupedAnimations, quadrupedFrame } from "./quadrupeds.js";

const TAU = Math.PI * 2;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const assets = new Map();

function asset(name) {
  if (!assets.has(name)) {
    const image = new Image();
    image.src = new URL("../assets/" + name, import.meta.url).href;
    assets.set(name, image);
  }
  return assets.get(name);
}
for (const level of levels) {
  asset(level.scenery);
  asset(level.arena.asset);
}
for (const character of characters) if (character.asset) asset(character.asset);
for (const animation of Object.values(quadrupedAnimations)) asset(animation.sheet);

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
  }

  resize() {
    const { width, height } = this.canvas.getBoundingClientRect();
    const density = Math.min(devicePixelRatio || 1, 1.7);
    this.canvas.width = Math.max(1, Math.round(width * density));
    this.canvas.height = Math.max(1, Math.round(height * density));
    this.width = Math.max(1, width * HEIGHT / Math.max(height, 1));
    this.ctx.setTransform(this.canvas.width / this.width, 0, 0, this.canvas.height / HEIGHT, 0, 0);
  }

  box(x, y, w, h, radius, color) {
    const c = this.ctx;
    c.beginPath();
    c.roundRect(x, y, w, h, Math.min(radius, w / 2, h / 2));
    c.fillStyle = color;
    c.fill();
  }

  oval(x, y, rx, ry, color) {
    const c = this.ctx;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }

  poly(points, color) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(...points[0]);
    for (const point of points.slice(1)) c.lineTo(...point);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }

  line(x, y, toX, toY, color, width = 2) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(toX, toY);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  star(x, y, radius, color) {
    this.poly(Array.from({ length: 10 }, (_, i) => {
      const angle = i * Math.PI / 5 - Math.PI / 2;
      const r = i % 2 ? radius * .45 : radius;
      return [x + r * Math.cos(angle), y + r * Math.sin(angle)];
    }), color);
  }

  label(text, x, y, color, size = 13) {
    const c = this.ctx;
    c.font = "800 " + size + "px system-ui, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.fillText(text, x, y);
  }

  background(game) {
    const c = this.ctx;
    const level = game.level;
    const sky = c.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, game.settings.level === 2 ? "#665f9d" : "#82d4ed");
    sky.addColorStop(1, game.settings.level === 2 ? "#f3b4b6" : "#fff6c5");
    c.fillStyle = sky;
    c.fillRect(0, 0, this.width, HEIGHT);
    const image = asset(level.scenery);
    if (image.naturalWidth) {
      const scale = Math.max((this.width + 130) / image.naturalWidth, HEIGHT / image.naturalHeight);
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      const shift = Math.max(0, game.level.length - this.width);
      const fraction = shift ? game.camera / shift : 0;
      c.drawImage(image, (this.width - w) * (.21 + .61 * fraction), (HEIGHT - h) * .38, w, h);
    }
    const veil = c.createLinearGradient(0, 0, 0, HEIGHT);
    veil.addColorStop(0, "#f6f5ff0d");
    veil.addColorStop(.58, "#e1e9cc10");
    veil.addColorStop(1, game.settings.level === 2 ? "#30264a9e" : "#6a936468");
    c.fillStyle = veil;
    c.fillRect(0, 0, this.width, HEIGHT);
    for (let i = -1; i < Math.ceil(this.width / 160) + 3; i++) {
      const x = i * 163 - game.camera * .29 % 163;
      const y = 279 + Math.sin((i + Math.floor(game.camera * .29 / 163)) * 3) * 12;
      const shade = game.settings.level === 2 ? "#645c8ebd" : "#72ac7f91";
      this.oval(x, y, 74, 42, shade);
      this.oval(x + 44, y + 10, 73, 37, shade);
    }
  }

  ground(game) {
    const c = this.ctx;
    const { length, palette } = game.level;
    const [edge, mid, deep, gold, light] = palette;
    const fill = c.createLinearGradient(0, FLOOR, 0, HEIGHT);
    fill.addColorStop(0, mid);
    fill.addColorStop(1, deep);
    c.fillStyle = fill;
    c.fillRect(0, FLOOR, length, HEIGHT - FLOOR);
    this.line(0, FLOOR + 4, length, FLOOR + 4, edge, 8);
    this.line(0, FLOOR + 1, length, FLOOR + 1, light);
    for (let x = 19; x < length; x += 25) {
      this.oval(x, FLOOR + 19 + x % 27, 5, 2, "#1e344251");
      if (x % 3 === 0) this.oval(x, FLOOR - 3, 3, 4, gold);
    }

    const top = Math.floor(game.cameraY / 98) * 98;
    for (let y = top; y < game.cameraY + HEIGHT && y < FLOOR - 60; y += 98) {
      for (const x of [25, length - 25]) {
        this.line(x, y - 50, x, y + 50, "#d8edd148", 2);
        this.star(x, y - 4, 8, "#fff5c26d");
        this.label("↑", x, y + 16, "#eff9f3c0", 15);
      }
    }
  }

  decks(game) {
    const [edge, mid, deep, gold, light] = game.level.palette;
    for (const deck of game.decks) {
      if (!game.available(deck)) continue;
      const { x, y } = deckPosition(deck, game.clock);
      const w = deck.w, rise = deck.rise ?? 0;
      if (x + w < game.camera - 12 || x > game.camera + this.width + 12
          || y + 90 < game.cameraY || y > game.cameraY + HEIGHT + 40) continue;
      const special = ["move", "orbit", "belt"].includes(deck.kind);
      const crumbling = deck.crumble !== null;
      if (deck.kind === "orbit") {
        this.line(deck.x + w / 2, deck.y, x + w / 2, y + 7, "#e9d6a694", 3);
        this.oval(deck.x + w / 2, deck.y, 5, 5, gold);
      }
      const sx = crumbling && !reduced ? Math.sin(game.clock * 86) * 2 : 0;
      this.poly([[x + sx, y], [x + w + sx, y + rise], [x + w - 10, y + rise + 18],
        [x + 12, y + 20]], deep);
      this.poly([[x + sx, y], [x + w + sx, y + rise], [x + w - 7, y + rise + 9],
        [x + 5, y + 10]], special ? gold : edge);
      this.line(x + 3, y + 1, x + w - 4, y + rise + 1, light);
      for (let d = 15; d < w - 7; d += 24) {
        const lip = y + rise * d / w;
        this.oval(x + d, lip + 13, 3, 3, special ? light : mid);
        if (deck.kind === "belt") {
          const drift = reduced ? 0 : game.clock * deck.speed % 24;
          const tip = x + 7 + ((d + drift + w * 2) % (w - 14));
          this.line(tip, y + 6, tip + Math.sign(deck.speed) * 5, y + 3, deep);
        }
      }
    }
  }

  mascot(x, y, character, color, facing, pose = {}) {
    const c = this.ctx;
    const stretch = pose.launch ? pose.launch * .62 : 0;
    const squash = pose.land ? pose.land * 1.02 : 0;
    c.save();
    c.translate(x, y);
    c.scale(.86 * facing * (1 - stretch + squash), .86 * (1 + stretch - squash));
    const animation = quadrupedAnimations[character.animation];
    const sheet = animation && asset(animation.sheet);
    if (sheet?.naturalWidth) {
      const [sx, sy, w, h, anchorX, anchorY] = quadrupedFrame(animation, pose);
      const scale = .46;
      c.drawImage(sheet, sx, sy, w, h, (sx - anchorX) * scale, (sy - anchorY) * scale, w * scale, h * scale);
      if (color !== styles[0].color && color !== "#ddfcff") this.star(17, -26, 4, color);
    } else if (character.asset && asset(character.asset).naturalWidth) {
      if (animation) c.scale(-1, 1);
      c.drawImage(asset(character.asset), -37, -68, 72, 72);
      this.line(-11, -27, 9, -27, color, 5);
      this.star(3, -26, 7, color);
    } else {
      const step = pose.step ?? 0;
      this.oval(-12 - step, -5, 10, 6, "#284055");
      this.oval(12 + step, -5, 10, 6, "#284055");
      this.poly([[-10, -34], [-26, -38], [-32, -18], [-13, -20]], "#37aeb3");
      this.oval(0, -25, 23, 20, "#d5874b");
      this.oval(1, -29, 21, 21, color);
      this.oval(-10, -48, 7, 11, "#f3a75a");
      this.oval(9, -49, 7, 11, "#ffc885");
      this.oval(5, -31, 17, 15, "#ffedc7");
      this.oval(-2, -34, 2.7, pose.blink ? .8 : 4, "#332a31");
      this.oval(12, -34, 2.7, pose.blink ? .8 : 4, "#332a31");
      this.oval(6, -25, 3, pose.step ? 2.3 : 3.5, "#844b48");
      this.oval(-7, -26, 3, 1.8, "#ff9b8d");
      this.oval(16, -26, 3, 1.8, "#ff9b8d");
      this.star(1, -17, 6, "#fff8c4");
    }
    c.restore();
  }

  heart(x, y) {
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    c.beginPath();
    c.moveTo(0, -4);
    c.bezierCurveTo(-9, -18, -22, -4, -13, 4);
    c.lineTo(0, 15);
    c.lineTo(13, 4);
    c.bezierCurveTo(22, -4, 9, -18, 0, -4);
    c.closePath();
    c.fillStyle = "#ff779c";
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "#ffdbc8";
    c.stroke();
    this.oval(-6, -5, 3, 2, "#fff0e3");
    c.restore();
  }

  stageProps(game) {
    const c = this.ctx;
    const { level } = game;
    for (const id of level.checkpoints) {
      const deck = game.decks.find(item => item.id === id);
      const x = deck.x + deck.w * .78, y = deck.y;
      this.line(x, y, x, y - 42, "#4a5269", 4);
      this.poly([[x + 2, y - 45], [x + 28, y - 38], [x + 2, y - 29]], game.visitedCheckpoints.has(id) ? "#a6f3ce" : "#f6d992");
      this.star(x + 10, y - 37, 4, "#fff7d6");
    }
    for (const x of level.springs) {
      this.oval(x, FLOOR, 26, 6, "#2a43638a");
      this.box(x - 18, FLOOR - 10, 36, 9, 4, "#34787b");
      this.oval(x, FLOOR - 12, 23, 6, "#9ce8c6");
      this.star(x, FLOOR - 13, 7, "#f9ffd9");
    }
    for (const cannon of level.cannons ?? []) {
      this.oval(cannon.x, cannon.y - 2, 35, 7, "#35577380");
      c.save();
      c.translate(cannon.x, cannon.y - 24);
      c.rotate(-.6);
      this.box(-28, -17, 62, 35, 10, "#31506a");
      this.box(12, -21, 17, 43, 5, "#f7c991");
      this.oval(31, 0, 6, 16, "#304362");
      c.restore();
      this.star(cannon.x, cannon.y - 32, 10, "#ffe3a7");
    }
    for (const warp of level.warps ?? []) {
      this.oval(warp.x, warp.y - 42, 23, 44, "#cdb1ff");
      this.oval(warp.x, warp.y - 42, 16, 36, "#6355a2");
      this.star(warp.x, warp.y - 42, 16, "#fff4cb");
    }
    for (const { x, y } of level.switches ?? []) {
      this.box(x - 18, y - 7, 36, 7, 3, "#324664");
      this.oval(x, y - 8, 16, 5, game.switchOn ? "#91e6a5" : "#ff9f8e");
    }
    this.bossScene(game);
    const show = (x, y) => x >= game.camera - 55 && x <= game.camera + this.width + 55
      && y >= game.cameraY - 55 && y <= game.cameraY + HEIGHT + 55;
    for (const coin of game.collectibles) {
      if (coin.taken || !coin.revealed || !show(coin.x, coin.y)) continue;
      const rx = reduced ? 8 : 6 + 3 * Math.abs(Math.cos(game.clock * 5 + coin.x * .03));
      this.oval(coin.x, coin.y, rx + 2.4, 12, "#916347");
      this.oval(coin.x, coin.y - 1, rx, 9.5, coin.hidden ? "#9cebd8" : "#ffcf65");
      this.star(coin.x, coin.y - 1, Math.min(rx - 1, 6), coin.hidden ? "#effffe" : "#fff5bd");
    }
    for (const item of game.hearts) {
      if (item.taken || !show(item.x, item.y)) continue;
      const bob = reduced ? 0 : Math.sin(game.clock * 3.7 + item.x) * 3;
      this.oval(item.x, item.y + bob, 20, 17, "#ffe3ee48");
      this.heart(item.x, item.y + bob);
    }
    const [x, y] = level.relic;
    if (!game.relic && show(x, y) && level.hiddenRelic && !game.switchOn) {
      this.box(x - 17, y - 15, 34, 42, 12, "#544372a9");
      this.star(x, y + 4, 13, "#c1a8e4");
    } else if (!game.relic && show(x, y)) {
      this.oval(x, y, 19, 17, "#d9ffe681");
      this.star(x, y + (reduced ? 0 : Math.sin(game.clock * 3) * 4), 13, "#a7ffe7");
    }
    for (const enemy of game.enemies) {
      if (!enemy.alive || !show(enemy.x, enemy.y)) continue;
      const { x, y } = enemy;
      this.oval(x, y, 24, 6, "#2542547a");
      this.oval(x, y - 20, 26, 19, enemy.chases ? "#8b78be" : "#db7958");
      this.oval(x, y - 23, 20, 16, enemy.chases ? "#b99dec" : "#ffaf76");
      this.oval(x - 8, y - 25, 3, 5, "#443550");
      this.oval(x + 7, y - 25, 3, 5, "#443550");
      this.star(x, y - 12, 5, "#fff0ca");
    }
  }

  bossScene(game) {
    const c = this.ctx;
    const arena = game.level.arena;
    const boss = game.boss;
    const { y, bossX, exitX, color } = arena;
    if (y < game.cameraY - 100 || y > game.cameraY + HEIGHT + 145) return;
    this.box(exitX - 18, y - 74, 36, 75, 15, "#35496d");
    this.box(exitX - 13, y - 67, 26, 66, 12, boss.hp ? "#68758e" : "#aff8d5");
    this.label("GOAL", exitX, y - 24, boss.hp ? "#e5e1eb" : "#224957", 9);
    if (!boss.hp) return;
    this.oval(bossX, y + 1, 48, 7, "#1d244463");
    this.oval(bossX, y - 53, 59, 60, "#ffffff27");
    const sprite = asset(arena.asset);
    if (sprite.naturalWidth) c.drawImage(sprite, bossX - 58, y - 120, 116, 122);
    for (const attack of boss.volley) {
      if (game.clock < attack.at - .55) continue;
      if (game.clock < attack.at) {
        this.box(attack.x - 19, y - 7, 38, 7, 3, "#ff9b67");
        this.label("!", attack.x, y - 20, "#ffddad", 18);
      } else {
        this.box(attack.x - 17, y - 107, 34, 109, 14, "#fa785bc4");
        this.box(attack.x - 7, y - 112, 14, 113, 6, "#fff4a6");
        this.star(attack.x, y - 101, 13, "#fff8d9");
      }
    }
    const arrow = boss.arrow;
    if (arrow) {
      const part = arrow.age / .42;
      const x = arrow.x + (bossX - arrow.x) * part;
      const tipY = arrow.y + (y - 61 - arrow.y) * part - Math.sin(part * Math.PI) * 24;
      const direction = bossX < arrow.x ? -1 : 1;
      this.line(x - direction * 48, tipY + 3, x, tipY, "#85f0ec9e", 9);
      this.line(x - direction * 25, tipY, x, tipY, "#fff5be", 4);
      this.poly([[x + direction * 9, tipY], [x - direction * 6, tipY - 7],
        [x - direction * 6, tipY + 7]], color);
      this.star(x - direction * 19, tipY, 6, "#f2ffff");
    }
  }

  draw(game, frame, menuCharacter) {
    const c = this.ctx;
    game.view = this.width;
    if (game.mode === "menu") {
      game.camera = Math.min(0, (game.level.length - this.width) / 2);
      game.cameraY = 0;
    }
    const { camera, player: p } = game;
    this.background(game);
    c.save();
    c.translate(-camera, game.mode === "menu" ? 0 : -game.cameraY);
    this.ground(game);
    this.decks(game);
    this.stageProps(game);
    const ghost = game.ghost();
    if (ghost && game.mode === "play") {
      c.globalAlpha = .24;
      this.mascot(ghost.x, ghost.y, characters[game.settings.character], "#ddfcff", ghost.facing);
      c.globalAlpha = 1;
    }
    const style = styles[game.settings.style];
    const inMenu = game.mode === "menu";
    const displayX = inMenu ? Math.max(32, camera + this.width * .21) : p.x;
    if (inMenu || p.grounded) this.oval(displayX, (inMenu ? FLOOR : p.y) + 3, 15, 4, "#314b5962");
    if (!reduced) {
      for (const echo of game.trail) {
        c.globalAlpha = echo.life * 2.3;
        this.oval(echo.x - echo.facing * 14, echo.y - 21, 22, 14, style.color);
        this.line(echo.x - echo.facing * 30, echo.y - 22, echo.x - echo.facing * 48, echo.y - 22, "#ffeab0", 2);
      }
      c.globalAlpha = 1;
    }
    const grounded = p.grounded && !p.flight;
    const moving = game.mode === "play" && grounded && Math.abs(p.vx) > 12;
    const pose = {
      launch: reduced ? 0 : p.launch, land: reduced ? 0 : p.land,
      step: moving && !reduced ? Math.sin(game.clock * 21) * 5 : 0,
      running: moving && !reduced, gait: p.gait, grounded, vy: p.vy,
      blink: !reduced && frame % 2900 < 115
    };
    const blink = { blink: pose.blink };
    this.mascot(displayX, inMenu ? FLOOR : p.y, characters[inMenu ? menuCharacter : game.settings.character],
      style.color, inMenu ? 1 : p.facing, inMenu ? blink : pose);
    if (!reduced) for (const sparkle of game.particles) {
      c.globalAlpha = Math.min(1, sparkle.life * 4);
      this.star(sparkle.x, sparkle.y, sparkle.size, sparkle.color);
    }
    c.restore();
  }
}
