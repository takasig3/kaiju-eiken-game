// Frames are [sourceX, sourceY, width, height, anchorX, anchorY] in a 768 × 512 sheet.
function gridFrames(anchors) {
  return anchors.map(([anchorX, anchorY], index) => {
    const x = index % 4 * 192;
    const y = Math.floor(index / 4) * 256;
    return [x, y, 192, 256, x + anchorX, y + anchorY];
  });
}

export const quadrupedAnimations = {
  raibolton: {
    sheet: "raibolton-quest.webp",
    frames: [
      [15, 44, 163, 169, 97, 208],
      [200, 48, 188, 145, 285, 192],
      [395, 50, 178, 161, 478, 205],
      [582, 50, 182, 150, 672, 199],
      [14, 292, 179, 163, 103, 449],
      [198, 269, 175, 185, 281, 454],
      [389, 272, 184, 143, 478, 414],
      [581, 319, 181, 136, 675, 450]
    ]
  },
  flarekitten: {
    sheet: "flarekitten-quest.webp",
    frames: gridFrames([[96, 208], [95, 192], [95, 206], [95, 208], [96, 207], [96, 201], [95, 168], [96, 210]])
  },
  aquafin: {
    sheet: "aquafin-quest.webp",
    frames: gridFrames([[98, 205], [96, 194], [95, 205], [95, 207], [96, 202], [96, 199], [94, 163], [96, 204]])
  }
};

export function quadrupedFrame(animation, pose) {
  const { frames } = animation;
  if (pose.grounded === false) return frames[(pose.launch ?? 0) > .09 && pose.vy < 0 ? 5 : 6];
  if ((pose.land ?? 0) > .07) return frames[7];
  if (pose.running) return frames[1 + Math.floor(pose.gait / 17) % 4];
  return frames[0];
}
