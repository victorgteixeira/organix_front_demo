// Quadro Kanban com drag-and-drop (@hello-pangea/dnd). Reordena tarefas e colunas.
import { useRef, useState, useMemo, useCallback, useEffect, type FC, type MutableRefObject, type ReactElement } from "react";
import { createPortal } from "react-dom";
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
  type DraggableProvided,
  type DraggableStateSnapshot,
} from "@hello-pangea/dnd";
import {
  Plus,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Settings,
  GripVertical,
} from "lucide-react";
import type { Board, Task } from "./types";

interface KanbanBoardDemoProps {
  board: Board;
  wrapMode: boolean;
  compactMode: boolean;
  showOnlyCols: string[];
  collapsedCols: Record<string, boolean>;
  onToggleCollapsed: (columnId: string) => void;
  onOpenEditTask: (task: Task, columnId: string) => void;
  onOpenCreateColumn?: () => void;
  onOpenEditColumn?: (column: { id: string; name: string; color?: string; position: number }) => void;
  onReorderColumns?: (updates: { id: string; position: number }[]) => void;
  onMoveTask?: (taskId: string, targetColumnId: string, targetIndex: number) => void;
}

function formatDueShort(dateStr: string): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { day: "2-digit", month: "2-digit" });
}

function isOverdueDate(dateStr: string): boolean {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return dueDay < today;
}

function getAvatarColor(initial: string): string {
  const colors = ["bg-blue-500", "bg-green-500", "bg-purple-500", "bg-pink-500", "bg-orange-500", "bg-teal-500"];
  const index = initial.charCodeAt(0) % colors.length;
  return colors[index];
}

function DraggableInPortal({
  children,
  ...props
}: {
  draggableId: string;
  index: number;
  children: (provided: DraggableProvided, snapshot: DraggableStateSnapshot) => ReactElement;
}) {
  return (
    <Draggable {...props}>
      {(provided, snapshot) => {
        const child = children(provided, snapshot);
        if (snapshot.isDragging) return createPortal(child, document.body);
        return child;
      }}
    </Draggable>
  );
}

