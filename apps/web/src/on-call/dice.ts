/** Dice that always fall the same way for the same seed (mulberry32). Whole numbers only. */
export function diceFrom(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return (mixed ^ (mixed >>> 14)) >>> 0;
  };
  /** Both ends can come up. */
  const between = (low: number, high: number) => low + (next() % (high - low + 1));
  return {
    between,
    oneOf: <T>(list: readonly T[]): T => list[between(0, list.length - 1)],
    shuffled: <T>(list: readonly T[]): T[] => {
      const cards = [...list];
      for (let last = cards.length - 1; last > 0; last--) {
        const other = between(0, last);
        [cards[last], cards[other]] = [cards[other], cards[last]];
      }
      return cards;
    },
  };
}
