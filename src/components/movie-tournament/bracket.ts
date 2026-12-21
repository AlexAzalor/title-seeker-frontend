import type { MovieDetailOut } from "@/orval_api/model";

export const QUARTER_FINAL_SIZE = 8;

export type Bracket = {
  round: MovieDetailOut[];
  duel: number;
  advancing: MovieDetailOut[];
  history: MovieDetailOut[];
  roundNumber: number;
  winner: MovieDetailOut | null;
  special: { movie: MovieDetailOut; decisionMs: number } | null;
};

export function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}

export function createBracket(movies: MovieDetailOut[]): Bracket {
  if (
    (movies.length !== 16 &&
      movies.length !== 32 &&
      movies.length !== 64 &&
      movies.length !== 128 &&
      movies.length !== 256) ||
    new Set(movies.map((movie) => movie.key)).size !== movies.length
  ) {
    throw new Error("Invalid tournament pool");
  }
  return {
    round: movies,
    duel: 0,
    advancing: [],
    history: [],
    roundNumber: 1,
    winner: null,
    special: null,
  };
}

/**
 * Advance a choice and keep the unchosen film from the longest eligible duel.
 * From the semifinals on, both opponents already have a place on the board.
 * Equal times keep the earlier film.
 * @example selectWinner(bracket, movie.key, 35_000)
 */
export function selectWinner(
  bracket: Bracket,
  key: string,
  decisionMs = 0,
): Bracket {
  if (bracket.winner) return bracket;
  const pair = bracket.round.slice(bracket.duel * 2, bracket.duel * 2 + 2);
  const winner = pair.find((movie) => movie.key === key);
  if (!winner) return bracket;

  const other = pair.find((movie) => movie.key !== key);
  const special =
    other &&
    bracket.round.length >= QUARTER_FINAL_SIZE &&
    (!bracket.special || decisionMs > bracket.special.decisionMs)
      ? { movie: other, decisionMs }
      : bracket.special;
  const advancing = [...bracket.advancing, winner];
  const next = { ...bracket, history: [...bracket.history, winner], special };
  if (bracket.duel + 1 < bracket.round.length / 2) {
    return { ...next, duel: bracket.duel + 1, advancing };
  }
  if (advancing.length === 1) {
    return { ...next, advancing, winner };
  }
  return {
    ...next,
    round: shuffle(advancing),
    duel: 0,
    advancing: [],
    roundNumber: bracket.roundNumber + 1,
  };
}
