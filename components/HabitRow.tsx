import React from 'react';
import { Flame, Check } from 'lucide-react';
import { Habit } from '../types';

interface HabitRowProps {
  habit: Habit;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const HabitRow: React.FC<HabitRowProps> = ({ habit, onToggle, onDelete }) => {
  return (
    <div className="flex items-center justify-between p-3 bg-slate-800 rounded-xl border border-slate-700 mb-2">
      <div className="flex items-center gap-3">
        <button
          onClick={() => onToggle(habit.id)}
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
            habit.completedToday
              ? 'bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-500/30'
              : 'bg-slate-700 text-slate-500 hover:bg-slate-600'
          }`}
        >
          <Check className="w-5 h-5" strokeWidth={3} />
        </button>
        <div>
          <h4 className="text-sm font-medium text-slate-200">{habit.title}</h4>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border ${
          habit.streak > 0 
            ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' 
            : 'bg-slate-700/50 border-transparent text-slate-500'
        }`}>
          <Flame className={`w-3.5 h-3.5 ${habit.streak > 0 ? 'fill-orange-400' : ''}`} />
          <span className="text-xs font-bold">{habit.streak}</span>
        </div>
        <button 
           onClick={() => onDelete(habit.id)}
           className="text-xs text-slate-600 hover:text-red-400 transition-colors"
        >
          ×
        </button>
      </div>
    </div>
  );
};