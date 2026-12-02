export type SupportedLanguage = "en" | "ms";

export type TaskType = "quiz" | "exam" | "assignment" | "report" | "project";

export type BattleMode = "coop" | "versus";

export interface Course {
  id: string;
  code: string;
  name: string;
  color: string;
}

export interface RubricCriterion {
  id: string;
  label: string;
  weightPct: number;
  pinnedSlideId?: string;
  pinnedPage?: number;
}

export interface TaskDeadline {
  id: string;
  courseId: string;
  title: string;
  type: TaskType;
  dueAt: string;
  weightPct: number;
  linkedSlideIds: string[];
  rubricCriteria?: RubricCriterion[];
  completed: boolean;
}

export interface SlideAnnotation {
  id: string;
  page: number;
  tool: "highlight" | "pen" | "note";
  color: string;
  points?: Array<{ x: number; y: number }>;
  text?: string;
  author: string;
}

export interface SlideDoc {
  id: string;
  courseId: string;
  title: string;
  pageCount: number;
  pageTexts: Record<number, string>;
  annotations: SlideAnnotation[];
  blankNotePages: number[];
}

export interface FsrsCardRecord {
  id: string;
  slideId: string;
  page: number;
  prompt: string;
  referenceAnswer: string;
  stability: number;
  difficulty: number;
  retrievability: number;
  dueAt: string;
}

export interface MarksAtRiskResult {
  taskId: string;
  weightPct: number;
  avgRetrievability: number;
  daysLeft: number;
  marksAtRisk: number;
  severity: "safe" | "warning" | "danger";
}

export interface StudyRoomState {
  roomCode: string;
  courseId: string;
  slideId: string;
  activePage: number;
  mode: BattleMode;
  phase: "studying" | "raid" | "finished";
  timerEndsAt: string | null;
  bossHp: number;
  maxBossHp: number;
  scores: Record<string, number>;
  lostPing?: { page: number; author: string; snippet: string };
}

export interface ExplainPayload {
  speechText: string;
  keyPoints: string[];
  visualHtml: string;
  suggestedQuestion: string;
}
