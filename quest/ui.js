import { Game } from "./game.js";
import { MAX_LIVES, characters, difficulty, levels, startingCharacter, styles } from "./levels.js";
import { loadProgress, formatTime, recordKey } from "./progress.js";
import { Renderer } from "./render.js";
import { Sound } from "./sound.js";

const byId = id => document.getElementById(id);
const progress = loadProgress();
const sound = new Sound();
const game = new Game(progress, sound);
const canvas = byId("field");
const renderer = new Renderer(canvas);
const controls = [...document.querySelectorAll("[data-input]")];
const directionPad = byId("directions");
const answers = [...document.querySelectorAll("[data-answer]")];
const lifeIcons = Array.from({ length: MAX_LIVES }, () => document.createElement("span"));
byId("lives").replaceChildren(...lifeIcons);
const keyMap = new Map([
  ["ArrowLeft", "left"], ["KeyA", "left"], ["ArrowRight", "right"], ["KeyD", "right"],
  ["Space", "jump"], ["ArrowUp", "jump"], ["KeyW", "jump"],
  ["ShiftLeft", "dash"], ["ShiftRight", "dash"], ["KeyX", "dash"]
]);
const keys = new Set();
const pointers = new Map();
const taps = new Map();
let dashUntil = 0;
let jumpPressed = false;
let lastFrame = 0;
let hudStamp = "";
let shownMode = "";
let displayedQuiz = null;
let displayedStudyTime = "";
let displayedMessage = null;
let menuCharacter = startingCharacter;

function fill(id, items, selected) {
  const select = byId(id);
  select.replaceChildren(...items.map(([value, label, locked]) => {
    const option = new Option(label, value, false, value === selected);
    option.disabled = Boolean(locked);
    return option;
  }));
}

function settings() {
  return { level: Number(byId("level").value), speed: byId("speed").value,
    character: Number(byId("character").value), style: Number(byId("style").value), ghost: byId("ghost").checked };
}

function menuOptions(selected = game.settings) {
  fill("level", levels.map((level, i) => [i, level.name + (i > progress.cleared ? " 🔒" : ""), i > progress.cleared]), selected.level);
  fill("character", characters.map((character, i) => {
    const locked = character.unlockAt > progress.cleared;
    return [i, character.name + (locked ? " 🔒" : ""), locked];
  }).sort((a, b) => Number(a[2]) - Number(b[2])), selected.character);
  menuCharacter = selected.character;
  fill("speed", Object.entries(difficulty).map(([id, mode]) => [id, mode.label]), selected.speed);
  fill("style", styles.map((style, i) => [i, style.name + (progress.learning < style.unlock ? " 🔒" : ""), progress.learning < style.unlock]), selected.style);
  byId("ghost").checked = selected.ghost;
  updateMenuDetail();
}

function updateMenuDetail() {
  const selected = settings();
  const record = progress.records[recordKey(selected.level, selected.speed)];
  const best = record?.scores[0];
  byId("menu-detail").textContent = best
    ? "自己ベスト " + best.coins + "枚 / " + formatTime(best.time) + "　最速 " + formatTime(record.time)
    : levels[selected.level].subtitle;
}

const route = levels.map((level, i) => {
  const item = document.createElement("li");
  const portrait = document.createElement("img");
  portrait.alt = "";
  portrait.src = new URL("../assets/" + level.arena.asset, import.meta.url).href;
  item.append(portrait, level.name);
  if (!i) item.setAttribute("aria-current", "step");
  return item;
});
byId("route").replaceChildren(...route);

function clearInput() {
  keys.clear();
  pointers.clear();
  taps.clear();
  dashUntil = 0;
  jumpPressed = false;
  game.queuedJump = false;
  for (const control of controls) control.classList.remove("held");
}

