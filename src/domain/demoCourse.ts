import type { Course, FsrsCardRecord, SlideDoc, TaskDeadline } from "./contracts";

export interface DemoCourseData {
  course: Course;
  tasks: TaskDeadline[];
  slides: SlideDoc[];
  cards: FsrsCardRecord[];
}

function atDayOffset(days: number, hour = 9): string {
  const d = new Date();
  d.setUTCHours(hour, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString();
}

const SLIDE_TEXTS: Record<number, string> = {
  1: "Machine Learning: Definition and Types. Supervised learning uses labelled data to map inputs to known outputs. Unsupervised learning finds structure such as clusters in unlabelled data. Reinforcement learning trains an agent through reward signals.",
  2: "Linear Regression. The model predicts a continuous target as a weighted sum of features. Training minimises Mean Squared Error using gradient descent. Regularisation (L1/Lasso, L2/Ridge) penalises large weights to reduce overfitting.",
  3: "Overfitting and Generalisation. Overfitting means low training error but high validation error. Remedies: more data, early stopping, dropout, and L2 regularisation. Cross-validation estimates out-of-sample performance.",
  4: "Confusion Matrix and Metrics. Precision = TP / (TP + FP). Recall = TP / (TP + FN). F1 is the harmonic mean of precision and recall. ROC-AUC summarises ranking quality across thresholds.",
  5: "Neural Networks. A neuron computes a weighted sum followed by a non-linear activation (ReLU, sigmoid, tanh). Backpropagation applies the chain rule layer by layer. Learning rate controls the gradient descent step size.",
};

export function buildDemoCourse(): DemoCourseData {
  const course: Course = {
    id: "utm-demo",
    code: "UTM-DEMO",
    name: "Live UTM Demo — Intro to Machine Learning",
    color: "#4F46E5",
  };

  const slides: SlideDoc[] = [
    {
      id: "demo-ml",
      courseId: course.id,
      title: "Week 8 — Machine Learning Fundamentals",
      pageCount: 5,
      pageTexts: SLIDE_TEXTS,
      annotations: [],
      blankNotePages: [],
    },
  ];

  const tasks: TaskDeadline[] = [
    {
      id: "demo-task-quiz2",
      courseId: course.id,
      title: "Quiz 2: Regression & Overfitting (15%)",
      type: "quiz",
      dueAt: atDayOffset(2),
      weightPct: 15,
      linkedSlideIds: ["demo-ml"],
      completed: false,
    },
    {
      id: "demo-task-a2",
      courseId: course.id,
      title: "Assignment 2: Model Evaluation Report (20%)",
      type: "assignment",
      dueAt: atDayOffset(6),
      weightPct: 20,
      linkedSlideIds: ["demo-ml"],
      completed: false,
    },
    {
      id: "demo-task-final",
      courseId: course.id,
      title: "Final Exam (40%)",
      type: "exam",
      dueAt: atDayOffset(14),
      weightPct: 40,
      linkedSlideIds: ["demo-ml"],
      completed: false,
    },
    {
      id: "demo-task-project",
      courseId: course.id,
      title: "Project Proposal (5%)",
      type: "project",
      dueAt: atDayOffset(30),
      weightPct: 5,
      linkedSlideIds: [],
      completed: false,
    },
  ];

  const cardSeeds: Array<[number, string, string, number, number, number]> = [
    [
      1,
      "What is supervised learning?",
      "Learning from labelled input-output pairs to predict outputs for new inputs.",
      1.1,
      6.2,
      0.38,
    ],
    [
      2,
      "Why use L2 regularisation?",
      "It penalises large weights to shrink the model and reduce overfitting.",
      0.9,
      7.0,
      0.31,
    ],
    [
      3,
      "Define overfitting.",
      "Low error on training data but high error on unseen validation data.",
      1.4,
      5.8,
      0.42,
    ],
    [
      4,
      "How is recall computed?",
      "Recall = TP / (TP + FN): fraction of actual positives that are found.",
      5.5,
      4.6,
      0.86,
    ],
    [
      4,
      "What does F1 score measure?",
      "Harmonic mean of precision and recall, balancing both metrics.",
      4.8,
      4.9,
      0.81,
    ],
    [
      5,
      "What does a learning rate control?",
      "The step size of gradient descent weight updates during training.",
      6.5,
      4.3,
      0.9,
    ],
  ];

  const cards: FsrsCardRecord[] = cardSeeds.map(
    ([page, prompt, referenceAnswer, stability, difficulty, retrievability], i) => ({
      id: `demo-card-${i + 1}`,
      slideId: "demo-ml",
      page,
      prompt,
      referenceAnswer,
      stability,
      difficulty,
      retrievability,
      // Weak cards were last reviewed days ago (so live retrievability is genuinely low);
      // strong cards were reviewed recently.
      dueAt: atDayOffset(retrievability > 0.7 ? -1 : -3, 12),
    }),
  );

  return { course, tasks, slides, cards };
}
