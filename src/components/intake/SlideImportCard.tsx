"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useStore } from "@/components/state/store";
import { t } from "@/components/i18n";
import { importPdfSlides } from "@/components/intake/pdfImport";

export function SlideImportCard() {
  const { state, dispatch } = useStore();
  const lang = state.language;
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setDone(null);
    setBusy(true);
    try {
      const { slide, cards } = await importPdfSlides(file, state.activeCourseId ?? "imported");
      dispatch({ type: "ADD_SLIDE", slide });
      dispatch({ type: "ADD_CARDS", cards });
      setDone(
        `${slide.title}: ${slide.pageCount} pages, ${cards.length} FSRS cards created locally.`,
      );
    } catch {
      setError("Could not read this PDF. Try another deck.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="font-semibold text-slate-900">{t(lang, "importSlides")}</h3>
      <p className="mt-1 text-xs text-slate-500">
        Processed entirely in your browser — the file never leaves your device.
      </p>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={busy}
        className="mt-3 rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
      >
        {busy ? "…" : `＋ ${t(lang, "importSlides")}`}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="application/pdf,.pdf"
        onChange={handleFile}
        className="hidden"
      />
      {done && (
        <p data-testid="pdf-import-result" className="mt-2 text-sm text-emerald-700">
          ✓ {done}
        </p>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </section>
  );
}
