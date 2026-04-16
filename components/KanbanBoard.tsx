"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useKanbanBoard } from "@/hooks/useKanbanBoard";
import { type Column as ColumnType, type Task, type Id } from "@/types/kanban";
import { Column } from "./Column";
import { TaskCard } from "./TaskCard";
import { TaskModal } from "./TaskModal";
import { Plus } from "lucide-react";

export function KanbanBoard() {
  const {
    columns,
    tasks,
    setTasks,
    createTask,
    updateTask,
    deleteTask,
    isClient,
  } = useKanbanBoard();

  const [activeColumn, setActiveColumn] = useState<ColumnType | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3, // 3px of movement required before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const onDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const { id, data } = active;

    if (data.current?.type === "Column") {
      setActiveColumn(data.current.column);
      return;
    }

    if (data.current?.type === "Task") {
      setActiveTask(data.current.task);
      return;
    }
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === "Task";
    const isOverTask = over.data.current?.type === "Task";
    const isOverColumn = over.data.current?.type === "Column";

    if (!isActiveTask) return;

    // Scenario 1: Dropping a Task over another Task
    if (isActiveTask && isOverTask) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const overIndex = tasks.findIndex((t) => t.id === overId);

        if (tasks[activeIndex].columnId !== tasks[overIndex].columnId) {
          // Moving to a different column
          const newTasks = [...tasks];
          newTasks[activeIndex].columnId = tasks[overIndex].columnId;
          return arrayMove(newTasks, activeIndex, overIndex);
        }

        // Moving within the same column
        return arrayMove(tasks, activeIndex, overIndex);
      });
    }

    // Scenario 2: Dropping a Task into an empty Column
    if (isActiveTask && isOverColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const newTasks = [...tasks];
        newTasks[activeIndex].columnId = overId;
        return arrayMove(newTasks, activeIndex, activeIndex); // Triggers re-render correctly
      });
    }
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveColumn(null);
    setActiveTask(null);

    const { active, over } = event;
    if (!over) return;

    // Note: Column reordering is theoretically supported by dnd-kit but omitted here
    // since the requirement explicitly just asks to move tasks across fixed columns.
  };

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = (title: string, description?: string) => {
    if (editingTask) {
      updateTask(editingTask.id, title, description);
    } else {
      createTask(title, description);
    }
  };

  // Ensure hydration match
  if (!isClient) {
    return (
      <div className="flex h-[calc(100vh-100px)] w-full items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full max-w-[1400px] mx-auto py-10 px-6 sm:px-10 z-0 text-white">
      <div className="relative flex flex-col items-center text-center justify-center mb-12 lg:mb-16 animate-fade-in-up">
        {/* Centered Heading */}
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight flex items-center justify-center gap-3">
          <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] [text-shadow:_0_4px_10px_rgb(255_255_255_/_10%)]">
            Project Board
          </span>
        </h1>
        <p className="text-rose-100/80 mt-3 font-medium text-lg drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
          Manage your tasks dynamically.
        </p>
        
        {/* Corner Add Task Button */}
        <div className="absolute top-0 right-0 md:top-2 md:right-2">
          <button
            onClick={handleOpenNewTask}
            className="group relative overflow-hidden flex items-center gap-2 bg-rose-600 border border-rose-400/30 hover:bg-rose-500 text-white px-5 sm:px-6 py-2.5 rounded-full transition-all duration-300 shadow-xl hover:shadow-rose-400/20 hover:-translate-y-0.5 font-medium"
          >
            <div className="absolute inset-0 bg-white/10 transition-transform group-hover:translate-x-full -translate-x-full skew-x-12 z-0"></div>
            <Plus size={18} className="transition-transform group-hover:rotate-90 drop-shadow-md z-10 relative" />
            <span className="hidden sm:inline relative z-10 drop-shadow-md">Add Task</span>
          </button>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        <div className="flex flex-col md:flex-row gap-6 overflow-x-auto pb-8 items-start md:justify-center flex-grow snap-x snap-mandatory hide-scrollbar w-full">
          {columns.map((col, index) => (
            <div 
              key={col.id} 
              className="snap-center h-[calc(100vh-250px)] md:h-auto min-w-[320px] animate-fade-in-up"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <Column
                column={col}
                tasks={tasks.filter((t) => t.columnId === col.id)}
                onEditTask={handleOpenEditTask}
                onDeleteTask={deleteTask}
              />
            </div>
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <TaskCard task={activeTask} onEdit={() => {}} onDelete={() => {}} />
          )}
        </DragOverlay>
      </DndContext>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        initialData={editingTask}
      />
    </div>
  );
}