export const KanbanBoardDemo: FC<KanbanBoardDemoProps> = ({
  board,
  wrapMode,
  compactMode,
  showOnlyCols,
  collapsedCols,
  onToggleCollapsed,
  onOpenEditTask,
  onOpenCreateColumn,
  onOpenEditColumn,
  onReorderColumns,
  onMoveTask,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const visibleColumns = useMemo(
    () =>
      board.columns.filter((c) => showOnlyCols.length === 0 || showOnlyCols.includes(c.id)),
    [board.columns, showOnlyCols]
  );

  const scrollByCols = useCallback((dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = 280 * 2;
    el.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
  }, []);

  const handleDragEnd = useCallback(
    (result: DropResult) => {
      const { source, destination, type } = result;
      if (!destination) return;
      if (source.droppableId === destination.droppableId && source.index === destination.index) return;

      if (type === "COLUMN" && onReorderColumns) {
        const reordered = Array.from(visibleColumns);
        const [moved] = reordered.splice(source.index, 1);
        reordered.splice(destination.index, 0, moved);
        onReorderColumns(reordered.map((c, i) => ({ id: c.id, position: i })));
        return;
      }

      if (type === "TASK" && onMoveTask) {
        const taskId = visibleColumns.find((c) => c.id === source.droppableId)?.tasks[source.index]?.id;
        if (!taskId) return;
        onMoveTask(taskId, destination.droppableId, destination.index);
      }
    },
    [visibleColumns, onReorderColumns, onMoveTask]
  );

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScroll = () => {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setAtStart(scrollLeft <= 8);
      setAtEnd(scrollLeft + clientWidth >= scrollWidth - 8);
    };
    el.addEventListener("scroll", onScroll);
    onScroll();
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <main className="h-full w-full flex flex-col min-h-0">
      <div className="flex-1 min-h-0 relative w-full p-0 overflow-visible">
        {!wrapMode && (
          <div className="absolute right-2 sm:right-3 top-2 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCols("left")}
              disabled={atStart}
              className={`h-8 w-8 grid place-items-center rounded-lg border border-slate-200/70 dark:border-slate-700/50
                bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm shadow-sm
                ${atStart ? "opacity-40 cursor-not-allowed" : "hover:bg-white dark:hover:bg-slate-800/70"}`}
              aria-label="Scroll columns left"
            >
              <ChevronLeft className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCols("right")}
              disabled={atEnd}
              className={`h-8 w-8 grid place-items-center rounded-lg border border-slate-200/70 dark:border-slate-700/50
                bg-white/80 dark:bg-slate-900/60 backdrop-blur-sm shadow-sm
                ${atEnd ? "opacity-40 cursor-not-allowed" : "hover:bg-white dark:hover:bg-slate-800/70"}`}
              aria-label="Scroll columns right"
            >
              <ChevronRight className="h-4 w-4 text-slate-600 dark:text-slate-300" />
            </button>
          </div>
        )}

        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="board-columns" direction="horizontal" type="COLUMN">
            {(provided) => (
              <div
                ref={(el) => {
                  provided.innerRef(el);
                  (scrollerRef as MutableRefObject<HTMLDivElement | null>).current = el;
                }}
                {...provided.droppableProps}
                className={`h-full flex gap-4 sm:gap-5 lg:gap-6 px-2 sm:px-3 pt-2 pb-4 sm:pb-5
                  ${wrapMode ? "flex-wrap" : ""}`}
                style={{ overflowX: wrapMode ? "visible" : "auto", overscrollBehavior: "contain" }}
              >
                {visibleColumns.map((col, index) => {
                  const isCollapsed = !!collapsedCols[col.id];
                  return (
                    <Draggable key={col.id} draggableId={col.id} index={index}>
                      {(provided) => (
                        <section
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="shrink-0 snap-start flex flex-col min-h-0 h-full"
                          style={{
                            minWidth: "272px",
                            width: "272px",
                            ...provided.draggableProps.style,
                          }}
                        >
                          <div
                            className="rounded-xl bg-white/90 dark:bg-slate-900/40 backdrop-blur-md shadow-lg
                              border border-slate-200/50 dark:border-slate-800/50 flex flex-col max-h-full"
                          >
                            <div
                              className="h-1 rounded-t-xl"
                              style={{ backgroundColor: col.color || "#6366f1" }}
                            />
                            <div className="px-3 py-2.5 border-b border-slate-200/70 dark:border-slate-800/70">
                              <div className="flex items-center justify-between gap-2.5">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div
                                    {...provided.dragHandleProps}
                                    className="cursor-grab active:cursor-grabbing p-0.5 rounded hover:bg-slate-200/50"
                                  >
                                    <GripVertical className="h-4 w-4 text-slate-400" />
                                  </div>
                                  <span
                                    className="inline-block h-2.5 w-2.5 rounded-full"
                                    style={{ backgroundColor: col.color || "#6366f1" }}
                                  />
                                  <h2 className="font-semibold text-slate-800 dark:text-slate-100 truncate text-[13px]">
                                    {col.name}
                                  </h2>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <span className="inline-flex h-6 px-2 rounded-md text-[11px] font-semibold bg-white/80 dark:bg-slate-800/60 border border-slate-200/70 text-slate-700 dark:text-slate-200">
                                    {col.tasks.length}
                                  </span>
                                  {onOpenEditColumn && (
                                    <button
                                      type="button"
                                      onClick={() => onOpenEditColumn({ id: col.id, name: col.name, color: col.color, position: col.position })}
                                      className="h-6 w-6 grid place-items-center rounded-md border border-slate-200/70 hover:bg-slate-100"
                                    >
                                      <Settings className="h-3.5 w-3.5 text-slate-600" />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => onToggleCollapsed(col.id)}
                                    className="h-6 w-6 grid place-items-center rounded-md border border-slate-200/70 hover:bg-slate-100"
                                  >
                                    {isCollapsed ? (
                                      <ChevronDown className="h-4 w-4 text-slate-600" />
                                    ) : (
                                      <ChevronUp className="h-4 w-4 text-slate-600" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>

                            {!isCollapsed && (
                              <Droppable droppableId={col.id} type="TASK">
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`flex-1 min-h-0 px-3 py-3 overflow-y-auto space-y-3 ${
                                      snapshot.isDraggingOver ? "bg-indigo-50/50 dark:bg-indigo-950/20" : ""
                                    } ${compactMode ? "space-y-2" : "space-y-3"}`}
                                  >
                                    {col.tasks.length === 0 ? (
                                      <div className="flex flex-col items-center justify-center py-10 text-slate-500">
                                        <Plus className="h-5 w-5 mb-2" />
                                        <span className="text-sm">No tasks</span>
                                        <span className="text-xs">Drag or create one</span>
                                      </div>
                                    ) : (
                                      col.tasks.map((task, taskIndex) => {
                                        const dueLabel = task.dueDate ? formatDueShort(task.dueDate) : "";
                                        const isOverdue = task.dueDate ? isOverdueDate(task.dueDate) : false;
                                        const initial = task.assignee?.charAt(0)?.toUpperCase() || "";
                                        const avatarColor = initial ? getAvatarColor(initial) : "";
                                        return (
                                          <DraggableInPortal key={task.id} draggableId={task.id} index={taskIndex}>
                                            {(provided, snapshot) => (
                                              <article
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                                onClick={() => onOpenEditTask(task, col.id)}
                                                style={provided.draggableProps.style}
                                                className={`group cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700/60
                                                  bg-white dark:bg-slate-800 shadow-sm hover:shadow-md transition-shadow
                                                  hover:border-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50
                                                  ${compactMode ? "p-2.5" : "p-3"} ${snapshot.isDragging ? "opacity-90 shadow-2xl" : ""}`}
                                              >
                                                {task.priority && (
                                                  <div
                                                    className={`absolute left-0 top-0 h-1 w-full rounded-t-lg ${
                                                      task.priority === "low"
                                                        ? "bg-emerald-400/70"
                                                        : task.priority === "medium"
                                                        ? "bg-amber-400/70"
                                                        : "bg-red-400/70"
                                                    }`}
                                                  />
                                                )}
                                                <h3 className={`text-slate-800 dark:text-slate-100 font-semibold pr-14 ${compactMode ? "text-[13px] mb-1.5" : "text-[14px] mb-2"}`}>
                                                  {task.title}
                                                </h3>
                                                {!compactMode && task.description && (
                                                  <p className="text-[12px] text-slate-500 mb-3 line-clamp-2">
                                                    {task.description}
                                                  </p>
                                                )}
                                                <div className="flex items-center justify-between gap-2 mt-2">
                                                  <div className="flex flex-wrap gap-1.5 min-w-0">
                                                    {task.priority && (
                                                      <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-700 text-slate-600">
                                                        {task.priority}
                                                      </span>
                                                    )}
                                                    {dueLabel && (
                                                      <span
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${
                                                          isOverdue
                                                            ? "bg-red-50 dark:bg-red-900/20 text-red-700 border-red-200"
                                                            : "bg-slate-100 dark:bg-slate-700 text-slate-600 border-slate-200"
                                                        }`}
                                                      >
                                                        <Clock className="h-3 w-3" />
                                                        {dueLabel}
                                                      </span>
                                                    )}
                                                  </div>
                                                  {initial && (
                                                    <div
                                                      className={`h-6 w-6 rounded-full grid place-items-center text-white text-[11px] font-semibold shrink-0 ${avatarColor}`}
                                                      title={task.assignee}
                                                    >
                                                      {initial}
                                                    </div>
                                                  )}
                                                </div>
                                              </article>
                                            )}
                                          </DraggableInPortal>
                                        );
                                      })
                                    )}
                                    {provided.placeholder}
                                  </div>
                                )}
                              </Droppable>
                            )}
                          </div>
                        </section>
                      )}
                    </Draggable>
                  );
                })}
                {provided.placeholder}
                {onOpenCreateColumn && (
                  <section className="shrink-0 snap-start" style={{ minWidth: "272px", width: "272px" }}>
                    <button
                      type="button"
                      onClick={onOpenCreateColumn}
                      className="w-full h-full min-h-[120px] rounded-xl bg-white/60 dark:bg-slate-900/30 border-2 border-dashed border-slate-300
                        hover:bg-white/80 hover:border-indigo-400 flex flex-col items-center justify-center gap-2 group"
                    >
                      <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 grid place-items-center group-hover:bg-indigo-200">
                        <Plus className="h-5 w-5 text-indigo-600" />
                      </div>
                      <span className="text-sm font-medium text-slate-700 group-hover:text-indigo-600">
                        Add Column
                      </span>
                    </button>
                  </section>
                )}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>
    </main>
  );
};
