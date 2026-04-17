import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MoreVertical, GripVertical, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import type { Task, Priority } from '../types';
import { cn } from '../lib/utils';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const priorityColors: Record<Priority, string> = {
  low: 'priority-low bg-[#E3FCEF] text-priority-low',
  medium: 'priority-medium bg-[#FFFAE6] text-priority-medium',
  high: 'priority-high bg-[#FFEBE6] text-priority-high',
};

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-[#091e4214] rounded-sm p-4 min-h-[100px]"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group bg-bg-card rounded-sm p-3 shadow-[0_1px_2px_rgba(9,30,66,0.25)] border-b border-[#0000001a] hover:bg-[#F4F5F7] transition-colors cursor-pointer"
      )}
      onClick={() => onEdit(task)}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-text-main leading-snug">
          {task.title}
        </h3>
        
        <div 
          {...attributes} 
          {...listeners} 
          className="cursor-grab active:cursor-grabbing p-1 text-text-sub opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="w-3.5 h-3.5" />
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-text-sub mt-2 mb-3 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between mt-2">
        <span className={cn(
          "text-[10px] font-bold uppercase py-0.5 px-1.5 rounded-sm",
          priorityColors[task.priority]
        )}>
          {task.priority}
        </span>
      </div>
    </div>
  );
}
