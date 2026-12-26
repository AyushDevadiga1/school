// Game rules — XP curve and level math shared across the app.
export const xpForLevel = (level) => level * 500;

// Applies XP to a user object, handling level-ups.
// Returns { xp, level, leveled } — xp is remainder after level-ups.
export function applyXp(user, amount) {
  let xp = (user.xp ?? 0) + amount;
  let level = user.level ?? 1;
  let leveled = false;
  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level);
    level += 1;
    leveled = true;
  }
  return { xp, level, leveled };
}
