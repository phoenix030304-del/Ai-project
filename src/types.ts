export type Priority = 'low' | 'medium' | 'high';
export type Status = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  order_index: number;
  created_at: string;
}

export type NewTask = Omit<Task, 'id' | 'user_id' | 'created_at' | 'order_index'>;
