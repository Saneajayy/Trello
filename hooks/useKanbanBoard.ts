"use client";

import { useState, useEffect } from "react";
import { type Task, type Column, type Id } from "@/types/kanban";

const defaultCols: Column[] = [
  { id: "pending", title: "Pending" },
  { id: "in-progress", title: "In Progress" },
  { id: "completed", title: "Completed" },
];

const defaultTasks: Task[] = [
  {
    id: "1",
    columnId: "pending",
    title: "Research competitors",
    description: "Look into similar applications and list their features.",
  },
  {
    id: "2",
    columnId: "in-progress",
    title: "Design UI mockups",
    description: "Create Figma designs for the new dashboard.",
  },
  {
    id: "3",
    columnId: "completed",
    title: "Setup project repository",
    description: "Initialize Next.js app with Tailwind CSS.",
  },
];

export function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

export function useKanbanBoard() {
  const [columns] = useState<Column[]>(defaultCols);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isClient, setIsClient] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    setIsClient(true);
    const savedTasks = localStorage.getItem("kanban-tasks");
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (e) {
        setTasks(defaultTasks);
      }
    } else {
      setTasks(defaultTasks);
    }
  }, []);

  // Save to localStorage when tasks change
  useEffect(() => {
    if (isClient) {
      localStorage.setItem("kanban-tasks", JSON.stringify(tasks));
    }
  }, [tasks, isClient]);

  const createTask = (title: string, description?: string) => {
    if (!title.trim()) return;
    const newTask: Task = {
      id: generateId(),
      columnId: "pending",
      title: title.trim(),
      description: description?.trim(),
    };
    setTasks((prev) => [...prev, newTask]);
  };

  const updateTask = (id: Id, title: string, description?: string) => {
    if (!title.trim()) return;
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, title: title.trim(), description: description?.trim() } : task
      )
    );
  };

  const deleteTask = (id: Id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  return {
    columns,
    tasks,
    setTasks,
    createTask,
    updateTask,
    deleteTask,
    isClient,
  };
}
