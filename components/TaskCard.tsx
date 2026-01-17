import React from 'react';
import { Trash2, CheckCircle2, Circle, Calendar, Tag as TagIcon, BookOpen, ArrowRight } from 'lucide-react';
import { Task, CategoryDef, CATEGORY_COLORS } from '../types';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  categories: CategoryDef[];
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onDelete, categories }) => {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date(new Date().setHours(0,0,0,0)) && !task.completed;
  const isDueToday = task.dueDate && new Date(task.dueDate).toDateString() === new Date().toDateString() && !task.completed;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  // Resolve color
  const catDef = categories.find(c => c.name === task.category);
  const colorKey = catDef ? catDef.color : 'slate';
  const colors = CATEGORY_COLORS[colorKey] || CATEGORY_COLORS.slate;
  const categoryStyle = `${colors.bg} ${colors.text} ${colors.border}`;

  return (
    <div 
      className={`group flex items-start justify-between p-3.5 rounded-xl border transition-all duration-200 ${
        task.completed 
          ? 'bg-slate-900/50 border-slate-800 opacity-60' 
          : 'bg-slate-800 border-slate-700/60 hover:border-slate-600 shadow-sm'
      }`}
    >
      <div className="flex gap-3.5 overflow-hidden w-full">
        <button 
          onClick={() => onToggle(task.id)}
          className={`mt-0.5 transition-colors shrink-0 ${task.completed ? 'text-indigo-500' : 'text-slate-500 hover:text-indigo-400'}`}
        >
          {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
        </button>
        
        <div className="flex flex-col gap-1.5 overflow-hidden w-full min-w-0">
          <div className="flex flex-col">
             <span className={`text-sm font-medium transition-all truncate leading-relaxed ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
              {task.title}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category Pill */}
            <span className={`text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border ${categoryStyle}`}>
              {task.category}
            </span>

            {/* UE Badge */}
            {task.ue && (
              <div className="flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded border border-slate-600 bg-slate-700/50 text-slate-300">
                <BookOpen className="w-2.5 h-2.5 opacity-70" />
                <span className="truncate max-w-[80px]">{task.ue}</span>
              </div>
            )}

            {/* Date Range */}
            {(task.startDate || task.dueDate) && (
              <div className={`flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded border ${
                 isOverdue ? 'text-red-400 border-red-500/20 bg-red-500/10' :
                 isDueToday ? 'text-amber-400 border-amber-500/20 bg-amber-500/10' :
                 'text-slate-400 border-slate-700 bg-slate-800/50'
              }`}>
                <Calendar className="w-3 h-3" />
                <span>
                  {task.startDate ? formatDate(task.startDate) : ''}
                  {task.startDate && task.dueDate ? ' - ' : ''}
                  {task.dueDate ? formatDate(task.dueDate) : ''}
                </span>
              </div>
            )}

            {/* Tags */}
            {task.tags && task.tags.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-hidden">
                {task.tags.map((tag, i) => (
                  <span key={i} className="flex items-center gap-0.5 text-[10px] text-slate-400 bg-slate-700/30 px-1.5 py-0.5 rounded border border-slate-700/50 whitespace-nowrap">
                    <TagIcon className="w-2.5 h-2.5 opacity-70" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <button 
        onClick={() => onDelete(task.id)}
        className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-red-400 transition-all rounded-md hover:bg-red-500/10 shrink-0 ml-2"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};