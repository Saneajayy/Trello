"use client";

import { useState, useEffect } from "react";
import { type Task, type Column, type Id } from "@/types/kanban";

const defaultCols: Column[] = [
  { id: "pending", title: "Pending" },
  { id: "in-progress", title: "In Progress" },
  { id: "completed", title: "Completed" },
];

const STICKY_COLORS = [
  "bg-yellow-200",
  "bg-pink-200", 
  "bg-blue-200",
  "bg-emerald-200",
  "bg-orange-200"
];

const getRandomColor = () => STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)];
const getRandomRotation = () => Math.random() * 6 - 3; // -3 to 3 degrees

const defaultTasks: Task[] = [
  {
    id: "1",
    columnId: "pending",
    title: "Research competitors",
    description: "Look into similar applications and list their features.",
    color: STICKY_COLORS[0],
    rotation: -2,
  },
  {
    id: "2",
    columnId: "in-progress",
    title: "Design UI mockups",
    description: "Create Figma designs for the new dashboard.",
    color: STICKY_COLORS[1],
    rotation: 1,
  },
  {
    id: "3",
    columnId: "completed",
    title: "Setup project repository",
    description: "Initialize Next.js app with Tailwind CSS.",
    color: STICKY_COLORS[2],
    rotation: 2.5,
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
        const parsedTasks = JSON.parse(savedTasks);
        // Retroactively add properties to older tasks
        const validTasks = parsedTasks.map((t: any) => ({
          ...t,
          color: t.color || getRandomColor(),
          rotation: t.rotation !== undefined ? t.rotation : getRandomRotation()
        }));
        setTasks(validTasks);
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
      color: getRandomColor(),
      rotation: getRandomRotation(),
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
