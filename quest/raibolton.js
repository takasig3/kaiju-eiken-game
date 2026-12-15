// Source rectangles and ground anchors in the 768 × 512 transparent sprite sheet.
const stand = [15, 44, 163, 169, 97, 208];
const gallop = [
  [200, 48, 188, 145, 285, 192],
  [395, 50, 178, 161, 478, 205],
  [582, 50, 182, 150, 672, 199],
  [14, 292, 179, 163, 103, 449]
];
const leap = [198, 269, 175, 185, 281, 454];
const airborne = [389, 272, 184, 143, 478, 414];
const landing = [581, 319, 181, 136, 675, 450];

export const raiboltonSheet = "raibolton-quest.webp";

export function raiboltonFrame(pose) {
  if (pose.grounded === false) return (pose.launch ?? 0) > .09 && pose.vy < 0 ? leap : airborne;
  if ((pose.land ?? 0) > .07) return landing;
  if (pose.running) return gallop[Math.floor(pose.gait / 17) % gallop.length];
  return stand;
}
