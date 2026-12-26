import { useState } from "react";
import { THEMES, getTheme, applyTheme } from "../lib/theme";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getTheme());

  const pick = (id) => {
    setTheme(id);
    applyTheme(id);
  };

  return (
    <div className="flex items-center border border-edge bg-panel">
      {THEMES.map((t, i) => (
        <button
          key={t.id}
          onClick={() => pick(t.id)}
          className={`px-3 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
            i > 0 ? "border-l border-edge" : ""
          } ${
            theme === t.id
              ? "bg-accent text-black"
              : "text-mute hover:text-white"
          }`}
          title={`${t.label} theme`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
