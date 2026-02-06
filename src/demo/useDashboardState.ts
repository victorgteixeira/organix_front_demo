// Estado em memória: CRUD local de board, colunas e tarefas. Sem backend.
import { useState, useCallback } from "react";
import type { Board, Column, Task } from "./types";

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useDashboardState(initialBoard: Board) {
  const [board, setBoard] = useState<Board>(initialBoard);

  const createTask = useCallback(
    (columnId: string, data: { title: string; description?: string; assignee?: string; priority?: Task["priority"]; dueDate?: string }) => {
      const task: Task = {
        id: generateId("task"),
        title: data.title,
        description: data.description ?? "",
        assignee: data.assignee ?? "Demo",
        priority: data.priority,
        dueDate: data.dueDate,
      };
      setBoard((b) => ({
        ...b,
        columns: b.columns.map((col) =>
          col.id === columnId ? { ...col, tasks: [...col.tasks, task] } : col
        ),
      }));
      return task;
    },
    []
  );

  const updateTask = useCallback((taskId: string, data: Partial<Task>) => {
    setBoard((b) => ({
      ...b,
      columns: b.columns.map((col) => ({
        ...col,
        tasks: col.tasks.map((t) => (t.id === taskId ? { ...t, ...data } : t)),
      })),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setBoard((b) => ({
      ...b,
      columns: b.columns.map((col) => ({
        ...col,
        tasks: col.tasks.filter((t) => t.id !== taskId),
      })),
    }));
  }, []);

  const moveTask = useCallback(
    (taskId: string, targetColumnId: string, targetIndex: number) => {
      setBoard((b) => {
        let task: Task | null = null;
        const columnsWithoutTask = b.columns.map((col) => {
          const idx = col.tasks.findIndex((t) => t.id === taskId);
          if (idx >= 0) {
            task = col.tasks[idx];
            return { ...col, tasks: col.tasks.filter((_, i) => i !== idx) };
          }
          return col;
        });
        if (!task) return b;
        const newColumns = columnsWithoutTask.map((col) => {
          if (col.id === targetColumnId && task) {
            const tasks = [...col.tasks];
            tasks.splice(targetIndex, 0, task);
            return { ...col, tasks };
          }
          return col;
        });
        return { ...b, columns: newColumns };
      });
    },
    []
  );

  const reorderColumns = useCallback((reordered: { id: string; position: number }[]) => {
    setBoard((b) => {
      const map = new Map(reordered.map((r) => [r.id, r.position]));
      const sorted = [...b.columns].sort((a, b) => {
        const posA = map.get(a.id) ?? a.position;
        const posB = map.get(b.id) ?? b.position;
        return posA - posB;
      });
      return { ...b, columns: sorted.map((c, i) => ({ ...c, position: i })) };
    });
  }, []);

  const createColumn = useCallback((data: { name: string; color?: string }) => {
    const col: Column = {
      id: generateId("col"),
      name: data.name,
      color: data.color ?? "#6366f1",
      position: board.columns.length,
      tasks: [],
    };
    setBoard((b) => ({ ...b, columns: [...b.columns, col] }));
    return col;
  }, [board.columns.length]);

  const updateColumn = useCallback((columnId: string, data: { name?: string; color?: string }) => {
    setBoard((b) => ({
      ...b,
      columns: b.columns.map((c) =>
        c.id === columnId ? { ...c, ...data } : c
      ),
    }));
  }, []);

  const deleteColumn = useCallback((columnId: string) => {
    setBoard((b) => ({
      ...b,
      columns: b.columns.filter((c) => c.id !== columnId),
    }));
  }, []);

  return {
    board,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    reorderColumns,
    createColumn,
    updateColumn,
    deleteColumn,
  };
}
