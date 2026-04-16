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
  const [searchQuery, setSearchQuery] = useState('');
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const confirmDeleteTask = (taskId: string | number) => {
    setTaskToDelete(String(taskId));
  };

  const handleConfirmDelete = () => {
    if (taskToDelete) {
      setTasks(tasks.filter((t) => t.id !== taskToDelete));
      setTaskToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setTaskToDelete(null);
  };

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
        <h1 className="text-6xl md:text-7xl lg:text-8xl font-honk font-bold tracking-tight flex items-center justify-center gap-3">
          <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] filter grayscale brightness-[500%]">
            PROJECT BOARD
          </span>
        </h1>
        <p className="text-white mt-2 font-light text-xl tracking-wide max-w-lg">
          Organize your workflow seamlessly with interactive sticky notes.
        </p>

        {/* Search & Actions Bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-2xl mx-auto">
          <div className="w-full flex-grow relative">
            <input
              type="text"
              placeholder="Search tasks by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/10 backdrop-blur-md border border-white/20 text-white placeholder:text-white/60 px-5 py-3 rounded-full outline-none focus:bg-white/20 focus:ring-2 focus:ring-white/50 transition-all font-medium shadow-sm"
            />
          </div>
          
          <button
            onClick={handleOpenNewTask}
            className="flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-8 py-3 rounded-full transition-colors shadow-none font-medium whitespace-nowrap w-full sm:w-auto flex-shrink-0"
          >
            <Plus size={18} />
            <span>Add Task</span>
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
        <div className="flex flex-col md:flex-row gap-0 overflow-x-auto pb-8 items-start md:justify-center flex-grow snap-x snap-mandatory hide-scrollbar w-full max-w-5xl mx-auto">
          {columns.map((col, index) => (
            <div
              key={col.id}
              className={`snap-center h-[calc(100vh-250px)] md:h-[600px] w-full md:w-[340px] flex-none animate-fade-in-up px-6 flex flex-col ${index !== columns.length - 1 ? 'md:border-r-2 md:border-dotted md:border-rose-300/30' : ''
                }`}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <Column
                column={col}
                tasks={tasks.filter((t) => t.columnId === col.id)}
                onEditTask={handleOpenEditTask}
                onDeleteTask={confirmDeleteTask}
                searchQuery={searchQuery}
              />
            </div>
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <TaskCard task={activeTask} onEdit={() => { }} onDelete={() => { }} />
          )}
        </DragOverlay>
      </DndContext>

      {/* Delete Confirmation Modal */}
      {taskToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl p-6 animate-scale-in text-slate-800">
            <h3 className="text-xl font-bold mb-2">Delete Task?</h3>
            <p className="text-slate-600 mb-6 font-light">Are you sure you want to permanently delete this task? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={handleCancelDelete}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 text-white hover:bg-rose-700 rounded-lg font-medium transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        initialData={editingTask}
      />
    </div>
  );
}
