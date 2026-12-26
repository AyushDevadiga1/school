export const THEMES = [
  { id: "mono", label: "Mono" },
  { id: "arcane", label: "Arcane" },
  { id: "gilt", label: "Gilt" },
];

const KEY = "school_theme";

export function getTheme() {
  return localStorage.getItem(KEY) || "mono";
}

export function applyTheme(id) {
  document.documentElement.dataset.theme = id;
  localStorage.setItem(KEY, id);
}
