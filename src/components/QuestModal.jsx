import { useState } from "react";
import { TRIAL } from "../data/trial";
import { updateUser } from "../lib/auth";
import { applyXp } from "../lib/game";

// Mock quest modal — playable MCQ trial with lock-in answer checking.
// Awards local XP + skill attunement on completion.
export default function QuestModal({ user, onClose, onComplete }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(null);
  const [locked, setLocked] = useState(false);
  const [answers, setAnswers] = useState([]); // bool per question
  const [earned, setEarned] = useState(null);

  const q = TRIAL.questions[step];
  const last = step === TRIAL.questions.length - 1;

  const lockIn = () => {
    if (picked === null || locked) return;
    setLocked(true);
    setAnswers((a) => [...a, picked === q.answer]);
  };

  const next = () => {
    if (last) {
      const score = answers.filter(Boolean).length;
      const skills = { ...(user.skills ?? {}) };
      for (const question of TRIAL.questions) {
        skills[question.skill] = (skills[question.skill] ?? 0) + 1;
      }
      const prog = applyXp(user, TRIAL.xp);
      updateUser(user.id, { xp: prog.xp, level: prog.level, skills });
      setEarned({
        xp: TRIAL.xp,
        score,
        total: TRIAL.questions.length,
        level: prog.level,
        leveled: prog.leveled,
        skills: [...new Set(TRIAL.questions.map((x) => x.skill))],
      });
      onComplete?.();
      return;
    }
    setStep((s) => s + 1);
    setPicked(null);
    setLocked(false);
  };

  const optionCls = (i) => {
    const isAnswer = i === q.answer;
    const isPicked = i === picked;
    if (!locked) {
      return isPicked
        ? "border-accent bg-abyss text-white"
        : "border-edge bg-abyss text-fog hover:border-edge-bright hover:text-white";
    }
    if (isAnswer) return "border-accent bg-abyss text-white";
    if (isPicked) return "border-edge bg-abyss text-mute line-through";
    return "border-edge bg-abyss text-mute";
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg border border-edge bg-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* header */}
        <div className="flex items-center justify-between border-b border-edge px-6 py-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-accent">
              Quest // {TRIAL.id}
            </p>
            <p className="text-sm font-bold text-white">{TRIAL.title}</p>
          </div>
          <button
            onClick={onClose}
            className="border border-edge px-2.5 py-1 text-xs text-mute transition-colors hover:border-white hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {earned ? (
            /* result */
            <div className="py-6 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-accent">
                Trial Complete
              </p>
              <p className="mt-3 text-4xl font-extrabold text-white">
                +{earned.xp} XP
              </p>
              <p className="accent-gradient-text mt-1 text-lg font-extrabold">
                Score {earned.score}/{earned.total}
              </p>
              {earned.leveled && (
                <p className="mt-2 animate-fade-up text-sm font-extrabold uppercase tracking-[0.3em] text-accent">
                  ⬆ Level Up — Level {earned.level}
                </p>
              )}
              <p className="mt-2 text-sm text-mute">
                Attuned:{" "}
                {earned.skills
                  .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
                  .join(" · ")}
              </p>
              <button
                onClick={onClose}
                className="accent-gradient pressable mt-6 px-8 py-2.5 text-xs font-bold uppercase tracking-widest text-black transition-opacity hover:opacity-85"
              >
                Return to File
              </button>
            </div>
          ) : (
            <>
              {/* progress */}
              <div className="mb-5 flex items-center gap-2">
                {TRIAL.questions.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 ${
                      i < step
                        ? answers[i]
                          ? "bg-accent"
                          : "bg-edge"
                        : i === step
                          ? "bg-fog"
                          : "bg-edge"
                    }`}
                  />
                ))}
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-mute">
                Question {step + 1} / {TRIAL.questions.length}
              </p>
              <h3 className="mt-2 text-lg font-bold leading-snug text-white">
                {q.q}
              </h3>

              <div className="mt-5 space-y-2">
                {q.options.map((opt, i) => (
                  <button
                    key={opt}
                    onClick={() => !locked && setPicked(i)}
                    disabled={locked}
                    className={`flex w-full items-center gap-3 border px-4 py-3 text-left text-sm transition-colors ${optionCls(i)}`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center border text-[10px] font-bold ${
                        locked && i === q.answer
                          ? "border-accent text-accent"
                          : "border-edge text-mute"
                      }`}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    {opt}
                    {locked && i === q.answer && (
                      <span className="ml-auto text-[9px] font-bold uppercase tracking-widest text-accent">
                        Correct
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {locked && (
                <p
                  className={`mt-3 text-xs font-bold uppercase tracking-widest ${
                    picked === q.answer ? "text-accent" : "text-mute"
                  }`}
                >
                  {picked === q.answer ? "✓ Well answered." : "✗ The Orb expected otherwise."}
                </p>
              )}

              <div className="mt-6 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest text-mute">
                  +{TRIAL.xp} XP on completion
                </span>
                {!locked ? (
                  <button
                    onClick={lockIn}
                    disabled={picked === null}
                    className={`pressable px-6 py-2.5 text-xs font-bold uppercase tracking-widest transition-opacity ${
                      picked === null
                        ? "cursor-not-allowed bg-edge text-mute"
                        : "accent-gradient text-black hover:opacity-85"
                    }`}
                  >
                    Lock In
                  </button>
                ) : (
                  <button
                    onClick={next}
                    className="accent-gradient pressable px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-black transition-opacity hover:opacity-85"
                  >
                    {last ? "Finish Trial" : "Next"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
