"use client";

import React from "react";
import type { Task } from "@/types";

// ─────────────────────────────────────────────────────────────
// Color mapping — semantic TaskColor → Tailwind classes (light mode)
// ─────────────────────────────────────────────────────────────
const COLOR_MAP: Record<
    Task["color"],
    { bg: string; border: string; text: string; ring: string }
> = {
    red: { bg: "bg-red-50", border: "border-red-300", text: "text-red-700", ring: "ring-red-300" },
    orange: { bg: "bg-orange-50", border: "border-orange-300", text: "text-orange-700", ring: "ring-orange-300" },
    amber: { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-700", ring: "ring-amber-300" },
    green: { bg: "bg-green-50", border: "border-green-300", text: "text-green-700", ring: "ring-green-300" },
    sky: { bg: "bg-sky-50", border: "border-sky-300", text: "text-sky-700", ring: "ring-sky-300" },
    indigo: { bg: "bg-indigo-50", border: "border-indigo-300", text: "text-indigo-700", ring: "ring-indigo-300" },
    violet: { bg: "bg-violet-50", border: "border-violet-300", text: "text-violet-700", ring: "ring-violet-300" },
    pink: { bg: "bg-pink-50", border: "border-pink-300", text: "text-pink-700", ring: "ring-pink-300" },
    slate: { bg: "bg-slate-100", border: "border-slate-300", text: "text-slate-700", ring: "ring-slate-300" },
};

interface TaskCardProps {
    task: Task;
    onToggleComplete: (taskId: string) => void;
    onRemove: (taskId: string) => void;
    onMoveToBacklog?: (taskId: string) => void;
    onDuplicate?: (taskId: string) => void;
}

/**
 * TaskCard — the draggable card rendered inside the RGL grid.
 *
 * Features:
 *   • Semantic color via Tailwind classes (light mode style).
 *   • Optional checkbox — when `task.hasCheckbox` is false, the
 *     card acts as a reminder with no toggle control.
 *   • Completed state → line-through title + reduced opacity.
 *   • Delete button to permanently remove the task.
 *   • "Back to backlog" button when on the board.
 */
const TaskCard = React.forwardRef<HTMLDivElement, TaskCardProps & React.HTMLAttributes<HTMLDivElement>>(
    ({ task, onToggleComplete, onRemove, onMoveToBacklog, onDuplicate, style, className, children, ...rest }, ref) => {
        const colors = COLOR_MAP[task.color];

        return (
            <div
                ref={ref}
                style={style}
                className={`
          ${className ?? ""}
          h-full w-full
          group relative flex flex-col justify-between
          rounded-xl border backdrop-blur-sm
          ${colors.bg} ${colors.border}
          shadow-sm shadow-gray-200/50
          transition-all duration-200
          hover:shadow-md
          ${task.completed ? "opacity-50" : ""}
          cursor-grab active:cursor-grabbing
          overflow-hidden
        `}
                {...rest}
            >
                {/* Checkbox – small corner overlay */}
                {task.hasCheckbox && (
                    <button
                        className={`
                            absolute top-1.5 left-1.5 z-10 w-4 h-4 rounded border
                            transition-colors duration-150
                            ${task.completed
                                ? `${colors.bg} ${colors.border} ${colors.text}`
                                : `border-gray-300/60 hover:border-gray-500 bg-white/50`
                            }
                        `}
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleComplete(task.id);
                        }}
                        title={task.completed ? "Marcar como pendiente" : "Marcar como completada"}
                    >
                        {task.completed && (
                            <svg className="w-full h-full" viewBox="0 0 16 16" fill="currentColor">
                                <path d="M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z" />
                            </svg>
                        )}
                    </button>
                )}

                {/* Reminder pin – small corner indicator */}
                {!task.hasCheckbox && (
                    <span className={`absolute top-1 left-1.5 z-10 text-[10px] ${colors.text}`} title="Recordatorio">
                        📌
                    </span>
                )}

                {/* Title – centered, large and bold */}
                <div className="flex items-center justify-center h-full w-full px-2 py-1">
                    <span
                        className={`
                            text-base font-medium leading-snug text-center
                            ${colors.text}
                            ${task.completed ? "line-through" : ""}
                        `}
                    >
                        {task.title}
                    </span>
                </div>

                {/* Action buttons — visible on hover */}
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {onDuplicate && (
                        <button
                            className="w-5 h-5 rounded bg-gray-200/80 hover:bg-indigo-100 text-gray-500 hover:text-indigo-600 text-xs flex items-center justify-center transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                onDuplicate(task.id);
                            }}
                            title="Duplicar tarea"
                        >
                            ⧉
                        </button>
                    )}
                    {onMoveToBacklog && (
                        <button
                            className="w-5 h-5 rounded bg-gray-200/80 hover:bg-gray-300 text-gray-500 hover:text-gray-800 text-xs flex items-center justify-center transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                onMoveToBacklog(task.id);
                            }}
                            title="Mover a backlog"
                        >
                            ↩
                        </button>
                    )}
                    <button
                        className="w-5 h-5 rounded bg-gray-200/80 hover:bg-red-100 text-gray-500 hover:text-red-600 text-xs flex items-center justify-center transition-colors"
                        onClick={(e) => {
                            e.stopPropagation();
                            onRemove(task.id);
                        }}
                        title="Eliminar tarea"
                    >
                        ✕
                    </button>
                </div>

                {/* Color accent strip at the bottom */}
                <div className={`h-0.5 w-full ${colors.bg.replace("/50", "")} ${colors.border}`} />

                {/* react-grid-layout resize handle injector */}
                {children}
            </div>
        );
    }
);

TaskCard.displayName = "TaskCard";
export default TaskCard;
