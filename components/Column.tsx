"use client";

import { useSortable, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type Column, type Task, type Id } from "@/types/kanban";
import { TaskCard } from "./TaskCard";
import { useMemo } from "react";

interface ColumnProps {
  column: Column;
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: Id) => void;
}

export function Column({ column, tasks, onEditTask, onDeleteTask }: ColumnProps) {
  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-slate-100 opacity-40 border-2 border-indigo-400 border-dashed w-[320px] h-[500px] max-h-full rounded-2xl flex flex-col"
      ></div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="w-[320px] max-h-full flex flex-col relative group"
    >
      {/* Column Header (Pinboard Label) */}
      <div 
        {...attributes}
        {...listeners}
        className="p-4 flex items-center justify-center cursor-grab active:cursor-grabbing mb-4 relative"
      >
        <div className="relative inline-block px-6 py-2 bg-white/10 backdrop-blur-md rounded-lg shadow-sm border border-white/20">
          <span className="font-handwriting text-3xl font-bold text-white tracking-wider drop-shadow-md">
            {column.title}
          </span>
        </div>
        <div className="absolute top-0 right-4 font-handwriting text-xl text-slate-800 bg-yellow-100 px-3 py-1 rounded-sm shadow-md rotate-[4deg] ring-1 ring-yellow-400/50">
          {tasks.length}
        </div>
      </div>

      {/* Column Content / Tasks */}
      <div className="flex flex-col gap-6 p-4 overflow-x-hidden overflow-y-auto flex-grow min-h-[500px]">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onEdit={onEditTask} 
              onDelete={onDeleteTask} 
            />
          ))}
        </SortableContext>
        
        {tasks.length === 0 && (
          <div className="text-center py-8 text-slate-400 text-sm">
            No tasks here
          </div>
        )}
      </div>
    </div>
  );
}
