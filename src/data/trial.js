// Mock trial quest — the first playable loop of the game.
// Questions carry a skillKey so completion attunes the right subject.
export const TRIAL = {
  id: "trial-001",
  title: "Trial of the First Spark",
  xp: 50,
  questions: [
    {
      skill: "mathematics",
      q: "What is the value of x in  2x + 6 = 14 ?",
      options: ["4", "6", "8", "10"],
      answer: 0,
    },
    {
      skill: "science",
      q: "Which gas do plants absorb for photosynthesis?",
      options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
      answer: 2,
    },
  ],
};
