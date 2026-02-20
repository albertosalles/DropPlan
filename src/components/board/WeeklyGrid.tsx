"use client";

import React, { useMemo } from "react";
import {
    GridLayout,
    useContainerWidth,
    noCompactor,
    type LayoutItem,
    type Layout,
} from "react-grid-layout";
import type { Task, Template } from "@/types";
import {
    GRID_COLS,
    DAY_LABELS,
    totalGridHeight,
} from "@/lib/gridHelpers";
import TaskCard from "@/components/cards/TaskCard";

// ─────────────────────────────────────────────────────────────
// Import RGL base CSS (required for drag/resize to work)
// ─────────────────────────────────────────────────────────────
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import { truncate } from "node:fs";

// ─────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────
interface WeeklyGridProps {
    tasks: Task[];
    layouts: LayoutItem[];
    template: Template;
    onLayoutChange: (layouts: LayoutItem[]) => void;
    onToggleComplete: (taskId: string) => void;
    onRemoveTask: (taskId: string) => void;
    onMoveToBacklog: (taskId: string) => void;
    onDropFromSidebar: (taskId: string, layoutItem: LayoutItem) => void;
    onDuplicateTask: (taskId: string) => void;
}

// ─────────────────────────────────────────────────────────────
// WeeklyGrid
// ─────────────────────────────────────────────────────────────

const ROW_HEIGHT = 60;

export default function WeeklyGrid({
    tasks,
    layouts,
    template,
    onLayoutChange,
    onToggleComplete,
    onRemoveTask,
    onMoveToBacklog,
    onDropFromSidebar,
    onDuplicateTask,
}: WeeklyGridProps) {
    const { width, containerRef, mounted } = useContainerWidth({
        initialWidth: 1200,
    });

    const taskMap = useMemo(() => {
        const map = new Map<string, Task>();
        tasks.forEach((t) => map.set(t.id, t));
        return map;
    }, [tasks]);

    const gridTotalH = totalGridHeight(template);

    return (
        <div className="flex flex-col flex-1 min-w-0">
            {/* ── Day column headers ───────────────────────────── */}
            <div className="grid grid-cols-[80px_1fr] gap-0">
                {/* Spacer for row labels column */}
                <div />
                <div className="grid grid-cols-7 gap-0">
                    {DAY_LABELS.map((day) => (
                        <div
                            key={day}
                            className="text-center text-sm font-semibold text-gray-600 py-3 border-b border-gray-200 bg-white/60 backdrop-blur-sm"
                        >
                            {day}
                        </div>
                    ))}
                </div>
            </div>

            {/* ── Board body: row labels + RGL grid ────────────── */}
            <div className="grid grid-cols-[80px_1fr] gap-0 flex-1 relative">
                {/* Row labels (Mañana, Tarde, etc.) */}
                <div className="flex flex-col">
                    {template.rows.map((row) => (
                        <div
                            key={row.label}
                            className="flex items-center justify-center border-b border-gray-200 bg-gray-50/50"
                            style={{ height: row.height * ROW_HEIGHT }}
                        >
                            <span className="text-xs font-medium text-gray-400 -rotate-90 whitespace-nowrap tracking-widest uppercase">
                                {row.label}
                            </span>
                        </div>
                    ))}
                </div>

                {/* RGL Grid Container */}
                <div
                    className="relative"
                    ref={containerRef}
                    onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "move";
                    }}
                    onDrop={(e) => {
                        e.preventDefault();
                        const taskId = e.dataTransfer.getData("text/plain");
                        if (!taskId) return;

                        // Calculate which grid cell was dropped onto
                        const rect = e.currentTarget.getBoundingClientRect();
                        const relX = e.clientX - rect.left;
                        const relY = e.clientY - rect.top;

                        // Convert pixel position to grid units
                        const colWidth = width / GRID_COLS;
                        const x = Math.max(0, Math.min(GRID_COLS - 4, Math.floor(relX / colWidth)));
                        const y = Math.max(0, Math.floor(relY / ROW_HEIGHT));

                        // Snap x to a day boundary (multiples of 4)
                        const snappedX = Math.floor(x / 4) * 4;

                        const layoutItem: LayoutItem = {
                            i: taskId,
                            x: snappedX,
                            y,
                            w: 4,
                            h: 1,
                            minH: 1,
                            minW: 2,
                            maxW: 28,
                        };

                        onDropFromSidebar(taskId, layoutItem);
                    }}
                >
                    {/* Background grid lines — vertical day separators */}
                    <div
                        className="absolute inset-0 pointer-events-none grid grid-cols-7"
                        style={{ height: gridTotalH * ROW_HEIGHT }}
                    >
                        {DAY_LABELS.map((_, i) => (
                            <div
                                key={i}
                                className={`border-r border-gray-200 ${i === 0 ? "border-l" : ""}`}
                            />
                        ))}
                    </div>
                    {/* Background grid lines — horizontal row separators */}
                    <div className="absolute inset-0 pointer-events-none flex flex-col">
                        {template.rows.map((row, i) => (
                            <div
                                key={i}
                                className="border-b border-gray-200"
                                style={{ height: row.height * ROW_HEIGHT }}
                            />
                        ))}
                    </div>

                    {mounted && (
                        <GridLayout
                            className="layout"
                            width={width}
                            layout={layouts as Layout}
                            gridConfig={{
                                cols: GRID_COLS,
                                rowHeight: ROW_HEIGHT,
                                margin: [8, 4] as readonly [number, number],
                                containerPadding: [0, 0] as readonly [number, number],
                                maxRows: gridTotalH,
                            }}
                            dragConfig={{ enabled: true, bounded: false, threshold: 3 }}
                            resizeConfig={{
                                enabled: true,
                                handles: ["s", "e", "se"] as const,
                            }}
                            compactor={noCompactor}
                            autoSize={false}
                            style={{ minHeight: gridTotalH * ROW_HEIGHT }}
                            onLayoutChange={(layout) => {
                                onLayoutChange([...layout] as LayoutItem[]);
                            }}
                        >
                            {layouts.map((layoutItem) => {
                                const task = taskMap.get(layoutItem.i);
                                if (!task) return null;
                                return (
                                    <TaskCard
                                        key={layoutItem.i}
                                        task={task}
                                        onToggleComplete={onToggleComplete}
                                        onRemove={onRemoveTask}
                                        onMoveToBacklog={onMoveToBacklog}
                                        onDuplicate={onDuplicateTask}
                                    />
                                );
                            })}
                        </GridLayout>
                    )}
                </div>
            </div>
        </div>
    );
}
