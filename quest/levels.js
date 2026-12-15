export const FLOOR = 300;
export const HEIGHT = 360;
export const startingCharacter = 1;

export const characters = [
  { name: "リノ", tint: "#f6b75f", unlockAt: 0 },
  { name: "ライボルトン", asset: "monster-01.webp", tint: "#ffcb61", unlockAt: 0, animation: "raibolton" },
  { name: "フレアキトン", asset: "monster-03.webp", tint: "#ff976d", unlockAt: 0, animation: "flarekitten" },
  { name: "深淵の魔導王", asset: "monster-09.webp", tint: "#c098ff", unlockAt: 3 },
  { name: "アクアフィン", asset: "monster-02.webp", tint: "#78ccff", unlockAt: 0, animation: "aquafin" }
];

export const styles = [
  { name: "はちみつ", color: "#ffd477", unlock: 0 },
  { name: "ソーダ", color: "#84e8ec", unlock: 3 },
  { name: "ベリー", color: "#ff95bc", unlock: 8 }
];

export const difficulty = {
  relaxed: { label: "のんびり", speed: .86, patrol: .72, grace: .14, checkpoints: true },
  normal: { label: "ふつう", speed: 1, patrol: 1, grace: .105, checkpoints: true },
  challenge: { label: "チャレンジ", speed: 1.08, patrol: 1.25, grace: .09, checkpoints: false }
};

const deck = (id, x, y, w, kind = "solid", options = {}) => ({ id, x, y, w, kind, ...options });
const trail = (x, y, count, spacing = 34) => Array.from({ length: count }, (_, i) => [x + i * spacing, y]);
const arch = (x, y, count, spacing = 32) => Array.from({ length: count }, (_, i) => (
  [x + i * spacing, y - Math.sin(Math.PI * i / (count - 1)) * 49]
));

