"use client";

import React from "react";
import type { Template } from "@/types";
import { templates } from "@/lib/templates";

interface HeaderProps {
    activeTemplateId: string;
    onTemplateChange: (templateId: string) => void;
}

/**
 * Header — top bar with app branding and template selector.
 */
export default function Header({
    activeTemplateId,
    onTemplateChange,
}: HeaderProps) {
    return (
        <header className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white/80 backdrop-blur-lg shadow-sm">
            {/* Branding */}
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
                    <span className="text-lg">📋</span>
                </div>
                <div>
                    <h1 className="text-lg font-bold text-gray-900 tracking-tight">
                        DropPlan
                    </h1>
                    <p className="text-[11px] text-gray-400 -mt-0.5">
                        Planificador semanal
                    </p>
                </div>
            </div>

            {/* Template selector */}
            <div className="flex items-center gap-3">
                <label
                    htmlFor="template-select"
                    className="text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                    Plantilla
                </label>
                <select
                    id="template-select"
                    value={activeTemplateId}
                    onChange={(e) => onTemplateChange(e.target.value)}
                    className="
            bg-white border border-gray-300 rounded-lg
            px-3 py-1.5 text-sm text-gray-800
            focus:outline-none focus:ring-2 focus:ring-violet-500/50
            transition-colors cursor-pointer
            hover:bg-gray-50
          "
                >
                    {templates.map((t) => (
                        <option key={t.id} value={t.id} className="bg-white text-gray-800">
                            {t.name}
                        </option>
                    ))}
                </select>
            </div>
        </header>
    );
}
