const key = "word-arrow-toy-quest-v1";

export function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === "object") {
      return {
        cleared: Math.max(0, Math.min(3, Number(saved.cleared) || 0)),
        learning: Math.max(0, Number(saved.learning) || 0),
        records: saved.records && typeof saved.records === "object" ? saved.records : {},
        review: saved.review && typeof saved.review === "object" ? saved.review : {}
      };
    }
  } catch {
    // A game session is playable when storage is unavailable.
  }
  return { cleared: 0, learning: 0, records: {}, review: {} };
}

export function saveProgress(progress) {
  try { localStorage.setItem(key, JSON.stringify(progress)); } catch { /* Session progress stays available. */ }
}

export const recordKey = (level, action) => "tower-run:" + level + ":" + action;
export const compareRuns = (a, b) => b.coins - a.coins || a.time - b.time;
export const formatTime = seconds => {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0") + "." + Math.floor(seconds * 10 % 10);
};
