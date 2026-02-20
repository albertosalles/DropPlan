import type { LayoutItem } from "react-grid-layout";

// ─────────────────────────────────────────────────────────────
// Semantic color tokens available for task cards.
// Each maps to a Tailwind bg-* / border-* class pair.
// ─────────────────────────────────────────────────────────────
export type TaskColor =
  | "red"
  | "orange"
  | "amber"
  | "green"
  | "sky"
  | "indigo"
  | "violet"
  | "pink"
  | "slate";

// ─────────────────────────────────────────────────────────────
// Core Task model.
//   • `hasCheckbox` — when false the card is a reminder (no
//     checkbox rendered) and `completed` is always `false`.
//   • `layout` mirrors the RGL Layout item for this task.
// ─────────────────────────────────────────────────────────────
export interface Task {
  id: string;
  title: string;
  color: TaskColor;
  completed: boolean;
  /** If false, the card acts as a reminder — no checkbox shown. */
  hasCheckbox: boolean;
  /** If true the task lives on the board; if false it's in the backlog. */
  onBoard: boolean;
}

// ─────────────────────────────────────────────────────────────
// Template row — describes one horizontal band of the board.
// ─────────────────────────────────────────────────────────────
export interface TemplateRow {
  /** Display label, e.g. "Mañana", "Tarde" */
  label: string;
  /**
   * Height in grid units.
   * Each grid unit = rowHeight px configured on the RGL component.
   */
  height: number;
}

// ─────────────────────────────────────────────────────────────
// A Template defines the vertical structure of the board.
// ─────────────────────────────────────────────────────────────
export interface Template {
  id: string;
  name: string;
  rows: TemplateRow[];
}

// ─────────────────────────────────────────────────────────────
// Serialisable board state persisted in IndexedDB.
// ─────────────────────────────────────────────────────────────
export interface BoardState {
  tasks: Task[];
  /** react-grid-layout Layout array for board-placed tasks. */
  layouts: LayoutItem[];
  activeTemplateId: string;
}
