import { useState, useEffect, useCallback } from 'react';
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
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Search, SlidersHorizontal, Plus, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Task, Status, NewTask, Priority } from '../types';
import { TaskColumn } from './TaskColumn';
import { TaskCard } from './TaskCard';
import { TaskModal } from './TaskModal';

const COLUMNS: Status[] = ['todo', 'doing', 'done'];

export function KanbanBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalInitialStatus, setModalInitialStatus] = useState<Status>('todo');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // ✅ FETCH TASKS (KHÔNG CHECK USER)
  const fetchTasks = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('order_index', { ascending: true });

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ✅ ADD TASK
  const addTask = async (newTask: NewTask | Task) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert([
          {
            title: newTask.title,
            description: newTask.description,
            status: newTask.status || 'todo',
            priority: newTask.priority || 'low',
            order_index: tasks.length
          }
        ])
        .select();

      if (error) throw error;

      setTasks(prev => [...prev, ...(data || [])]);
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  // ✅ UPDATE TASK
  const updateTask = async (task: Task | NewTask) => {
    try {
      if ('id' in task) {
        const { data, error } = await supabase
          .from('tasks')
          .update({
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority
          })
          .eq('id', task.id)
          .select();

        if (error) throw error;

        setTasks(prev =>
          prev.map(t => (t.id === task.id ? data[0] : t))
        );
      } else {
        await addTask(task);
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  // ✅ DELETE TASK
  const deleteTask = async (id: string) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  // ✅ UPDATE STATUS (DRAG)
  const updateTaskStatus = async (id: string, newStatus: Status, newOrder: number) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus, order_index: newOrder })
        .eq('id', id);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === 'Task') {
      setActiveTask(event.active.data.current.task);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === 'Task';
    const isOverTask = over.data.current?.type === 'Task';
    const isOverColumn = over.data.current?.type === 'Column';

    if (!isActiveTask) return;

    if (isActiveTask && isOverTask) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const overIndex = tasks.findIndex((t) => t.id === overId);

        if (tasks[activeIndex].status !== tasks[overIndex].status) {
          const updatedTasks = [...tasks];
          updatedTasks[activeIndex].status = tasks[overIndex].status as Status;
          return arrayMove(updatedTasks, activeIndex, overIndex);
        }

        return arrayMove(tasks, activeIndex, overIndex);
      });
    }

    if (isActiveTask && isOverColumn) {
      setTasks((tasks) => {
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const updatedTasks = [...tasks];
        updatedTasks[activeIndex].status = over.data.current?.status as Status;
        return arrayMove(updatedTasks, activeIndex, activeIndex);
      });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const task = tasks.find(t => t.id === active.id);
    if (task) {
      const columnTasks = tasks.filter(t => t.status === task.status);
      const newOrder = columnTasks.findIndex(t => t.id === active.id);
      await updateTaskStatus(task.id, task.status, newOrder);
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority =
      priorityFilter === 'all' || task.priority === priorityFilter;

    return matchesSearch && matchesPriority;
  });

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-bg-page">
      {/* toolbar */}
      <div className="px-6 py-4 flex justify-between border-b bg-white">
        <button
          onClick={() => {
            setEditingTask(null);
            setModalInitialStatus('todo');
            setIsModalOpen(true);
          }}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          <Plus className="w-4 h-4 inline mr-2" />
          New Task
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 p-6">
          {COLUMNS.map((status) => (
            <TaskColumn
              key={status}
              status={status}
              tasks={filteredTasks.filter(t => t.status === status)}
              onAddTask={(s) => {
                setEditingTask(null);
                setModalInitialStatus(s);
                setIsModalOpen(true);
              }}
              onEditTask={(task) => {
                setEditingTask(task);
                setIsModalOpen(true);
              }}
              onDeleteTask={deleteTask}
            />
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
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={updateTask}
        onDelete={deleteTask}
        initialTask={editingTask}
        initialStatus={modalInitialStatus}
      />
    </div>
  );
}