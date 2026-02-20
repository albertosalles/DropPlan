"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { LayoutItem } from "react-grid-layout";
import type { Task, BoardState, TaskColor } from "@/types";
import { useIndexedDB } from "@/hooks/useIndexedDB";
import { templates } from "@/lib/templates";
import {
    generateId,
    findOpenSlot,
    rowToYOffset,
    COLS_PER_DAY,
    GRID_COLS,
} from "@/lib/gridHelpers";
import { getTemplate } from "@/lib/templates";

// ─────────────────────────────────────────────────────────────
// IndexedDB persistence key
// ─────────────────────────────────────────────────────────────
const DB_KEY = "dropplan-board";

// ─────────────────────────────────────────────────────────────
// Default state used on first load (fresh install).
// ─────────────────────────────────────────────────────────────
const defaultState: BoardState = {
    tasks: [],
    layouts: [],
    activeTemplateId: templates[0].id,
};

// ─────────────────────────────────────────────────────────────
// useBoardState — central state management for the board
//
// Responsibilities:
//   • Holds tasks[], layouts[], activeTemplateId
//   • Persists every mutation to IndexedDB via useIndexedDB
//   • Exposes imperative actions: addTask, removeTask,
//     toggleComplete, onLayoutChange, setTemplate
// ─────────────────────────────────────────────────────────────
export function useBoardState() {
    const { load, save } = useIndexedDB();
    const [state, setState] = useState<BoardState>(defaultState);
    const [isLoaded, setIsLoaded] = useState(false);

    // Ref to avoid persisting the initial default state before
    // the real data has been loaded from IndexedDB.
    const hasHydrated = useRef(false);

    // ── Hydrate from IndexedDB on mount ──────────────────────
    useEffect(() => {
        let cancelled = false;
        (async () => {
            const saved = await load<BoardState>(DB_KEY);
            if (!cancelled && saved) {
                setState(saved);
            }
            hasHydrated.current = true;
            setIsLoaded(true);
        })();
        return () => {
            cancelled = true;
        };
    }, [load]);

    // ── Auto-persist every state change after hydration ──────
    useEffect(() => {
        if (hasHydrated.current) {
            save(DB_KEY, state);
        }
    }, [state, save]);

    // ── Active template (derived) ────────────────────────────
    const activeTemplate = getTemplate(state.activeTemplateId);

    // ── Actions ──────────────────────────────────────────────

    /**
     * Add a new task.
     * If `dayIndex` and `rowIndex` are provided, the task is placed
     * directly on the board; otherwise it goes to the backlog.
     */
    const addTask = useCallback(
        (
            title: string,
            color: TaskColor,
            hasCheckbox: boolean,
            dayIndex?: number,
            rowIndex?: number
        ) => {
            const id = generateId();
            const task: Task = {
                id,
                title,
                color,
                completed: false,
                hasCheckbox,
                onBoard: dayIndex !== undefined,
            };

            setState((prev) => {
                const newTasks = [...prev.tasks, task];

                if (dayIndex !== undefined) {
                    const template = getTemplate(prev.activeTemplateId);
                    const yOffset = rowToYOffset(template, rowIndex ?? 0);
                    const slot = findOpenSlot(
                        prev.layouts,
                        dayIndex,
                        yOffset,
                        template.rows[rowIndex ?? 0].height
                    );
                    const layoutItem: LayoutItem = {
                        i: id,
                        x: slot.x,
                        y: yOffset,
                        w: slot.w,
                        h: 4, // default card height: 4 grid units (~240px)
                        minH: 2,
                        minW: COLS_PER_DAY,
                        maxW: GRID_COLS,
                    };
                    return {
                        ...prev,
                        tasks: newTasks,
                        layouts: [...prev.layouts, layoutItem],
                    };
                }

                return { ...prev, tasks: newTasks };
            });
        },
        []
    );

    /**
     * Move a backlog task onto the board at a specific day/row.
     */
    const moveToBoard = useCallback(
        (taskId: string, dayIndex: number, rowIndex: number) => {
            setState((prev) => {
                const template = getTemplate(prev.activeTemplateId);
                const yOffset = rowToYOffset(template, rowIndex);
                const slot = findOpenSlot(
                    prev.layouts,
                    dayIndex,
                    yOffset,
                    template.rows[rowIndex]?.height ?? 6
                );
                const layoutItem: LayoutItem = {
                    i: taskId,
                    x: slot.x,
                    y: yOffset,
                    w: slot.w,
                    h: 4,
                    minH: 2,
                    minW: COLS_PER_DAY,
                    maxW: GRID_COLS,
                };
                return {
                    ...prev,
                    tasks: prev.tasks.map((t) =>
                        t.id === taskId ? { ...t, onBoard: true } : t
                    ),
                    layouts: [...prev.layouts, layoutItem],
                };
            });
        },
        []
    );

    /**
     * Remove a task from the board (back to backlog).
     */
    const moveToBacklog = useCallback((taskId: string) => {
        setState((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) =>
                t.id === taskId ? { ...t, onBoard: false } : t
            ),
            layouts: prev.layouts.filter((l) => l.i !== taskId),
        }));
    }, []);

    /**
     * Permanently delete a task.
     */
    const removeTask = useCallback((taskId: string) => {
        setState((prev) => ({
            ...prev,
            tasks: prev.tasks.filter((t) => t.id !== taskId),
            layouts: prev.layouts.filter((l) => l.i !== taskId),
        }));
    }, []);

    /**
     * Toggle the completed flag of a task.
     * Only works if `hasCheckbox` is true.
     */
    const toggleComplete = useCallback((taskId: string) => {
        setState((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) =>
                t.id === taskId && t.hasCheckbox
                    ? { ...t, completed: !t.completed }
                    : t
            ),
        }));
    }, []);

    /**
     * Called by RGL whenever the user finishes dragging /
     * resizing an item. Replaces the full layout array.
     *
     * SNAP-TO-DAY LOGIC:
     *   • x is snapped to the nearest day boundary (multiple of COLS_PER_DAY).
     *   • w is snapped DOWN to the nearest full-day width (minimum COLS_PER_DAY).
     *     Only expands to span another day if the card reaches the FULL
     *     width of that next day.
     */
    const onLayoutChange = useCallback((newLayouts: LayoutItem[]) => {
        const snapped = newLayouts.map((item) => {
            // Snap x to the nearest day boundary
            const snappedX = Math.round(item.x / COLS_PER_DAY) * COLS_PER_DAY;
            // Snap w down to the nearest full-day multiple (min 1 day)
            const snappedW = Math.max(
                COLS_PER_DAY,
                Math.floor(item.w / COLS_PER_DAY) * COLS_PER_DAY
            );
            // Clamp so the card doesn't overflow past Sunday
            const clampedX = Math.min(snappedX, GRID_COLS - COLS_PER_DAY);
            return { ...item, x: clampedX, w: snappedW };
        });
        setState((prev) => ({ ...prev, layouts: snapped }));
    }, []);

    /**
     * Handle an external drop from the sidebar.
     * The layoutItem carries the exact grid position calculated
     * from the drop coordinates.
     */
    const dropFromSidebar = useCallback(
        (taskId: string, layoutItem: LayoutItem) => {
            setState((prev) => {
                const task = prev.tasks.find((t) => t.id === taskId);
                if (!task || task.onBoard) return prev;
                return {
                    ...prev,
                    tasks: prev.tasks.map((t) =>
                        t.id === taskId ? { ...t, onBoard: true } : t
                    ),
                    layouts: [...prev.layouts, layoutItem],
                };
            });
        },
        []
    );

    /**
     * Duplicate a task that's already on the board.
     * Creates a copy with a new ID placed one row below the original.
     */
    const duplicateTask = useCallback((taskId: string) => {
        setState((prev) => {
            const task = prev.tasks.find((t) => t.id === taskId);
            const layout = prev.layouts.find((l) => l.i === taskId);
            if (!task || !layout) return prev;

            const newId = generateId();
            const newTask: Task = {
                ...task,
                id: newId,
                completed: false,
            };
            const newLayout: LayoutItem = {
                ...layout,
                i: newId,
                y: layout.y + layout.h, // place directly below the original
            };
            return {
                ...prev,
                tasks: [...prev.tasks, newTask],
                layouts: [...prev.layouts, newLayout],
            };
        });
    }, []);

    /**
     * Switch the active template.
     */
    const setActiveTemplate = useCallback((templateId: string) => {
        setState((prev) => ({ ...prev, activeTemplateId: templateId }));
    }, []);

    return {
        // State
        tasks: state.tasks,
        layouts: state.layouts,
        activeTemplateId: state.activeTemplateId,
        activeTemplate,
        isLoaded,

        // Board tasks vs backlog
        boardTasks: state.tasks.filter((t) => t.onBoard),
        backlogTasks: state.tasks.filter((t) => !t.onBoard),

        // Actions
        addTask,
        removeTask,
        toggleComplete,
        onLayoutChange,
        setActiveTemplate,
        moveToBoard,
        moveToBacklog,
        dropFromSidebar,
        duplicateTask,
    };
}
