import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, ListTodo, Activity, CheckCircle2 } from 'lucide-react';
import type { Task, Status } from '../types';
import { TaskCard } from './TaskCard';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface TaskColumnProps {
  status: Status;
  tasks: Task[];
  onAddTask: (status: Status) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void | Promise<void>;
}

const columnConfig: Record<Status, { title: string; color: string }> = {
  todo: { 
    title: 'To Do', 
    color: 'text-text-sub' 
  },
  doing: { 
    title: 'Doing', 
    color: 'text-text-sub' 
  },
  done: { 
    title: 'Done', 
    color: 'text-text-sub' 
  },
};

export function TaskColumn({ status, tasks, onAddTask, onEditTask, onDeleteTask }: TaskColumnProps) {
  const { setNodeRef } = useDroppable({
    id: status,
    data: {
      type: 'Column',
      status,
    },
  });

  const config = columnConfig[status];

  return (
    <div className="flex flex-col w-[300px] shrink-0 min-h-full bg-bg-col rounded-md">
      <div className="flex items-center justify-between p-4 pb-2">
        <div className="flex items-center gap-2">
          <h2 className={cn("text-xs font-bold uppercase tracking-widest", config.color)}>
            {config.title} <span className="ml-1 opacity-50">({tasks.length})</span>
          </h2>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className="flex-1 flex flex-col gap-2 p-2"
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.1 }}
            >
              <TaskCard
                task={task}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            </motion.div>
          ))}
        </SortableContext>
        
        <button
          onClick={() => onAddTask(status)}
          className="flex items-center gap-2 px-3 py-2 text-text-sub hover:bg-[#091e4214] rounded-sm transition-colors text-sm font-medium mt-1 group"
        >
          <Plus className="w-4 h-4" />
          Add a card
        </button>
      </div>
    </div>
  );
}