export const levels = [
  {
    name: "ひだまり草原", subtitle: "be動詞・Who / What / Where", badge: "草原のしずく",
    scenery: "stage-bg-01.webp", length: 5950, portrait: 1,
    palette: ["#79bc74", "#4f895c", "#36594d", "#f0e097", "#b5ed99"],
    gaps: [[531, 620], [1523, 1625], [2335, 2455], [3198, 3302], [4244, 4372], [4960, 5060]],
    decks: [
      deck("steps", 255, 243, 110), deck("high", 403, 174, 96), deck("ledge", 727, 236, 130),
      deck("garden", 1050, 247, 127), deck("petals", 1177, 181, 150), deck("hill", 1920, 240, 136),
      deck("springHigh", 2740, 165, 180), deck("lookout", 2910, 114, 150),
      deck("cloudBough", 3025, 53, 144), deck("cloudTop", 3154, -11, 109),
      deck("river", 3225, 235, 57), deck("sleep", 3720, 216, 155), deck("finishHigh", 5140, 222, 154)
    ],
    springs: [974, 2730, 3890], checkpoints: [1810, 3500, 5270],
    enemies: [[823, 48], [1401, 55], [2160, 69], [3060, 60], [4050, 90], [4690, 80], [5180, 60]],
    study: [1270, 2180, 3520, 4725], relic: [2990, 87],
    hiddenCoins: [...trail(3053, 26, 4, 25), ...trail(3178, -38, 4, 20)],
    coins: [...trail(174, 272, 6), ...arch(440, 237, 7), ...trail(744, 206, 4), ...arch(974, 204, 8),
      ...arch(1450, 241, 8), ...trail(1740, 272, 7), ...arch(2265, 241, 9), ...trail(2754, 135, 5),
      ...trail(2924, 84, 4), ...arch(3102, 244, 9), ...trail(3510, 272, 6), ...arch(4100, 246, 12),
      ...trail(4590, 272, 6), ...arch(4870, 243, 9), ...trail(5160, 191, 4), ...trail(5417, 272, 5),
      ...arch(2347, 206, 4, 31), ...arch(4994, 208, 3, 23)]
  },
  {
    name: "からくり庭園", subtitle: "be動詞の疑問文・When / Why / How", badge: "庭園の歯車",
    scenery: "stage-bg-02.webp", length: 6190, portrait: 2,
    palette: ["#69c4a0", "#3a8778", "#315066", "#f7bd82", "#aff1d6"],
    gaps: [[540, 685], [1130, 1320], [1887, 2310], [2910, 3070], [3690, 3798], [4540, 4720], [5260, 5390]],
    decks: [
      deck("lift", 548, 237, 119, "move", { dx: 54, dy: 24, rate: 1.6 }),
      deck("belt01", 795, 251, 235, "belt", { speed: 79 }),
      deck("float01", 1166, 228, 95, "move", { dx: 65, dy: 34, rate: 1.5 }),
      deck("fragile", 1540, 222, 180, "crumble"),
      deck("landing", 2220, 220, 160), deck("belt02", 2472, 246, 258, "belt", { speed: 100 }),
      deck("orbit", 2915, 216, 106, "orbit", { dx: 75, dy: 34, rate: 1.5 }),
      deck("stairs", 3480, 220, 152), deck("slide", 3943, 213, 280, "slide", { rise: 72 }),
      deck("far", 4560, 227, 110, "crumble"), deck("smallLift", 5201, 224, 141, "move", { dx: 110, dy: 23, rate: 1.5 }),
      deck("hidden", 5020, 125, 140), deck("gearBalcony", 5131, 61, 126), deck("gearTop", 5245, -4, 111)
    ],
    springs: [1432, 3290, 4950], checkpoints: [1340, 2380, 3835, 5520],
    cannons: [{x: 1757, to: 2378}], enemies: [[419, 64], [992, 55], [2710, 80], [3360, 55], [4300, 90, true], [4893, 62], [5660, 50]],
    study: [1370, 2610, 3230, 5410, 5770], relic: [5090, 99],
    hiddenCoins: [...trail(5160, 34, 4, 24), ...trail(5270, -31, 4, 20)],
    coins: [...trail(176, 271, 6), ...arch(470, 247, 9), ...trail(824, 222, 7), ...arch(1053, 238, 12),
      ...trail(1510, 191, 8), [1810, 210], [1850, 159], [1890, 120], [1932, 84], [1974, 56], [2016, 37],
      [2058, 29], [2100, 33], [2142, 46], [2184, 70], [2226, 103], [2268, 144], [2310, 191], [2352, 240],
      ...trail(2488, 215, 7), ...arch(2820, 242, 11),
      ...trail(3218, 272, 8), ...trail(3498, 193, 5), ...arch(3613, 248, 9), ...trail(4010, 181, 7),
      ...arch(4460, 246, 12), ...trail(4850, 271, 8), ...trail(5035, 99, 4), ...arch(5180, 236, 11),
      ...trail(5500, 271, 8), ...arch(4559, 173, 4, 33)]
  },
  {
    name: "星降る遺跡", subtitle: "be動詞と5W1Hのミックス", badge: "遺跡の星",
    scenery: "stage-bg-07.webp", length: 6740, portrait: 3, rewardCharacter: 3,
    palette: ["#a6a9ec", "#635fa5", "#3b3c69", "#f4c598", "#dfd8ff"],
    gaps: [[484, 610], [1248, 1390], [1950, 2435], [3120, 3260], [3950, 4100], [5190, 5310], [5880, 6000]],
    decks: [
      deck("starLift", 485, 234, 90, "orbit", { dx: 55, dy: 26, rate: 2 }),
      deck("moon", 705, 223, 148), deck("edge", 1270, 223, 81, "crumble"),
      deck("portalHigh", 1680, 176, 190), deck("moonRail", 1740, 110, 104),
      deck("cloud", 2570, 199, 140, "move", { dx: 76, dy: 22, rate: 1.8 }),
      deck("stairs", 3000, 246, 118), deck("turn", 3100, 207, 120, "orbit", { dx: 78, dy: 28, rate: 1.35 }),
      deck("belt", 3647, 244, 230, "belt", { speed: -70 }), deck("soft", 3980, 228, 90, "crumble"),
      deck("alcove", 4370, 192, 148), deck("secret", 4520, 124, 145, "secret"),
      deck("starBalcony", 4638, 58, 136, "secret"), deck("starTop", 4757, -8, 120, "secret"),
      deck("slide", 4710, 229, 229, "slide", { rise: 51 }),
      deck("lastFloat", 5150, 229, 113, "move", { dx: 87, dy: 30, rate: 1.35 }),
      deck("spire", 5900, 234, 76, "crumble")
    ],
    springs: [1550, 2830, 4280], checkpoints: [1440, 2480, 3420, 4190, 5650, 6240],
    warps: [{x: 1860, to: 2460}], switches: [4360],
    enemies: [[342, 40], [952, 80], [1501, 55], [2695, 75, true], [3570, 61], [4260, 64], [4910, 75, true], [5470, 75], [6140, 50]],
    study: [815, 1550, 2740, 3750, 4700, 5660], relic: [4610, 97], hiddenRelic: true,
    hiddenCoins: [...trail(1760, 83, 3, 23),
      ...[...trail(4660, 31, 4, 24), ...trail(4781, -35, 4, 20)].map(([x, y]) => [x, y, true])],
    coins: [...trail(181, 271, 6), ...arch(404, 239, 10), ...trail(728, 192, 5), ...trail(1000, 271, 6),
      ...arch(1160, 242, 10), ...trail(1490, 271, 6), ...trail(1710, 147, 5), ...trail(2490, 271, 6),
      ...arch(2760, 229, 9), ...arch(3010, 239, 11), ...trail(3360, 271, 7), ...trail(3680, 213, 6),
      ...arch(3920, 233, 8), ...trail(4210, 271, 7), ...trail(4390, 161, 5), ...trail(4540, 95, 4),
      ...trail(4800, 186, 5), ...arch(5090, 240, 10), ...trail(5410, 271, 8), ...trail(5730, 271, 4),
      ...arch(5790, 237, 10), ...trail(6190, 271, 5), ...arch(5210, 179, 4, 28), ...arch(5900, 175, 4, 25)]
  }
];
