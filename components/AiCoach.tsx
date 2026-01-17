import React, { useState } from 'react';
import { Sparkles, RefreshCw, AlertTriangle, Lightbulb, Zap } from 'lucide-react';
import { Task, Habit, AiInsight } from '../types';
import { generateProductivityInsight } from '../services/geminiService';

interface AiCoachProps {
  tasks: Task[];
  habits: Habit[];
}

export const AiCoach: React.FC<AiCoachProps> = ({ tasks, habits }) => {
  const [insight, setInsight] = useState<AiInsight | null>(null);
  const [loading, setLoading] = useState(false);

  const getInsight = async () => {
    setLoading(true);
    const result = await generateProductivityInsight(tasks, habits);
    setInsight(result);
    setLoading(false);
  };

  const getIcon = (type?: AiInsight['type']) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'tip': return <Lightbulb className="w-5 h-5 text-yellow-400" />;
      case 'motivation': 
      default: return <Zap className="w-5 h-5 text-indigo-400" />;
    }
  };

  const getBgColor = (type?: AiInsight['type']) => {
    switch (type) {
      case 'warning': return 'bg-amber-500/10 border-amber-500/20';
      case 'tip': return 'bg-yellow-500/10 border-yellow-500/20';
      case 'motivation': return 'bg-indigo-500/10 border-indigo-500/20';
      default: return 'bg-slate-800 border-slate-700';
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-slate-800 p-6 shadow-xl">
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-indigo-500/20 blur-3xl rounded-full"></div>
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <h3 className="font-semibold text-white">AI Assistant</h3>
        </div>
        <button
          onClick={getInsight}
          disabled={loading}
          className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors disabled:opacity-50"
          title="Analyser ma journée"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="min-h-[80px] flex items-center justify-center relative z-10">
        {!insight && !loading && (
          <p className="text-slate-500 text-sm text-center italic">
            Clique sur le bouton pour analyser ta charge de travail et recevoir un conseil.
          </p>
        )}
        
        {loading && (
          <div className="flex flex-col items-center gap-2">
            <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping"></div>
            <span className="text-xs text-indigo-300">Analyse en cours...</span>
          </div>
        )}

        {insight && !loading && (
          <div className={`w-full p-4 rounded-xl border ${getBgColor(insight.type)} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
             <div className="flex gap-3">
               <div className="mt-0.5">{getIcon(insight.type)}</div>
               <p className="text-sm text-slate-200 leading-relaxed font-medium">
                 "{insight.message}"
               </p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};