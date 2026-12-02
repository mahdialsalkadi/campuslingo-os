import { describe, expect, it } from "vitest";
import { createNewCard, currentRetrievability, reviewCard } from "./fsrs";

const NOW = new Date("2026-12-03T08:00:00Z");

describe("fsrs wrapper", () => {
  it("creates a new unscheduled card", () => {
    const card = createNewCard({
      id: "c1",
      slideId: "s1",
      page: 1,
      prompt: "What is precision?",
      referenceAnswer: "TP / (TP + FP)",
      now: NOW,
    });
    expect(card.stability).toBe(0);
    expect(card.dueAt).toBe(NOW.toISOString());
  });

  it("keeps retrievability 1.0 right after a review", () => {
    const card = createNewCard({
      id: "c1",
      slideId: "s1",
      page: 1,
      prompt: "p",
      referenceAnswer: "a",
      now: NOW,
    });
    const reviewed = reviewCard(card, "good", NOW);
    expect(reviewed.stability).toBeGreaterThan(0);
    expect(currentRetrievability(reviewed, NOW)).toBeCloseTo(1, 5);
  });

  it("decays retrievability over time", () => {
    const card = createNewCard({
      id: "c1",
      slideId: "s1",
      page: 1,
      prompt: "p",
      referenceAnswer: "a",
      now: NOW,
    });
    const reviewed = reviewCard(card, "good", NOW);
    const after5d = currentRetrievability(reviewed, new Date(NOW.getTime() + 5 * 86400000));
    expect(after5d).toBeGreaterThan(0.5);
    expect(after5d).toBeLessThan(1);
  });

  it("raises stability with Good and lowers it with Again", () => {
    const card = createNewCard({
      id: "c1",
      slideId: "s1",
      page: 1,
      prompt: "p",
      referenceAnswer: "a",
      now: NOW,
    });
    const first = reviewCard(card, "good", NOW);
    const goodAgain = reviewCard(first, "good", new Date(NOW.getTime() + 86400000));
    const lapsed = reviewCard(first, "again", new Date(NOW.getTime() + 86400000));
    expect(goodAgain.stability).toBeGreaterThan(lapsed.stability);
    expect(lapsed.dueAt > first.dueAt || lapsed.difficulty > first.difficulty).toBe(true);
  });
});
