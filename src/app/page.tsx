"use client";

import { useBoardState } from "@/hooks/useBoardState";
import Header from "@/components/layout/Header";
import BottomPanel from "@/components/layout/Sidebar";
import WeeklyGrid from "@/components/board/WeeklyGrid";

/**
 * DropPlan — Main Page
 *
 * Vertical layout:
 *   1. Header       — branding + template selector
 *   2. WeeklyGrid   — full-width weekly board (top area)
 *   3. BottomPanel   — task creation + backlog (bottom area)
 */
export default function HomePage() {
  const {
    boardTasks,
    backlogTasks,
    layouts,
    activeTemplateId,
    activeTemplate,
    isLoaded,
    addTask,
    removeTask,
    toggleComplete,
    onLayoutChange,
    setActiveTemplate,
    moveToBoard,
    moveToBacklog,
    dropFromSidebar,
    duplicateTask,
    clearAllTasks,
    moveAllToBacklog,
  } = useBoardState();

  // Wait for IndexedDB hydration before rendering
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-violet-300 border-t-violet-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-400">Cargando DropPlan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top header */}
      <Header
        activeTemplateId={activeTemplateId}
        onTemplateChange={setActiveTemplate}
      />

      {/* Grid area — full width, fixed height based on template */}
      <main className="bg-gradient-to-b from-gray-100 via-gray-50 to-white px-4 pt-4">
        <WeeklyGrid
          tasks={boardTasks}
          layouts={layouts}
          template={activeTemplate}
          onLayoutChange={onLayoutChange}
          onToggleComplete={toggleComplete}
          onRemoveTask={removeTask}
          onMoveToBacklog={moveToBacklog}
          onDropFromSidebar={dropFromSidebar}
          onDuplicateTask={duplicateTask}
        />
      </main>

      {/* Bottom panel — backlog + task creation */}
      <BottomPanel
        backlogTasks={backlogTasks}
        template={activeTemplate}
        onAddTask={addTask}
        onRemoveTask={removeTask}
        onToggleComplete={toggleComplete}
        onMoveToBoard={moveToBoard}
        onClearAll={clearAllTasks}
        onMoveAllToBacklog={moveAllToBacklog}
      />
    </div>
  );
}
