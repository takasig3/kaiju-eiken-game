export const FLOOR = 300;
export const HEIGHT = 360;
export const MAX_LIVES = 3;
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
const trail = (x, y, count, spacing = 29) => Array.from({ length: count }, (_, i) => [x + i * spacing, y]);

function shaft(config) {
  const arena = { x: 46, w: 361, y: config.arenaY, bossX: 291, startX: 130, exitX: 379, ...config.arena };
  const route = config.decks;
  const decks = [...route, deck("arena", arena.x, arena.y, arena.w), ...config.side];
  const coins = [...trail(57, FLOOR - 27, 4),
    ...route.flatMap(({ x, y, w }) => trail(x + (w - 58) / 2, y - 27, 3)),
    ...config.coins];
  return { ...config, length: 454, arena, decks, coins };
}

export const levels = [
  shaft({
    name: "ひだまり草原", subtitle: "木の足場を登ろう・be動詞とWho / What / Where", badge: "草原のしずく",
    scenery: "stage-bg-01.webp", arenaY: -955,
    arena: { name: "草原の守り手", asset: "monster-04.webp", hp: 2, attacks: 5, color: "#ffc574" },
    palette: ["#79bc74", "#4f895c", "#36594d", "#f0e097", "#b5ed99"],
    decks: [
      deck("branch1", 84, 222, 124), deck("branch2", 164, 137, 126),
      deck("rest1", 225, 51, 135), deck("branch3", 169, -33, 132),
      deck("branch4", 88, -118, 130), deck("rest2", 62, -203, 138),
      deck("branch5", 128, -290, 134), deck("branch6", 210, -377, 135),
      deck("rest3", 265, -463, 134), deck("branch7", 208, -550, 132),
      deck("branch8", 127, -637, 133), deck("rest4", 70, -724, 145),
      deck("branch9", 140, -809, 136), deck("branch10", 206, -887, 130)
    ],
    side: [deck("bough", 320, -140, 91), deck("lookout", 31, -487, 108), deck("treetop", 330, -724, 96)],
    checkpoints: ["rest1", "rest2", "rest3", "rest4"], springs: [325],
    hearts: [[238, 23], [172, -318], [171, -665], [83, -983]],
    enemies: [[291, 24, false, 51], [332, 27, false, -463], [113, 22, false, -724]],
    relic: [365, -753], hiddenCoins: [...trail(340, -169, 3), ...trail(54, -516, 3), ...trail(346, -753, 3)],
    coins: [[324, 215], [324, 168], [319, 122], [124, -460], [296, -674], [322, -702]]
  }),
  shaft({
    name: "からくり庭園", subtitle: "動く足場を渡ろう・be動詞とWhen / Why / How", badge: "庭園の歯車",
    scenery: "stage-bg-02.webp", arenaY: -1065,
    arena: { name: "庭園の守り手", asset: "monster-05.webp", hp: 3, attacks: 7, color: "#81e4d7" },
    palette: ["#69c4a0", "#3a8778", "#315066", "#f7bd82", "#aff1d6"],
    decks: [
      deck("lift1", 103, 220, 122, "move", { dx: 27, dy: 12, rate: 1.6 }),
      deck("gear1", 186, 139, 131), deck("rest1", 250, 52, 135),
      deck("gear2", 203, -33, 124, "belt", { speed: -48 }), deck("gear3", 130, -119, 128),
      deck("rest2", 65, -205, 141), deck("lift2", 126, -289, 125, "orbit", { dx: 28, dy: 12, rate: 1.3 }),
      deck("gear4", 207, -374, 125, "crumble"), deck("rest3", 259, -460, 139),
      deck("gear5", 207, -547, 135), deck("gear6", 131, -634, 127, "move", { dx: 23, dy: 12, rate: 1.7 }),
      deck("rest4", 61, -719, 140), deck("gear7", 128, -806, 130, "belt", { speed: 49 }),
      deck("gear8", 192, -893, 135), deck("gear9", 240, -980, 130)
    ],
    side: [deck("gantry", 310, -222, 103), deck("crates", 38, -452, 110), deck("gearnest", 336, -726, 93)],
    checkpoints: ["rest1", "rest2", "rest3", "rest4"], springs: [292],
    hearts: [[273, 24], [278, -488], [82, -747], [83, -1093]],
    cannons: [{ x: 106, y: -205, toX: 291, target: "rest3" }],
    enemies: [[319, 24, false, 52], [317, 25, false, -460], [302, 23, false, -893]],
    relic: [375, -755], hiddenCoins: [...trail(329, -251, 3), ...trail(60, -481, 3), ...trail(348, -755, 3)],
    coins: [[293, 208], [292, 161], [288, 118], [169, -322], [195, -382], [222, -440]]
  }),
  shaft({
    name: "星降る遺跡", subtitle: "雲を越えて登ろう・be動詞と5W1Hのミックス", badge: "遺跡の星",
    scenery: "stage-bg-07.webp", arenaY: -1210, rewardCharacter: 3,
    arena: { name: "遺跡の守り手", asset: "monster-06.webp", hp: 4, attacks: 9, color: "#edb2ff" },
    palette: ["#a6a9ec", "#635fa5", "#3b3c69", "#f4c598", "#dfd8ff"],
    decks: [
      deck("star1", 86, 219, 125), deck("moon1", 160, 134, 124, "orbit", { dx: 26, dy: 12, rate: 1.5 }),
      deck("rest1", 225, 49, 136), deck("star2", 247, -38, 122, "crumble"),
      deck("star3", 183, -124, 128), deck("rest2", 98, -211, 137),
      deck("moon2", 58, -297, 126, "move", { dx: 24, dy: 12, rate: 1.4 }),
      deck("star4", 123, -385, 129), deck("rest3", 209, -470, 135),
      deck("star5", 281, -557, 119), deck("star6", 224, -644, 136, "belt", { speed: -48 }),
      deck("rest4", 146, -729, 137), deck("star7", 73, -816, 132),
      deck("moon3", 134, -901, 127, "orbit", { dx: 26, dy: 12, rate: 1.5 }),
      deck("rest5", 205, -987, 138), deck("star8", 272, -1073, 126), deck("star9", 193, -1145, 131)
    ],
    side: [deck("nook", 333, -238, 93), deck("sealed", 39, -536, 112, "secret"), deck("crown", 327, -907, 95)],
    checkpoints: ["rest1", "rest2", "rest3", "rest4", "rest5"], springs: [319],
    hearts: [[248, 21], [333, -585], [92, -844], [83, -1238]],
    warps: [{ x: 116, y: -211, toX: 190, target: "star4" }],
    switches: [{ x: 224, y: -470 }],
    enemies: [[302, 25, false, 49], [329, 20, true, -557], [190, 23, false, -729], [326, 25, true, -1073]],
    relic: [87, -565], hiddenRelic: true,
    hiddenCoins: [...trail(348, -267, 3), ...trail(349, -936, 3), ...trail(57, -565, 3).map(([x, y]) => [x, y, true])],
    coins: [[320, 206], [320, 159], [315, 113], [115, -485], [98, -517], [302, -868]]
  })
];
