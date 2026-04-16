"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type Task, type Id } from "@/types/kanban";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: Id) => void;
}

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  });

  // Create the transform combining drag and the static random rotation
  const staticRotation = task.rotation || 0;
  
  const style: React.CSSProperties = {
    transition,
    transform: isDragging 
      ? CSS.Transform.toString(transform)
      : `${CSS.Transform.toString(transform) || ''} rotate(${staticRotation}deg)`,
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="opacity-50 ring-2 ring-indigo-500 w-full h-[120px] rounded-sm bg-slate-200/50"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative p-5 rounded-sm shadow-[2px_4px_10px_rgba(0,0,0,0.15)] cursor-grab active:cursor-grabbing hover:shadow-[5px_10px_15px_rgba(0,0,0,0.2)] hover:scale-[1.05] hover:-translate-y-1 transition-all duration-300 group z-10 hover:z-20 ${task.color || 'bg-yellow-200'}`}
    >
      {/* Red Thumbtack / Pin */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 flex items-center justify-center pointer-events-none drop-shadow-md z-30">
        <div className="w-4 h-4 rounded-full bg-red-500 border border-red-700 shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3)] flex items-center justify-center">
          <div className="w-1 h-1 bg-white/50 rounded-full absolute top-[15%] left-[20%]"></div>
        </div>
      </div>

      <div className="pr-2 mt-2">
        <h3 className="font-handwriting text-xl font-bold text-slate-800 leading-tight whitespace-pre-wrap">
          {task.title}
        </h3>
        {task.description && (
          <p className="font-handwriting text-lg text-slate-700/80 mt-2 leading-tight whitespace-pre-wrap">
            {task.description}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div 
        className={`absolute top-3 right-3 flex flex-col gap-2 transition-opacity duration-200 ${
          isHovered ? "opacity-100" : "opacity-0"
        }`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(task);
          }}
          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
          title="Edit task"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (window.confirm("Are you sure you want to delete this task?")) {
              onDelete(task.id);
            }
          }}
          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
          title="Delete task"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
