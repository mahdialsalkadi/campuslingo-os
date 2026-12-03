"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/components/state/store";
import { t } from "@/components/i18n";
import { currentRetrievability } from "@/domain/fsrs";

type Rating = "again" | "hard" | "good" | "easy";

const RATING_BUTTONS: Array<{ rating: Rating; label: string }> = [
  { rating: "again", label: "Again" },
  { rating: "hard", label: "Hard" },
  { rating: "good", label: "Good" },
  { rating: "easy", label: "Easy" },
];

export function QuickReviewCard() {
  const { state, dispatch, liveCards } = useStore();
  const lang = state.language;
  const [session, setSession] = useState(0);

  const dueCards = useMemo(() => {
    void session;
    return [...liveCards]
      .filter((c) => c.retrievability < 0.9)
      .sort((a, b) => a.retrievability - b.retrievability);
  }, [liveCards, session]);

  const card = dueCards[0];

  function rate(rating: Rating) {
    if (!card) return;
    dispatch({ type: "REVIEW_CARD", cardId: card.id, rating, now: new Date().toISOString() });
    setSession((s) => s + 1);
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4" data-testid="quick-review">
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold text-slate-900">{t(lang, "reviewNow")}</h3>
        <span className="font-mono text-xs text-slate-500">{dueCards.length} due</span>
      </div>
      {card ? (
        <div className="mt-3">
          <p className="text-sm font-medium text-slate-800">{card.prompt}</p>
          <p className="mt-1 text-xs text-slate-500">
            Slide page {card.page} · R{"="}
            <span className="font-mono">
              {Math.round(currentRetrievability(card, new Date()) * 100)}%
            </span>
          </p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {RATING_BUTTONS.map(({ rating, label }) => (
              <button
                key={rating}
                type="button"
                data-testid={`rate-${rating}`}
                onClick={() => rate(rating)}
                className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-3 text-sm text-emerald-700">
          All caught up — every card is above 90% recall. 🎉
        </p>
      )}
    </section>
  );
}
