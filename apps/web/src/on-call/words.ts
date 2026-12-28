/** The words around the incident. In English for now: Arabic arrives together with ticket 11. */
export const words = {
  name: "On-Call",
  start: "Start the shift",
  promise: "About 2 minutes. No code, only clicks.",
  invented: "The shop, the people and the money are invented.",
  loading: "Opening tonight’s records…",
  slow: "The records are a real database, about 6 MB. It only has to load once.",
  failed: "The records did not open",
  failedText: "Your connection may have dropped, or this browser is too old for the game.",
  tryAgain: "Try again",
  backToShop: "Back to the shop",
  pause: "Pause",
  resume: "Continue",
  paused: "The clock is stopped. Take your time to read.",
  counters: { time: "Time", waiting: "Waiting", left: "Gave up", lost: "Lost" },
  steps: { read: "Read", look: "Look", fix: "Fix", reply: "Answer" },
  stepsLabel: "Your shift",
  notYet: "Fix the problem first",
  letters: "Messages",
  waits: (time: string) => `waiting ${time}`,
  gaveUp: "Gave up and cancelled the order",
  sentBack: "Money sent back",
  wrote: (name: string) => `${name} just wrote in`,
  leftNews: (name: string) => `${name} gave up and cancelled the order`,
  firstNews: (count: number) => `${count} people are waiting for you`,
  read: { title: "What are they telling you?", next: "Look into it" },
  look: {
    title: (name: string) => `Start with ${name}`,
    text: "Open whatever you think will help. You do not need all of it.",
    next: "I know what to fix",
  },
  fix: {
    title: "What do you do?",
    text: "You can do more than one thing. After each one, we buy something ourselves to see whether it helped.",
    cause: "The cause",
    causeOn: "Still there",
    causeOff: "Stopped",
    damage: "The damage",
    owed: (count: number) => `${count} ${count === 1 ? "person is" : "people are"} missing money`,
    noneOwed: "Everyone has their money back",
    onlyDamage: "Not solved yet: the next customer will be charged twice too.",
    onlyCause: "Not solved yet: some customers are still missing their money.",
    solved: "Solved. Now tell the customers.",
    next: "Answer the customers",
  },
  reply: {
    title: "What do you tell them?",
    text: "The same answer goes to everyone who wrote in.",
    send: "Send this",
    write: "Write my own",
    ownLabel: "Your answer to everyone",
    ownHint: "In English. Small typing mistakes are fine. The clock is stopped while you write.",
    sendOwn: "Send my answer",
    tooShort: "Write at least a few words first.",
    onlyEnglish: "The game can only read English for now. Arabic is coming soon.",
  },
  end: {
    title: (time: string) => `Fixed in ${time}`,
    left: (count: number) =>
      count === 0
        ? "Nobody gave up"
        : `${count} ${count === 1 ? "customer" : "customers"} gave up waiting`,
    lost: (money: string) => `${money} of orders lost`,
    answer: (score: number, outOf: number) => `Answer: ${score} out of ${outOf}`,
    verdict: (score: number, outOf: number, mistakes: number) => {
      if (mistakes > 0) return "Something in your answer should not be there.";
      if (score === outOf)
        return "They know what happened, where their money is and that it is over.";
      if (score * 2 >= outOf) return "Good, but not everything they need is there.";
      return score > 0 ? "Most of what they need is missing." : "They still know nothing new.";
    },
    points: "Your answer, point by point",
    youWrote: "You wrote:",
    sayFor: "For example:",
    ofPoints: (points: number, worth: number) => `${points} of ${worth} points`,
    lostPoints: (points: number) => `${points} points lost`,
    missed: "What you could have done better",
    nothingMissed: "Nothing. That was a clean shift.",
    onlyAnswer: "Only the answer. The rest of your shift was clean.",
    timeline: "Your shift",
    night: (seed: number) => `Night ${seed}`,
    again: "Play another night",
    same: "Try this night again",
  },
  moments: {
    checked: (question: string) => `You looked: ${question}`,
    fixed: (name: string) => `You chose: ${name}`,
    solved: "Solved",
    answered: "You answered everyone",
    wrote: (names: string) => `${names} wrote in`,
    left: (name: string) => `${name} gave up`,
  },
};

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
