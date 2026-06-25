export type Task = {
  id: string;
  title: string;
  dueDate: string;
  dueTime: string;
  completed: boolean;
  createdAt: string;
  userId: string | null;
};