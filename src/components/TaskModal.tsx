import React, { useState, useEffect } from 'react';
import { X, Save, Trash2 } from 'lucide-react';
import type { Task, Status, Priority, NewTask } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: NewTask | Task) => void;
  onDelete?: (id: string) => void;
  initialTask?: Task | null;
  initialStatus?: Status;
}

export function TaskModal({ 
  isOpen, 
  onClose, 
  onSubmit, 
  onDelete,
  initialTask, 
  initialStatus = 'todo' 
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Status>(initialStatus);
  const [priority, setPriority] = useState<Priority>('medium');

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setStatus(initialTask.status);
      setPriority(initialTask.priority);
    } else {
      setTitle('');
      setDescription('');
      setStatus(initialStatus);
      setPriority('medium');
    }
  }, [initialTask, initialStatus, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskData = initialTask 
      ? { ...initialTask, title, description, status, priority }
      : { title, description, status, priority };
    
    onSubmit(taskData);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="relative w-full max-w-lg bg-white rounded-md shadow-2xl overflow-hidden border border-border-main"
          >
            <div className="flex items-center justify-between p-6 border-b border-border-main">
              <h2 className="text-xl font-bold text-text-main">
                {initialTask ? 'Edit Task' : 'New Task'}
              </h2>
              <button 
                onClick={onClose}
                className="p-2 text-text-sub hover:text-text-main hover:bg-bg-page rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-sub uppercase tracking-widest ml-1">
                  Task Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task Name"
                  className="w-full px-3 py-2 bg-bg-page border border-border-main rounded focus:outline-none focus:ring-1 focus:ring-primary-brand focus:border-primary-brand transition-all text-sm font-medium text-text-main placeholder:text-text-sub"
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-sub uppercase tracking-widest ml-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Additional information..."
                  rows={3}
                  className="w-full px-3 py-2 bg-bg-page border border-border-main rounded focus:outline-none focus:ring-1 focus:ring-primary-brand focus:border-primary-brand transition-all text-sm text-text-main placeholder:text-text-sub resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-sub uppercase tracking-widest ml-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Status)}
                    className="w-full px-3 py-2 bg-bg-page border border-border-main rounded focus:outline-none focus:ring-1 focus:ring-primary-brand focus:border-primary-brand transition-all text-sm font-medium text-text-main appearance-none cursor-pointer"
                  >
                    <option value="todo">To Do</option>
                    <option value="doing">Doing</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-text-sub uppercase tracking-widest ml-1">
                    Priority
                  </label>
                  <div className="flex bg-bg-page p-1 rounded border border-border-main">
                    {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPriority(p)}
                        className={cn(
                          "flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded transition-all",
                          priority === p 
                            ? "bg-white text-primary-brand shadow-sm" 
                            : "text-text-sub hover:text-text-main"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 gap-4">
                {initialTask && onDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(initialTask.id);
                      onClose();
                    }}
                    className="flex items-center gap-2 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-[#FF5630] hover:bg-[#FFEBE6] rounded transition-all border border-transparent hover:border-[#FF5630]/20"
                  >
                    <Trash2 className="w-4 h-4" />
                    Archive Task
                  </button>
                ) : (
                  <div />
                )}
                
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-2 text-sm font-medium text-text-sub hover:text-text-main transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-8 py-2 bg-primary-brand hover:opacity-90 text-white rounded-[3px] transition-all font-medium text-sm shadow-sm active:scale-95"
                  >
                    <Save className="w-4 h-4" />
                    {initialTask ? 'Save Changes' : 'Create Task'}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