function showResult() {
  const { stars, best, fastest, scores, unlocked } = game.lastResult;
  byId("stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  byId("stars").setAttribute("aria-label", "星 " + stars + " / 3");
  byId("result-text").textContent =
    (best ? "自己ベスト！ " : fastest ? "最速記録！ " : "") +
    "コイン " + game.coins + "/" + game.collectibles.length + "枚（隠し " + game.hiddenCoins + "枚）　" + formatTime(game.time) +
    (game.learning.seen ? "　英語 " + game.learning.correct + "/" + game.learning.seen : "") +
    (unlocked ? "　" + unlocked + "が使用可能" : "");
  byId("rank").textContent = "この端末の順位　" + scores.slice(0, 3).map(({ coins, time }, i) =>
    (i + 1) + "位 " + coins + "枚 / " + formatTime(time)).join(" · ");
  byId("next").hidden = game.settings.level >= levels.length - 1;
}

function showMode() {
  if (shownMode === game.mode) return;
  shownMode = game.mode;
  clearInput();
  byId("overlay").hidden = game.mode === "play";
  byId("menu").hidden = game.mode !== "menu";
  byId("paused").hidden = game.mode !== "pause";
  byId("result").hidden = game.mode !== "result";
  byId("gameover").hidden = game.mode !== "gameover";
  byId("study").hidden = true;
  byId("toast").hidden = true;
  displayedQuiz = null;
  displayedStudyTime = "";
  byId("boss-status").hidden = true;
  displayedMessage = null;
  byId("pause").disabled = game.mode !== "play";
  for (const control of controls) control.disabled = game.mode !== "play";
  if (game.mode === "result") showResult();
  const focus = {
    play: canvas, pause: byId("pause-title"), menu: byId("menu-title"),
    result: byId("result-title"), gameover: byId("gameover-title")
  };
  focus[game.mode].focus({ preventScroll: true });
}

function start(selected) {
  game.start(selected);
  showMode();
}

function menu() {
  menuOptions();
  game.mode = "menu";
  showMode();
}

function pause() {
  if (game.mode !== "play") return;
  game.mode = "pause";
  showMode();
}

function resume() {
  game.mode = "play";
  showMode();
}

byId("start").onclick = () => start(settings());
byId("pause").onclick = pause;
byId("resume").onclick = resume;
byId("leave").onclick = menu;
byId("result-menu").onclick = menu;
byId("gameover-menu").onclick = menu;
byId("retry").onclick = () => start(game.settings);
byId("again").onclick = () => start(game.settings);
byId("next").onclick = () => start({ ...game.settings, level: game.settings.level + 1 });
byId("level").onchange = updateMenuDetail;
byId("speed").onchange = updateMenuDetail;
byId("character").onchange = () => { menuCharacter = Number(byId("character").value); };
byId("sound").onclick = async event => {
  const button = event.currentTarget;
  button.setAttribute("aria-pressed", String(await sound.toggle()));
};

for (const [index, button] of answers.entries()) {
  button.onclick = () => game.answer(index);
}

document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.code === "Escape") {
    if (game.mode === "play") pause();
    else if (game.mode === "pause") resume();
    return;
  }
  const number = /^(?:Digit|Numpad)([1-3])$/.exec(event.code);
  if (game.mode === "play" && game.quiz && number) {
    event.preventDefault();
    if (!event.repeat) game.answer(Number(number[1]) - 1);
    return;
  }
  const action = keyMap.get(event.code);
  if (!action || game.mode !== "play" || (event.code === "Space" && event.target.closest("button"))) return;
  event.preventDefault();
  keys.add(event.code);
  if (action === "jump" && !event.repeat) jumpPressed = true;
});
document.addEventListener("keyup", event => keys.delete(event.code));
window.addEventListener("blur", () => keys.clear());
document.addEventListener("visibilitychange", () => {
  lastFrame = 0;
  if (document.hidden) clearInput();
});

function paintHeldButtons() {
  const pressed = new Set([...pointers.values()].map(pointer => pointer.action));
  for (const control of controls) control.classList.toggle("held", pressed.has(control.dataset.input));
}

