// Dados fictícios para demonstração
import type { Board } from "./types";

export const MOCK_DASHBOARD_BOARD: Board = {
  id: "board-demo-1",
  name: "Kanban do Victor",
  description: "Modernize the marketing site with improved UX and performance",
  columns: [
    {
      id: "col-1",
      name: "To Do",
      color: "#94a3b8",
      position: 0,
      tasks: [
        {
          id: "task-1",
          title: "Design homepage mockup",
          description: "Create high-fidelity mockups for the new homepage",
          assignee: "Alex",
          priority: "high",
          dueDate: "2024-03-15",
        },
        {
          id: "task-2",
          title: "Review color palette",
          description: "Finalize brand colors with stakeholders",
          assignee: "Jordan",
          priority: "medium",
          dueDate: "2024-03-10",
        },
      ],
    },
    {
      id: "col-2",
      name: "In Progress",
      color: "#3b82f6",
      position: 1,
      tasks: [
        {
          id: "task-3",
          title: "Implement header component",
          description: "Build responsive header with navigation",
          assignee: "Sam",
          priority: "high",
          dueDate: "2024-03-18",
        },
      ],
    },
    {
      id: "col-3",
      name: "Done",
      color: "#22c55e",
      position: 2,
      tasks: [
        {
          id: "task-4",
          title: "Setup project",
          description: "Initialize repository and tooling",
          assignee: "Alex",
          priority: "low",
          dueDate: "2024-03-01",
        },
      ],
    },
  ],
};
