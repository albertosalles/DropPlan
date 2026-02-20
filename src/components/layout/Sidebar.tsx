"use client";

import React, { useState } from "react";
import type { Task, TaskColor, Template } from "@/types";
import { DAY_LABELS } from "@/lib/gridHelpers";

// ─────────────────────────────────────────────────────────────
// Available colors for the color picker
// ─────────────────────────────────────────────────────────────
const COLORS: { value: TaskColor; label: string; dot: string }[] = [
    { value: "red", label: "Rojo", dot: "bg-red-500" },
    { value: "orange", label: "Naranja", dot: "bg-orange-500" },
    { value: "amber", label: "Ámbar", dot: "bg-amber-500" },
    { value: "green", label: "Verde", dot: "bg-green-500" },
    { value: "sky", label: "Celeste", dot: "bg-sky-500" },
    { value: "indigo", label: "Índigo", dot: "bg-indigo-500" },
    { value: "violet", label: "Violeta", dot: "bg-violet-500" },
    { value: "pink", label: "Rosa", dot: "bg-pink-500" },
    { value: "slate", label: "Gris", dot: "bg-slate-500" },
];

interface SidebarProps {
    backlogTasks: Task[];
    template: Template;
    onAddTask: (
        title: string,
        color: TaskColor,
        hasCheckbox: boolean,
        dayIndex?: number,
        rowIndex?: number
    ) => void;
    onRemoveTask: (taskId: string) => void;
    onToggleComplete: (taskId: string) => void;
    onMoveToBoard: (taskId: string, dayIndex: number, rowIndex: number) => void;
}

/**
 * Sidebar — backlog panel + task creation form.
 */
