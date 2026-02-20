import type { LayoutItem } from "react-grid-layout";
import type { Template } from "@/types";

// ─────────────────────────────────────────────────────────────
// GRID MATH
// ─────────────────────────────────────────────────────────────
//
// The board uses 28 columns: 7 days × 4 sub-columns per day.
//
//   Day 0  (Lunes) → cols 0–3
//   Day 1  (Martes) → cols 4–7
//   Day 2  (Miércoles) → cols 8–11
//   Day 3  (Jueves) → cols 12–15
//   Day 4  (Viernes) → cols 16–19
//   Day 5  (Sábado) → cols 20–23
//   Day 6  (Domingo) → cols 24–27
//
// A task that occupies an entire day slot starts at
// dayToColumnStart(dayIndex) with w = 4.
//
// If two tasks collide on the same day, RGL horizontal
// compaction will shrink their width to w = 2 and place them
// side by side inside the 4-column day band.
// ─────────────────────────────────────────────────────────────

/** Total columns in the RGL grid (7 days × 4 sub-cols). */
export const GRID_COLS = 28;

/** Sub-columns available per day. */
export const COLS_PER_DAY = 4;

/** Day labels used for the column header. */
export const DAY_LABELS = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
    "Domingo",
] as const;

/**
 * Map a day index (0 = Lunes, 6 = Domingo) to the first column
 * in the 28-column grid.
 *
 * @example dayToColumnStart(0) → 0  (Lunes)
 * @example dayToColumnStart(3) → 12 (Jueves)
 */
export function dayToColumnStart(dayIndex: number): number {
    return dayIndex * COLS_PER_DAY;
}

/**
 * Compute the y-offset for a given row index inside a template.
 *
 * E.g. for "Día Completo" with rows [Mañana(h=6), Tarde(h=6)]:
 *   rowIndex 0 → y = 0
 *   rowIndex 1 → y = 6
 */
export function rowToYOffset(template: Template, rowIndex: number): number {
    let y = 0;
    for (let i = 0; i < rowIndex; i++) {
        y += template.rows[i].height;
    }
    return y;
}

/**
 * Total height of all rows in a template (in grid units).
 */
export function totalGridHeight(template: Template): number {
    return template.rows.reduce((sum, r) => sum + r.height, 0);
}

/**
 * Find the first free sub-column slot on a given day and row.
 *
 * Scans the existing layout to see which of the 4 sub-columns
 * are already occupied and returns the first free one.
 * Falls back to 0 if they're all taken (RGL will compact).
 */
export function findOpenSlot(
    layout: LayoutItem[],
    dayIndex: number,
    yOffset: number,
    rowHeight: number
): { x: number; w: number } {
    const colStart = dayToColumnStart(dayIndex);
    const occupied = new Set<number>();

    for (const item of layout) {
        // Item is in the same day band?
        if (item.x >= colStart && item.x < colStart + COLS_PER_DAY) {
            // Item overlaps in the y-range of this row?
            if (item.y < yOffset + rowHeight && item.y + item.h > yOffset) {
                for (let c = item.x; c < item.x + item.w; c++) {
                    occupied.add(c);
                }
            }
        }
    }

    // Try to find a 4-wide (full day) slot first
    if (occupied.size === 0) return { x: colStart, w: COLS_PER_DAY };

    // Try a 2-wide slot
    for (let offset = 0; offset <= 2; offset += 2) {
        const start = colStart + offset;
        if (!occupied.has(start) && !occupied.has(start + 1)) {
            return { x: start, w: 2 };
        }
    }

    // Try individual 1-wide slots
    for (let offset = 0; offset < COLS_PER_DAY; offset++) {
        if (!occupied.has(colStart + offset)) {
            return { x: colStart + offset, w: 1 };
        }
    }

    // Fallback — all occupied, let RGL handle compaction
    return { x: colStart, w: 2 };
}

/**
 * Generate a unique id for new tasks.
 */
export function generateId(): string {
    return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
