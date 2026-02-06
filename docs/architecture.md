# Architecture

Technical notes on how the Kanban demo handles data integrity, performance, and consistency. For an overview, see the [README](../README.md#data-integrity-performance-and-consistency).

## State Model

- **Shape**: `Board` → `Column[]` → `Task[]`. One board, columns with `position`, tasks owned by a single column.
- **Store**: `useDashboardState` holds `board` in React state. No Redux or external store; `useState` + `useCallback` form a simple central-store pattern.
- **IDs**: `generateId("task"|"col")` produces `{prefix}-{timestamp}-{random}`. Unique, stable for the session; no server-assigned IDs.

## Data Integrity

- **No duplication**: `moveTask` removes from source before inserting into destination, in one `setBoard` call.
- **Ordering**: Column `position` and task array index define order. `reorderColumns` sorts by a position map and reassigns indices.
- **Immutable updates**: Spreads (`{ ...b }`, `{ ...col, tasks }`) and new arrays for changed branches only. No deep clones.

## Performance

- **Stable references**: Mutators and handlers wrapped in `useCallback` to avoid unnecessary child re-renders.
- **Derived data**: `visibleColumns` memoized with `useMemo`; recomputes only when `board.columns` or `showOnlyCols` change.
- **Keys**: `col.id` and `task.id` used as list keys.
- **Portal**: Dragging uses `createPortal` so the dragged card renders in `document.body` and is not clipped by overflow.
- **Limits**: No `React.memo` on items; no virtualization. Suitable for typical demo board sizes.

## Drag-and-Drop Flow

1. `DragDropContext onDragEnd={handleDragEnd}` — single handler for all drops.
2. `handleDragEnd` checks `destination`, skips no-op (same droppable + index), resolves `taskId` from source, then calls `onMoveTask` or `onReorderColumns`.
3. `onMoveTask` / `onReorderColumns` are stable `useCallback` references from `useDashboardState`.
4. State updates are synchronous; no async layer in the demo.

## Consistency (Frontend-Only)

- **Single source of truth**: One `board` object.
- **Functional updates**: `setBoard((b) => ...)` uses the latest state, avoiding stale closures.
- **No races**: All mutations are synchronous. With a backend, you would add optimistic updates, error handling, and sync from the server.

## Extending for a Backend

- **Persistence**: Call API in mutators; add loading/error state.
- **Optimistic updates**: Update local state immediately; revert or retry on failure.
- **Concurrency**: Use `version` or `updatedAt` for conflict detection; consider OT/CRDT for real-time collaboration.
- **Audit**: Log create/move/delete on the server for history and compliance.
