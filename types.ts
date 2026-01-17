export type Category = string;

export interface CategoryDef {
  id: string;
  name: string;
  color: string; // key of CATEGORY_COLORS
}

export const CATEGORY_COLORS: Record<string, { bg: string, text: string, border: string }> = {
  blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
  purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  rose: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20' },
  cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
  indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20' },
  pink: { bg: 'bg-pink-500/10', text: 'text-pink-400', border: 'border-pink-500/20' },
  slate: { bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/20' },
};

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  category: Category;
  ue?: string; // Unité d'Enseignement (ex: "UE 112", "Maths")
  tags: string[];
  startDate: string | null; // ISO Date string
  dueDate: string | null; // ISO Date string
  createdAt: number;
}

export interface Habit {
  id: string;
  title: string;
  streak: number;
  completedToday: boolean;
  lastCompletedDate: string | null; // ISO Date string
  history: { date: string; value: number }[]; // For charts
}

export interface AiInsight {
  message: string;
  type: 'motivation' | 'warning' | 'tip';
}