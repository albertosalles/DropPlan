"use client";

import { useBoardState } from "@/hooks/useBoardState";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import WeeklyGrid from "@/components/board/WeeklyGrid";

/**
 * DropPlan — Main Page
 *
 * Assembles the three top-level sections:
 *   1. Header  — branding + template selector
 *   2. Sidebar — task creation form + backlog list
 *   3. Grid    — react-grid-layout weekly board
 *
 * All state flows through the `useBoardState` hook which
 * manages tasks, layouts, template selection, and IndexedDB
 * persistence.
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
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top header */}
      <Header
        activeTemplateId={activeTemplateId}
        onTemplateChange={setActiveTemplate}
      />

      {/* Main content: Sidebar + Grid */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          backlogTasks={backlogTasks}
          template={activeTemplate}
          onAddTask={addTask}
          onRemoveTask={removeTask}
          onToggleComplete={toggleComplete}
          onMoveToBoard={moveToBoard}
        />

        {/* Grid area with subtle background */}
        <main className="flex-1 overflow-auto bg-gradient-to-b from-gray-100 via-gray-50 to-white p-4">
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
      </div>
    </div>
  );
}
