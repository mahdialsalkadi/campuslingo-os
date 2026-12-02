import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card,
  type Grade,
  type RecordLog,
} from "ts-fsrs";
import type { FsrsCardRecord } from "./contracts";

export type ReviewRating = Extract<Grade, Rating.Again | Rating.Hard | Rating.Good | Rating.Easy>;

const scheduler = fsrs(generatorParameters({ enable_fuzz: false }));

export function createNewCard(input: {
  id: string;
  slideId: string;
  page: number;
  prompt: string;
  referenceAnswer: string;
  now?: Date;
}): FsrsCardRecord {
  const card: Card = createEmptyCard(input.now ?? new Date());
  return {
    ...input,
    stability: card.stability,
    difficulty: card.difficulty,
    retrievability: 1,
    dueAt: card.due.toISOString(),
  };
}

function toSchedulable(card: FsrsCardRecord): Card {
  const hasHistory = card.stability > 0;
  return {
    due: new Date(card.dueAt),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: 0,
    scheduled_days: 0,
    reps: hasHistory ? 1 : 0,
    lapses: 0,
    state: hasHistory ? State.Review : State.New,
    last_review: hasHistory ? new Date(card.dueAt) : undefined,
  };
}

export function currentRetrievability(card: FsrsCardRecord, now: Date): number {
  const value = scheduler.get_retrievability(toSchedulable(card), now, false);
  if (typeof value === "number") return Math.min(1, Math.max(0, value));
  const pct = parseFloat(String(value).replace("%", ""));
  return Number.isNaN(pct) ? 0 : Math.min(1, Math.max(0, pct / 100));
}

const RATING_BY_NAME: Record<ReviewRating, Rating> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

export function reviewCard(card: FsrsCardRecord, rating: ReviewRating, now: Date): FsrsCardRecord {
  const grade = RATING_BY_NAME[rating];
  const log: RecordLog = scheduler.repeat(toSchedulable(card), now, grade);
  const next = log[grade].card;
  return {
    ...card,
    stability: next.stability,
    difficulty: next.difficulty,
    retrievability: 1,
    dueAt: next.due.toISOString(),
  };
}
