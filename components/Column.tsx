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
      className="bg-slate-100 w-[320px] max-h-full rounded-2xl flex flex-col shadow-sm border border-slate-200"
    >
      {/* Column Header */}
      <div 
        {...attributes}
        {...listeners}
        className="p-4 font-semibold text-slate-700 flex items-center justify-between cursor-grab active:cursor-grabbing hover:bg-slate-200/50 rounded-t-2xl transition-colors border-b border-slate-200"
      >
        <div className="flex items-center gap-2">
          <span>{column.title}</span>
          <span className="bg-slate-200 text-slate-600 text-xs px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Column Content / Tasks */}
      <div className="flex flex-col gap-3 p-3 overflow-x-hidden overflow-y-auto flex-grow min-h-[150px]">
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