export default function Sidebar({
    backlogTasks,
    template,
    onAddTask,
    onRemoveTask,
    onToggleComplete,
    onMoveToBoard,
}: SidebarProps) {
    const [title, setTitle] = useState("");
    const [color, setColor] = useState<TaskColor>("sky");
    const [hasCheckbox, setHasCheckbox] = useState(true);
    const [addToDay, setAddToDay] = useState<number | "backlog">("backlog");
    const [addToRow, setAddToRow] = useState(0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        if (addToDay === "backlog") {
            onAddTask(title.trim(), color, hasCheckbox);
        } else {
            onAddTask(title.trim(), color, hasCheckbox, addToDay, addToRow);
        }

        setTitle("");
    };

    return (
        <aside className="w-72 flex-shrink-0 flex flex-col border-r border-gray-200 bg-white/80 backdrop-blur-lg overflow-y-auto">
            {/* ── New Task Form ───────────────────────────────── */}
            <div className="p-4 border-b border-gray-200">
                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
                    Nueva tarea
                </h2>
                <form onSubmit={handleSubmit} className="space-y-3">
                    {/* Title input */}
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Título de la tarea..."
                        className="
              w-full bg-gray-50 border border-gray-300 rounded-lg
              px-3 py-2 text-sm text-gray-800 placeholder-gray-400
              focus:outline-none focus:ring-2 focus:ring-violet-500/50
              transition-colors
            "
                    />

                    {/* Color picker */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {COLORS.map((c) => (
                            <button
                                key={c.value}
                                type="button"
                                onClick={() => setColor(c.value)}
                                className={`
                  w-6 h-6 rounded-full ${c.dot} transition-all duration-150
                  ${color === c.value
                                        ? "ring-2 ring-gray-700 ring-offset-2 ring-offset-white scale-110"
                                        : "hover:scale-110 opacity-60 hover:opacity-100"
                                    }
                `}
                                title={c.label}
                            />
                        ))}
                    </div>

                    {/* Checkbox toggle */}
                    <label className="flex items-center gap-2 cursor-pointer group">
                        <input
                            type="checkbox"
                            checked={hasCheckbox}
                            onChange={(e) => setHasCheckbox(e.target.checked)}
                            className="accent-violet-500 w-3.5 h-3.5"
                        />
                        <span className="text-xs text-gray-500 group-hover:text-gray-700 transition-colors">
                            {hasCheckbox ? "Tarea completable" : "Solo recordatorio"}
                        </span>
                    </label>

                    {/* Destination picker */}
                    <div className="flex gap-2">
                        <select
                            value={addToDay === "backlog" ? "backlog" : addToDay}
                            onChange={(e) => {
                                const v = e.target.value;
                                setAddToDay(v === "backlog" ? "backlog" : parseInt(v, 10));
                            }}
                            className="
                flex-1 bg-gray-50 border border-gray-300 rounded-lg
                px-2 py-1.5 text-xs text-gray-800
                focus:outline-none focus:ring-2 focus:ring-violet-500/50
                cursor-pointer
              "
                        >
                            <option value="backlog" className="bg-white">
                                📁 Backlog
                            </option>
                            {DAY_LABELS.map((d, i) => (
                                <option key={i} value={i} className="bg-white">
                                    {d}
                                </option>
                            ))}
                        </select>

                        {addToDay !== "backlog" && (
                            <select
                                value={addToRow}
                                onChange={(e) => setAddToRow(parseInt(e.target.value, 10))}
                                className="
                  flex-1 bg-gray-50 border border-gray-300 rounded-lg
                  px-2 py-1.5 text-xs text-gray-800
                  focus:outline-none focus:ring-2 focus:ring-violet-500/50
                  cursor-pointer
                "
                            >
                                {template.rows.map((r, i) => (
                                    <option key={i} value={i} className="bg-white">
                                        {r.label}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={!title.trim()}
                        className="
              w-full py-2 rounded-lg text-sm font-medium
              bg-gradient-to-r from-violet-600 to-indigo-600
              text-white shadow-lg shadow-violet-500/25
              hover:shadow-violet-500/40 hover:from-violet-500 hover:to-indigo-500
              disabled:opacity-30 disabled:cursor-not-allowed
              transition-all duration-200
              active:scale-[0.98]
            "
                    >
                        Añadir tarea
                    </button>
                </form>
            </div>

            {/* ── Backlog List ────────────────────────────────── */}
            <div className="flex-1 p-4 overflow-y-auto">
                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
                    Backlog ({backlogTasks.length})
                </h2>
                {backlogTasks.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">
                        Sin tareas pendientes
                    </p>
                ) : (
                    <div className="space-y-2">
                        {backlogTasks.map((task) => (
                            <BacklogCard
                                key={task.id}
                                task={task}
                                template={template}
                                onRemove={onRemoveTask}
                                onToggle={onToggleComplete}
                                onMoveToBoard={onMoveToBoard}
                            />
                        ))}
                    </div>
                )}
            </div>
        </aside>
    );
}

// ─────────────────────────────────────────────────────────────
// BacklogCard — a compact card representation in the sidebar
// ─────────────────────────────────────────────────────────────

const COLOR_DOT: Record<TaskColor, string> = {
    red: "bg-red-500",
    orange: "bg-orange-500",
    amber: "bg-amber-500",
    green: "bg-green-500",
    sky: "bg-sky-500",
    indigo: "bg-indigo-500",
    violet: "bg-violet-500",
    pink: "bg-pink-500",
    slate: "bg-slate-500",
};

function BacklogCard({
    task,
    template,
    onRemove,
    onToggle,
    onMoveToBoard,
}: {
    task: Task;
    template: Template;
    onRemove: (id: string) => void;
    onToggle: (id: string) => void;
    onMoveToBoard: (id: string, dayIndex: number, rowIndex: number) => void;
}) {
    const [showDayPicker, setShowDayPicker] = useState(false);

    return (
        <div
            className="group bg-gray-50 border border-gray-200 rounded-lg p-2.5 hover:bg-gray-100 transition-colors cursor-grab active:cursor-grabbing"
            draggable
            onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", task.id);
                e.dataTransfer.effectAllowed = "move";
            }}
        >
            <div className="flex items-start gap-2">
                <div className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${COLOR_DOT[task.color]}`} />
                <div className="flex-1 min-w-0">
                    <p
                        className={`text-sm text-gray-700 leading-tight truncate ${task.completed ? "line-through opacity-50" : ""
                            }`}
                    >
                        {task.title}
                    </p>
                    <div className="flex items-center gap-1 mt-1.5">
                        {task.hasCheckbox && (
                            <button
                                onClick={() => onToggle(task.id)}
                                className="text-[10px] text-gray-400 hover:text-green-600 transition-colors"
                            >
                                {task.completed ? "↩ Deshacer" : "✓ Completar"}
                            </button>
                        )}
                        <button
                            onClick={() => setShowDayPicker(!showDayPicker)}
                            className="text-[10px] text-gray-400 hover:text-violet-600 transition-colors"
                        >
                            📌 Colocar
                        </button>
                        <button
                            onClick={() => onRemove(task.id)}
                            className="text-[10px] text-gray-400 hover:text-red-500 transition-colors ml-auto"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick day picker */}
            {showDayPicker && (
                <div className="mt-2 grid grid-cols-7 gap-1">
                    {DAY_LABELS.map((day, dayIdx) => (
                        <div key={dayIdx} className="space-y-0.5">
                            <div className="text-[8px] text-gray-400 text-center truncate">
                                {day.slice(0, 3)}
                            </div>
                            {template.rows.map((row, rowIdx) => (
                                <button
                                    key={rowIdx}
                                    onClick={() => {
                                        onMoveToBoard(task.id, dayIdx, rowIdx);
                                        setShowDayPicker(false);
                                    }}
                                    className="w-full h-4 rounded bg-gray-200 hover:bg-violet-500/40 transition-colors text-[7px] text-gray-500 hover:text-white truncate"
                                    title={`${day} — ${row.label}`}
                                >
                                    {row.label.charAt(0)}
                                </button>
                            ))}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
