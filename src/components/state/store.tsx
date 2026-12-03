"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from "react";
import type { Course, FsrsCardRecord, SlideDoc, TaskDeadline } from "@/domain/contracts";
import { buildDemoCourse } from "@/domain/demoCourse";
import { currentRetrievability, reviewCard } from "@/domain/fsrs";

export type ViewId = "dashboard" | "studio" | "campuslingo" | "coach";

export interface AppState {
  view: ViewId;
  demoMode: boolean;
  language: "en" | "ms";
  courses: Course[];
  activeCourseId: string | null;
  tasks: TaskDeadline[];
  slides: SlideDoc[];
  cards: FsrsCardRecord[];
}

type Action =
  | { type: "SET_VIEW"; view: ViewId }
  | { type: "SET_LANGUAGE"; language: "en" | "ms" }
  | { type: "LOAD_DEMO" }
  | { type: "SET_ACTIVE_COURSE"; courseId: string }
  | { type: "ADD_TASKS"; tasks: TaskDeadline[] }
  | { type: "UPDATE_TASK_WEIGHT"; taskId: string; weightPct: number }
  | { type: "REMOVE_TASK"; taskId: string }
  | { type: "ADD_SLIDE"; slide: SlideDoc }
  | { type: "ADD_CARDS"; cards: FsrsCardRecord[] }
  | { type: "REVIEW_CARD"; cardId: string; rating: "again" | "hard" | "good" | "easy"; now: string }
  | { type: "RESET" };
export const initialState: AppState = {
  view: "dashboard",
  demoMode: false,
  language: "en",
  courses: [],
  activeCourseId: null,
  tasks: [],
  slides: [],
  cards: [],
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_VIEW":
      return { ...state, view: action.view };
    case "SET_LANGUAGE":
      return { ...state, language: action.language };
    case "LOAD_DEMO": {
      const demo = buildDemoCourse();
      return {
        ...state,
        demoMode: true,
        courses: [demo.course],
        activeCourseId: demo.course.id,
        tasks: demo.tasks,
        slides: demo.slides,
        cards: demo.cards,
      };
    }
    case "SET_ACTIVE_COURSE":
      return { ...state, activeCourseId: action.courseId };
    case "ADD_TASKS":
      return {
        ...state,
        tasks: [
          ...state.tasks.filter((t) => !action.tasks.some((n) => n.id === t.id)),
          ...action.tasks,
        ],
      };
    case "UPDATE_TASK_WEIGHT":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.taskId ? { ...t, weightPct: action.weightPct } : t,
        ),
      };
    case "REMOVE_TASK":
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.taskId) };
    case "ADD_SLIDE": {
      const courseExists = state.courses.some((c) => c.id === action.slide.courseId);
      const courses = courseExists
        ? state.courses
        : [
            ...state.courses,
            {
              id: action.slide.courseId,
              code: action.slide.courseId.toUpperCase().slice(0, 10),
              name: "Imported Course",
              color: "#059669",
            },
          ];
      return {
        ...state,
        courses,
        slides: [...state.slides.filter((s) => s.id !== action.slide.id), action.slide],
      };
    }
    case "ADD_CARDS": {
      const existing = new Set(state.cards.map((c) => `${c.slideId}:${c.prompt}`));
      const fresh = action.cards.filter((c) => !existing.has(`${c.slideId}:${c.prompt}`));
      return { ...state, cards: [...state.cards, ...fresh] };
    }
    case "REVIEW_CARD": {
      const target = state.cards.find((c) => c.id === action.cardId);
      if (!target) return state;
      return {
        ...state,
        cards: state.cards.map((c) =>
          c.id === action.cardId ? reviewCard(c, action.rating, new Date(action.now)) : c,
        ),
      };
    }
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

const STORAGE_KEY = "campuslingo-os-state-v1";

interface StoreContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  liveCards: FsrsCardRecord[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [hydrated, setHydrated] = useState(false);

  // Restore persisted preferences after mount (never during render) so the
  // server-rendered landing gate matches the client and hydration stays clean.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AppState>;
        // Only the language preference survives a reload; the demo is restarted
        // intentionally via the 1-click landing button.
        if (parsed.language === "en" || parsed.language === "ms") {
          dispatch({ type: "SET_LANGUAGE", language: parsed.language });
        }
      }
    } catch {
      // Ignore corrupted persisted state.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ language: state.language }));
    } catch {
      // Storage unavailable; in-memory state still works.
    }
  }, [state.language, hydrated]);

  // Retrievability decays in real time; recompute every 30s so Marks at Risk stays live.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 30000);
    return () => window.clearInterval(id);
  }, []);

  const liveCards = useMemo(() => {
    void tick;
    const now = new Date();
    return state.cards.map((c) => ({ ...c, retrievability: currentRetrievability(c, now) }));
  }, [state.cards, tick]);

  const value = useMemo(() => ({ state, dispatch, liveCards }), [state, liveCards]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

export function useLoadDemo() {
  const { dispatch } = useStore();
  return useCallback(() => dispatch({ type: "LOAD_DEMO" }), [dispatch]);
}
