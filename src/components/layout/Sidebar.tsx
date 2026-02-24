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

interface BottomPanelProps {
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
    onClearAll: () => void;
    onMoveAllToBacklog: () => void;
}

/**
 * BottomPanel — horizontal backlog panel + task creation form at the bottom.
 */
export default function BottomPanel({
    backlogTasks,
    template,
    onAddTask,
    onRemoveTask,
    onToggleComplete,
    onMoveToBoard,
    onClearAll,
    onMoveAllToBacklog,
}: BottomPanelProps) {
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
        <div className="border-t border-gray-200 bg-white/90 backdrop-blur-lg">
            {/* ── Top bar: form + actions ─────────────────────── */}
            <div className="px-4 py-3 border-b border-gray-100">
                <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-3 flex-wrap"
                >
                    {/* Title input */}
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Nueva tarea..."
                        className="
                            bg-gray-50 border border-gray-300 rounded-lg
                            px-3 py-1.5 text-sm text-gray-800 placeholder-gray-400
                            focus:outline-none focus:ring-2 focus:ring-violet-500/50
                            transition-colors w-48
                        "
                    />

                    {/* Color picker */}
                    <div className="flex items-center gap-1">
                        {COLORS.map((c) => (
                            <button
                                key={c.value}
                                type="button"
                                onClick={() => setColor(c.value)}
                                className={`
                                    w-5 h-5 rounded-full ${c.dot} transition-all duration-150
                                    ${color === c.value
                                        ? "ring-2 ring-gray-700 ring-offset-1 ring-offset-white scale-110"
                                        : "hover:scale-110 opacity-50 hover:opacity-100"
                                    }
                                `}
                                title={c.label}
                            />
                        ))}
                    </div>

                    {/* Checkbox toggle */}
                    <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={hasCheckbox}
                            onChange={(e) => setHasCheckbox(e.target.checked)}
                            className="accent-violet-500 w-3.5 h-3.5"
                        />
                        <span className="text-xs text-gray-500">
                            {hasCheckbox ? "Completable" : "Recordatorio"}
                        </span>
                    </label>

                    {/* Destination picker */}
                    <select
                        value={addToDay === "backlog" ? "backlog" : addToDay}
                        onChange={(e) => {
                            const v = e.target.value;
                            setAddToDay(v === "backlog" ? "backlog" : parseInt(v, 10));
                        }}
                        className="
                            bg-gray-50 border border-gray-300 rounded-lg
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
                                bg-gray-50 border border-gray-300 rounded-lg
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

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={!title.trim()}
                        className="
                            px-4 py-1.5 rounded-lg text-sm font-medium
                            bg-gradient-to-r from-violet-600 to-indigo-600
                            text-white shadow-md shadow-violet-500/25
                            hover:shadow-violet-500/40 hover:from-violet-500 hover:to-indigo-500
                            disabled:opacity-30 disabled:cursor-not-allowed
                            transition-all duration-200
                            active:scale-[0.98]
                        "
                    >
                        Añadir
                    </button>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Board action buttons */}
                    <button
                        type="button"
                        onClick={onMoveAllToBacklog}
                        className="
                            px-3 py-1.5 rounded-lg text-xs font-medium
                            bg-amber-50 border border-amber-200 text-amber-700
                            hover:bg-amber-100 transition-colors
                        "
                        title="Mover todas las tareas del tablero al backlog"
                    >
                        ↩ Vaciar tablero
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            if (window.confirm("¿Eliminar todas las tareas? Esta acción no se puede deshacer.")) {
                                onClearAll();
                            }
                        }}
                        className="
                            px-3 py-1.5 rounded-lg text-xs font-medium
                            bg-red-50 border border-red-200 text-red-600
                            hover:bg-red-100 transition-colors
                        "
                        title="Eliminar todas las tareas permanentemente"
                    >
                        🗑 Limpiar todo
                    </button>
                </form>
            </div>

            {/* ── Backlog cards (horizontal scroll) ──────────── */}
            <div className="px-4 py-3">
                {backlogTasks.length === 0 ? (
                    <p className="text-xs text-gray-400 italic py-1">
                        Sin tareas en backlog — crea una arriba o arrastra del tablero
                    </p>
                ) : (
                    <div className="flex flex-wrap gap-2">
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
        </div>
    );
}

// ─────────────────────────────────────────────────────────────
// BacklogCard — a compact card representation in the bottom panel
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

const COLOR_BG: Record<TaskColor, { bg: string; border: string; text: string }> = {
    red: { bg: "bg-red-50", border: "border-red-200", text: "text-red-700" },
    orange: { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700" },
    amber: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" },
    green: { bg: "bg-green-50", border: "border-green-200", text: "text-green-700" },
    sky: { bg: "bg-sky-50", border: "border-sky-200", text: "text-sky-700" },
    indigo: { bg: "bg-indigo-50", border: "border-indigo-200", text: "text-indigo-700" },
    violet: { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700" },
    pink: { bg: "bg-pink-50", border: "border-pink-200", text: "text-pink-700" },
    slate: { bg: "bg-slate-100", border: "border-slate-200", text: "text-slate-700" },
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
    const colorStyle = COLOR_BG[task.color];

    return (
        <div
            className={`flex-shrink-0 w-44 ${colorStyle.bg} border ${colorStyle.border} rounded-lg p-2 hover:brightness-95 transition-all cursor-grab active:cursor-grabbing`}
            draggable
            onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", task.id);
                e.dataTransfer.effectAllowed = "move";
            }}
        >
            <div className="flex items-start gap-1.5">
                <div className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${COLOR_DOT[task.color]}`} />
                <div className="flex-1 min-w-0">
                    <p
                        className={`text-xs font-semibold ${colorStyle.text} leading-tight truncate ${task.completed ? "line-through opacity-50" : ""
                            }`}
                    >
                        {task.title}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                        {task.hasCheckbox && (
                            <button
                                onClick={() => onToggle(task.id)}
                                className="text-[9px] text-gray-400 hover:text-green-600 transition-colors"
                            >
                                {task.completed ? "↩" : "✓"}
                            </button>
                        )}
                        <button
                            onClick={() => setShowDayPicker(!showDayPicker)}
                            className="text-[9px] text-gray-400 hover:text-violet-600 transition-colors"
                        >
                            📌
                        </button>
                        <button
                            onClick={() => onRemove(task.id)}
                            className="text-[9px] text-gray-400 hover:text-red-500 transition-colors ml-auto"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick day picker */}
            {showDayPicker && (
                <div className="mt-1.5 grid grid-cols-7 gap-0.5">
                    {DAY_LABELS.map((day, dayIdx) => (
                        <div key={dayIdx} className="space-y-0.5">
                            <div className="text-[7px] text-gray-400 text-center truncate">
                                {day.slice(0, 2)}
                            </div>
                            {template.rows.map((row, rowIdx) => (
                                <button
                                    key={rowIdx}
                                    onClick={() => {
                                        onMoveToBoard(task.id, dayIdx, rowIdx);
                                        setShowDayPicker(false);
                                    }}
                                    className="w-full h-3 rounded bg-gray-200 hover:bg-violet-500/40 transition-colors text-[6px] text-gray-500 hover:text-white truncate"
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
