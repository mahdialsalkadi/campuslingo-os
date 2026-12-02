"use client";

import type { FsrsCardRecord, SlideDoc } from "@/domain/contracts";
import { createNewCard } from "@/domain/fsrs";

export interface PdfImportResult {
  slide: SlideDoc;
  cards: FsrsCardRecord[];
}

function sentenceChunks(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30);
}

/**
 * Extracts per-page text from a locally chosen PDF and derives one FSRS card per
 * content-heavy page. Everything stays client-side: the file is never uploaded.
 */
export async function importPdfSlides(file: File, courseId: string): Promise<PdfImportResult> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  const buffer = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buffer }).promise;

  const pageTexts: Record<number, string> = {};
  const textByPage: string[] = [];

  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? (item.str ?? "") : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    textByPage.push(text);
    pageTexts[i] = text;
  }

  const slide: SlideDoc = {
    id: `pdf-${Date.now()}`,
    courseId,
    title: file.name.replace(/\.pdf$/i, ""),
    pageCount: doc.numPages,
    pageTexts,
    annotations: [],
    blankNotePages: [],
  };

  const now = new Date();
  const cards: FsrsCardRecord[] = [];
  for (let i = 1; i <= textByPage.length; i++) {
    const firstSentence = sentenceChunks(textByPage[i - 1] ?? "")[0];
    if (!firstSentence) continue;
    cards.push(
      createNewCard({
        id: `${slide.id}-card-${i}`,
        slideId: slide.id,
        page: i,
        prompt: firstSentence.slice(0, 140),
        referenceAnswer: firstSentence,
        now,
      }),
    );
    if (cards.length >= 20) break;
  }

  return { slide, cards };
}
