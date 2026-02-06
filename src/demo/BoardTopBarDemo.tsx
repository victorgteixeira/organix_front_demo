import React, { useState } from "react";
import { Search, Filter, LayoutList, Columns2, Eye, EyeOff, Check } from "lucide-react";
import type { Board } from "./types";

interface BoardTopBarDemoProps {
  board: Board;
  wrapMode: boolean;
  compactMode: boolean;
  showOnlyCols: string[];
  showMobileFilters: boolean;
  onCreateTask: () => void;
  onCreateTaskDisabled?: boolean;
  onWrapModeChange: (v: boolean) => void;
  onCompactModeChange: (v: boolean) => void;
  onShowOnlyColsChange: (cols: string[]) => void;
  onShowMobileFiltersChange: (v: boolean) => void;
}

export const BoardTopBarDemo: React.FC<BoardTopBarDemoProps> = ({
  board,
  wrapMode,
  compactMode,
  showOnlyCols,
  showMobileFilters,
  onCreateTask,
  onCreateTaskDisabled = false,
  onWrapModeChange,
  onCompactModeChange,
  onShowOnlyColsChange,
  onShowMobileFiltersChange,
}) => {
  const [topSearch, setTopSearch] = useState("");
  const totalTasks = board.columns.reduce((s, c) => s + c.tasks.length, 0);
  const isFiltering = showOnlyCols.length > 0;
  const isColActive = (colId: string) => showOnlyCols.length === 0 || showOnlyCols.includes(colId);

  const toggleColumn = (colId: string) => {
    if (showOnlyCols.length === 0) {
      const all = board.columns.map((x) => x.id);
      onShowOnlyColsChange(all.filter((x) => x !== colId));
    } else if (showOnlyCols.includes(colId)) {
      onShowOnlyColsChange(showOnlyCols.filter((x) => x !== colId));
    } else {
      onShowOnlyColsChange([...showOnlyCols, colId]);
    }
  };

  const clearFilters = () => onShowOnlyColsChange([]);

  const menuCard = "absolute mt-2 w-[min(92vw,380px)] rounded-xl overflow-hidden z-30 shadow-2xl backdrop-blur-md border border-slate-200/80 bg-white/95 dark:border-white/10 dark:bg-slate-950/80";

  return (
    <header>
      <div className="w-full px-3 sm:px-4 lg:px-6">
        <div className="h-12 flex items-center gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-9 min-w-[160px] rounded-xl pl-3 pr-3 text-sm font-semibold bg-slate-100/70 text-slate-900 dark:bg-slate-900/50 dark:text-slate-100 ring-1 ring-slate-200/70 dark:ring-slate-800/70 flex items-center">
              <span className="truncate">{board.name}</span>
            </div>
            <span className="sr-only">{board.columns.length} columns, {totalTasks} tasks</span>
          </div>
          <div className="flex-1 flex items-center justify-center px-2">
            <div className="w-full max-w-[680px]">
              <label className="relative block">
                <span className="sr-only">Search board</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  value={topSearch}
                  onChange={(e) => setTopSearch(e.target.value)}
                  placeholder="Search board"
                  className="w-full h-9 rounded-xl pl-9 pr-3 text-sm bg-slate-100/70 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 ring-1 ring-slate-200/70 focus:outline-none focus:ring-2 focus:ring-indigo-400/70"
                />
              </label>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="relative">
              <button
                onClick={() => onShowMobileFiltersChange(!showMobileFilters)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 dark:hover:bg-slate-900/60"
                aria-expanded={showMobileFilters}
                aria-label="Filters and view"
              >
                <Filter className="h-4.5 w-4.5" />
                <span className={"absolute right-2 top-2 h-2 w-2 rounded-full " + (isFiltering ? "bg-indigo-500" : "bg-transparent")} />
              </button>
              {showMobileFilters && (
                <div className={menuCard + " right-0"} role="menu">
                  <div className="p-3 border-b border-slate-200/70 dark:border-white/10">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white/90">View</div>
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => onWrapModeChange(false)} className={"flex-1 h-8 rounded-md px-2 text-xs font-semibold border inline-flex items-center justify-center gap-1.5 " + (!wrapMode ? "bg-slate-900/10 text-slate-900 dark:bg-white/20 dark:text-white" : "bg-transparent text-slate-700 hover:bg-slate-900/5")}>
                        <LayoutList className="h-4 w-4" />
                        Row
                      </button>
                      <button onClick={() => onWrapModeChange(true)} className={"flex-1 h-8 rounded-md px-2 text-xs font-semibold border inline-flex items-center justify-center gap-1.5 " + (wrapMode ? "bg-slate-900/10 text-slate-900 dark:bg-white/20 dark:text-white" : "bg-transparent text-slate-700 hover:bg-slate-900/5")}>
                        <Columns2 className="h-4 w-4" />
                        2 rows
                      </button>
                    </div>
                    <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-700 dark:text-white/85 select-none">
                      <input type="checkbox" checked={compactMode} onChange={() => onCompactModeChange(!compactMode)} className="w-4 h-4 rounded border-slate-300" />
                      <span className="font-semibold">Compact cards</span>
                    </label>
                  </div>
                  <div className="p-3 border-b border-slate-200/70 dark:border-white/10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <Eye className="h-4 w-4" />
                        <span>Visible columns</span>
                      </div>
                      {isFiltering && <button onClick={clearFilters} className="text-[11px] font-semibold text-slate-600 hover:text-slate-900">Clear</button>}
                    </div>
                  </div>
                  <div className="max-h-56 overflow-y-auto p-2">
                    {board.columns.map((c) => {
                      const active = isColActive(c.id);
                      return (
                        <button key={c.id} onClick={() => toggleColumn(c.id)} className={"w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs border " + (active ? "bg-slate-900/5 text-slate-900 dark:bg-white/10 dark:text-white" : "text-slate-700 dark:text-white/80 hover:bg-slate-900/5")}>
                          <span className="truncate pr-2">{c.name}</span>
                          {active ? <Check className="h-4 w-4 text-slate-700 dark:text-white/85" /> : <EyeOff className="h-4 w-4 text-slate-400" />}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2 p-3 bg-slate-900/3 dark:bg-black/10">
                    <button onClick={clearFilters} className="h-8 rounded-md px-3 text-xs font-semibold border border-slate-200 bg-white text-slate-800 hover:bg-slate-50">Show all</button>
                    <button onClick={() => onShowMobileFiltersChange(false)} className="ml-auto h-8 rounded-md px-3 text-xs font-semibold bg-slate-900/10 text-slate-800 hover:bg-slate-900/15">Close</button>
                  </div>
                </div>
              )}
            </div>
            <span className="hidden sm:block h-6 w-px bg-slate-200/80 mx-1" />
            <button onClick={onCreateTask} disabled={onCreateTaskDisabled} className="inline-flex items-center justify-center h-9 rounded-xl px-3.5 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 disabled:cursor-not-allowed" aria-label={onCreateTaskDisabled ? "Create a column first" : "Create task"}>
              Create
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
