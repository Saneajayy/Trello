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
  searchQuery?: string;
}

export function Column({ column, tasks, onEditTask, onDeleteTask, searchQuery = "" }: ColumnProps) {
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
        className="bg-slate-100 opacity-40 border-2 border-indigo-400 border-dashed w-full h-[500px] max-h-full rounded-2xl flex flex-col"
      ></div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="w-full h-full flex flex-col relative group"
    >
      {/* Column Header (Pinboard Label) */}
      <div 
        {...attributes}
        {...listeners}
        className="p-4 flex items-center justify-center cursor-grab active:cursor-grabbing mb-4"
      >
        <div className="relative inline-block px-6 py-2 bg-white/10 backdrop-blur-md rounded-lg shadow-sm border border-white/20">
          <span className="font-calsans text-2xl text-white tracking-widest uppercase drop-shadow-md">
            {column.title}
          </span>
          {/* Task count indicator pinned to the top right edge of the title tag */}
          <div className="absolute -top-3 -right-3 font-handwriting text-xl text-slate-800 bg-yellow-100 px-2.5 py-0.5 rounded-sm shadow-md ring-1 ring-yellow-400/50 z-10 text-center flex items-center justify-center min-w-[32px]">
            {tasks.length}
          </div>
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
              searchQuery={searchQuery}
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