for (const button of controls) {
  const action = button.dataset.input;
  button.addEventListener("pointerdown", event => {
    if (game.mode !== "play" || event.button !== 0) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { action, time: event.timeStamp });
    paintHeldButtons();
    if (action === "jump") jumpPressed = true;
  });
  if (action === "left" || action === "right") {
    button.addEventListener("pointermove", event => {
      const input = pointers.get(event.pointerId);
      if (!input || event.pointerType !== "touch") return;
      const bounds = directionPad.getBoundingClientRect();
      const { clientX: x, clientY: y } = event;
      const onPad = x >= bounds.left - 13 && x <= bounds.right + 13 && y >= bounds.top - 16 && y <= bounds.bottom + 16;
      const direction = onPad ? (x < (bounds.left + bounds.right) / 2 ? "left" : "right") : null;
      if (input.action === direction) return;
      input.action = direction;
      paintHeldButtons();
    });
  }
  const release = event => {
    const input = pointers.get(event.pointerId);
    pointers.delete(event.pointerId);
    if (input && action === "dash" && event.type === "pointerup" && event.pointerType === "touch" && event.timeStamp - input.time < 190) {
      dashUntil = performance.now() + 680;
    }
    paintHeldButtons();
  };
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) button.addEventListener(event, release);
  button.addEventListener("click", event => {
    if (game.mode !== "play" || event.detail !== 0) return;
    if (action === "jump") jumpPressed = true;
    else if (action === "dash") dashUntil = performance.now() + 600;
    else taps.set(action, performance.now() + 130);
  });
}
const held = action => [...keys].some(key => keyMap.get(key) === action)
  || [...pointers.values()].some(pointer => pointer.action === action) || (taps.get(action) ?? 0) > performance.now();

function updatePresentation() {
  showMode();
  const stamp = game.settings.level + ":" + game.coins + ":" + Math.floor(game.time * 10) + ":" + game.combo + ":" + game.lives;
  if (hudStamp !== stamp) {
    hudStamp = stamp;
    byId("stage-number").textContent = "ステージ " + (game.settings.level + 1) + " / 3";
    byId("stage-name").textContent = game.level.name;
    byId("time").textContent = formatTime(game.time);
    byId("coins").textContent = game.coins;
    byId("combo").textContent = Math.max(1, game.combo) + "×";
    byId("lives").setAttribute("aria-label", "ライフ " + game.lives + " / " + MAX_LIVES);
    lifeIcons.forEach((icon, i) => {
      icon.textContent = i < game.lives ? "♥" : "♡";
      icon.classList.toggle("lost", i >= game.lives);
    });
    route.forEach((item, i) => {
      if (i === game.settings.level) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
  }
  const arena = game.level.arena;
  const boss = game.boss;
  const showBoss = game.mode === "play" && boss.active && boss.hp > 0;
  byId("boss-status").hidden = !showBoss;
  if (showBoss) {
    const health = byId("boss-health");
    if (health.value !== boss.hp || health.max !== arena.hp) {
      health.max = arena.hp;
      health.value = boss.hp;
      byId("boss-name").textContent = arena.name + "　" + boss.hp + "/" + arena.hp;
    }
  }
  const quiz = game.mode === "play" ? game.quiz : null;
  if (quiz !== displayedQuiz) {
    if (quiz) {
      clearInput();
      byId("study-prompt").textContent = quiz.question.prompt;
      answers.forEach((button, i) => { button.textContent = (i + 1) + ". " + quiz.question.options[i]; });
    } else if (displayedQuiz) {
      canvas.focus({ preventScroll: true });
    }
    displayedQuiz = quiz;
    byId("study").hidden = !quiz;
  }
  if (quiz) {
    const time = quiz.freeze > 0
      ? "時間停止　あと" + Math.ceil(quiz.freeze) + "秒"
      : "正しい選択肢をタップ";
    if (time !== displayedStudyTime) {
      byId("study-time").textContent = time;
      displayedStudyTime = time;
    }
    answers.forEach((button, index) => {
      button.disabled = quiz.choice !== null;
      button.classList.toggle("chosen", quiz.choice === index);
    });
  }
  const message = game.mode === "play" && game.message?.until > game.clock ? game.message : null;
  if (message !== displayedMessage) {
    displayedMessage = message;
    byId("toast").hidden = !message;
    if (message) {
      byId("toast").textContent = message.text;
      byId("toast").style.color = message.color;
    }
  }
}

function frame(ms) {
  if (document.hidden) {
    lastFrame = 0;
    requestAnimationFrame(frame);
    return;
  }
  const seconds = lastFrame ? (ms - lastFrame) / 1000 : 0;
  lastFrame = ms;
  game.tick({ left: held("left"), right: held("right"), jump: held("jump"),
    dash: held("dash") || ms < dashUntil, jumpPressed }, seconds);
  jumpPressed = false;
  renderer.draw(game, ms, menuCharacter);
  updatePresentation();
  requestAnimationFrame(frame);
}

menuOptions();
showMode();
requestAnimationFrame(frame);
