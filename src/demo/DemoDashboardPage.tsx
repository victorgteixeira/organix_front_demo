// Página principal: Kanban com quadro, barra superior, modais e estado em memória
import React, { useCallback, useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { KanbanBoardDemo } from "./KanbanBoardDemo";
import { BoardTopBarDemo } from "./BoardTopBarDemo";
import { CreateTaskModalDemo } from "./CreateTaskModalDemo";
import { EditTaskModalDemo } from "./EditTaskModalDemo";
import { CreateColumnModalDemo } from "./CreateColumnModalDemo";
import { EditColumnModalDemo } from "./EditColumnModalDemo";
import { useDashboardState } from "./useDashboardState";
import { MOCK_DASHBOARD_BOARD } from "./mockDashboardData";
import type { Task } from "./types";

type Priority = "low" | "medium" | "high";

const getDefaultForm = () => ({
  title: "",
  description: "",
  assignee: "",
  priority: "medium" as Priority,
  dueDate: "",
});

const COMPACT_KEY = "kanban:compactMode";

export const DemoDashboardPage: React.FC = () => {
  const {
    board,
    createTask,
    updateTask,
    moveTask,
    reorderColumns,
    createColumn,
    updateColumn,
    deleteColumn,
  } = useDashboardState(MOCK_DASHBOARD_BOARD);

  const [wrapMode, setWrapMode] = useState(false);
  const [compactMode, setCompactMode] = useState(() => {
    try {
      return localStorage.getItem(COMPACT_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [showOnlyCols, setShowOnlyCols] = useState<string[]>([]);
  const [collapsedCols, setCollapsedCols] = useState<Record<string, boolean>>({});
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showEditTask, setShowEditTask] = useState(false);
  const [showCreateColumn, setShowCreateColumn] = useState(false);
  const [showEditColumn, setShowEditColumn] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedColumn, setSelectedColumn] = useState<{ id: string; name: string; color?: string; position: number } | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(board.columns[0]?.id ?? null);
  const [taskForm, setTaskForm] = useState(getDefaultForm);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [isSavingTask, setIsSavingTask] = useState(false);

  useEffect(() => {
    localStorage.setItem(COMPACT_KEY, compactMode ? "1" : "0");
  }, [compactMode]);

  useEffect(() => {
    if (board.columns.length > 0 && !activeColumnId) {
      setActiveColumnId(board.columns[0].id);
    }
  }, [board.columns, activeColumnId]);

  const boardHasColumns = board.columns.length > 0;
  const isEmptyBoard = boardHasColumns && board.columns.every((c) => c.tasks.length === 0);

  const toggleCollapsed = useCallback((id: string) => {
    setCollapsedCols((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const openCreateTask = useCallback(() => {
    const first = board.columns[0]?.id;
    setActiveColumnId(first ?? null);
    setTaskForm(getDefaultForm());
    setShowCreateTask(true);
  }, [board.columns]);

  const handleCreateTask = useCallback(() => {
    if (!taskForm.title.trim() || !activeColumnId) return;
    setIsCreatingTask(true);
    createTask(activeColumnId, {
      title: taskForm.title.trim(),
      description: taskForm.description || undefined,
      assignee: taskForm.assignee || undefined,
      priority: taskForm.priority,
      dueDate: taskForm.dueDate || undefined,
    });
    setIsCreatingTask(false);
    setShowCreateTask(false);
    setTaskForm(getDefaultForm());
  }, [taskForm, activeColumnId, createTask]);

  const openEditTask = useCallback((task: Task, columnId: string) => {
    setSelectedTask(task);
    setActiveColumnId(columnId);
    setTaskForm({
      title: task.title,
      description: task.description || "",
      assignee: task.assignee || "",
      priority: (task.priority as Priority) ?? "medium",
      dueDate: task.dueDate || "",
    });
    setShowEditTask(true);
  }, []);

  const handleSaveEditTask = useCallback(() => {
    if (!selectedTask || !taskForm.title.trim()) return;
    setIsSavingTask(true);
    updateTask(selectedTask.id, {
      title: taskForm.title.trim(),
      description: taskForm.description || undefined,
      assignee: taskForm.assignee || undefined,
      priority: taskForm.priority,
      dueDate: taskForm.dueDate || undefined,
    });
    setIsSavingTask(false);
    setShowEditTask(false);
    setSelectedTask(null);
  }, [selectedTask, taskForm, updateTask]);

  const openEditColumn = useCallback((col: { id: string; name: string; color?: string; position: number }) => {
    setSelectedColumn(col);
    setShowEditColumn(true);
  }, []);

  const handleCreateColumn = useCallback(
    (data: { name: string; color?: string }) => {
      createColumn(data);
      setShowCreateColumn(false);
    },
    [createColumn]
  );

  const handleUpdateColumn = useCallback(
    (columnId: string, data: { name?: string; color?: string }) => {
      updateColumn(columnId, data);
      setShowEditColumn(false);
      setSelectedColumn(null);
    },
    [updateColumn]
  );

  const handleDeleteColumn = useCallback(
    (columnId: string) => {
      deleteColumn(columnId);
      setShowEditColumn(false);
      setSelectedColumn(null);
    },
    [deleteColumn]
  );

  return (
    <div className="h-[100dvh] flex flex-col overflow-hidden bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-950/55 backdrop-blur-md">
        <div className="py-2">
          <BoardTopBarDemo
            board={board}
            wrapMode={wrapMode}
            compactMode={compactMode}
            showOnlyCols={showOnlyCols}
            showMobileFilters={showMobileFilters}
            onCreateTask={openCreateTask}
            onCreateTaskDisabled={!boardHasColumns}
            onWrapModeChange={setWrapMode}
            onCompactModeChange={setCompactMode}
            onShowOnlyColsChange={setShowOnlyCols}
            onShowMobileFiltersChange={setShowMobileFilters}
          />
        </div>
      </div>

      <div className="flex-1 min-h-0">
        <div className="w-full h-full min-h-0 px-4 sm:px-6 lg:px-8 py-5">
          {isEmptyBoard && boardHasColumns ? (
            <div className="h-full flex items-center justify-center">
              <div className="max-w-md w-full px-6 text-center">
                <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-indigo-100 dark:bg-indigo-500/15 ring-1 ring-indigo-200 flex items-center justify-center">
                  <Plus className="h-7 w-7 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Nothing here yet</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Create your first task to start organizing this board.
                </p>
                <button
                  type="button"
                  onClick={openCreateTask}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <Plus className="h-5 w-5" />
                  Create first task
                </button>
              </div>
            </div>
          ) : !boardHasColumns ? (
            <div className="h-full flex items-center justify-center">
              <div className="max-w-md w-full px-6 text-center">
                <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-indigo-100 dark:bg-indigo-500/15 ring-1 ring-indigo-200 flex items-center justify-center">
                  <Plus className="h-7 w-7 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Board has no columns</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Create a column to start organizing your tasks.
                </p>
                <button
                  type="button"
                  onClick={() => setShowCreateColumn(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  <Plus className="h-5 w-5" />
                  Create first column
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-0 overflow-hidden">
              <KanbanBoardDemo
                board={board}
                wrapMode={wrapMode}
                compactMode={compactMode}
                showOnlyCols={showOnlyCols}
                collapsedCols={collapsedCols}
                onToggleCollapsed={toggleCollapsed}
                onOpenEditTask={openEditTask}
                onOpenCreateColumn={() => setShowCreateColumn(true)}
                onOpenEditColumn={openEditColumn}
                onReorderColumns={reorderColumns}
                onMoveTask={moveTask}
              />
            </div>
          )}
        </div>
      </div>

      {showCreateTask && (
        <CreateTaskModalDemo
          board={board}
          activeColumnId={activeColumnId}
          form={taskForm}
          onFormChange={setTaskForm}
          onActiveColumnChange={(id) => setActiveColumnId(id)}
          onClose={() => setShowCreateTask(false)}
          onSubmit={handleCreateTask}
          isCreating={isCreatingTask}
        />
      )}

      {showEditTask && selectedTask && (
        <EditTaskModalDemo
          task={selectedTask}
          form={taskForm}
          onFormChange={setTaskForm}
          onClose={() => {
            setShowEditTask(false);
            setSelectedTask(null);
          }}
          onSubmit={handleSaveEditTask}
          isSaving={isSavingTask}
        />
      )}

      <CreateColumnModalDemo
        isOpen={showCreateColumn}
        onClose={() => setShowCreateColumn(false)}
        onSubmit={handleCreateColumn}
      />

      {showEditColumn && selectedColumn && (
        <EditColumnModalDemo
          isOpen={showEditColumn}
          column={selectedColumn}
          onClose={() => {
            setShowEditColumn(false);
            setSelectedColumn(null);
          }}
          onUpdate={handleUpdateColumn}
          onDelete={handleDeleteColumn}
        />
      )}
    </div>
  );
};
