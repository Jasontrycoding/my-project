import Taro from '@tarojs/taro';
import { Task } from '../types/task';

const STORAGE_KEY = 'love_tasks';

/** 加载全部任务 */
export function loadTasks(): Task[] {
  try {
    const data = Taro.getStorageSync(STORAGE_KEY);
    if (typeof data === 'string') {
      return JSON.parse(data) as Task[];
    }
    if (Array.isArray(data)) {
      return data as Task[];
    }
    return [];
  } catch {
    return [];
  }
}

/** 保存全部任务 */
export function saveTasks(tasks: Task[]): void {
  Taro.setStorageSync(STORAGE_KEY, JSON.stringify(tasks));
}

/** 添加任务 */
export function addTask(task: Task): Task[] {
  const tasks = loadTasks();
  tasks.push(task);
  saveTasks(tasks);
  return tasks;
}

/** 更新任务的部分字段 */
export function updateTask(id: string, partial: Partial<Omit<Task, 'id' | 'createdAt'>>): Task[] {
  const tasks = loadTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index !== -1) {
    tasks[index] = { ...tasks[index], ...partial };
    saveTasks(tasks);
  }
  return tasks;
}

/** 删除任务 */
export function deleteTask(id: string): Task[] {
  let tasks = loadTasks();
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks(tasks);
  return tasks;
}

/** 切换任务完成状态 */
export function toggleTask(id: string, today: string): Task[] {
  const tasks = loadTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index !== -1) {
    const task = tasks[index];
    // 如果今天已完成 → 取消完成；否则 → 标记完成
    if (task.completedAt === today) {
      tasks[index] = { ...task, completedAt: null };
    } else {
      tasks[index] = { ...task, completedAt: today };
    }
    saveTasks(tasks);
  }
  return tasks;
}

/** 生成唯一 ID */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
