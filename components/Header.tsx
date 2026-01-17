import React from 'react';
import { Terminal, Calendar, Clock } from 'lucide-react';

export const Header: React.FC = () => {
  const [date, setDate] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setDate(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
  };

  return (
    <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 pb-6 border-b border-slate-700">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
          <Terminal className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Student Dashboard</h1>
          <p className="text-slate-400 text-sm">Vue globale & Focus</p>
        </div>
      </div>
      
      <div className="flex gap-4 mt-4 md:mt-0 text-slate-400 bg-slate-800/50 p-2 rounded-lg border border-slate-700/50">
        <div className="flex items-center gap-2 px-3">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span className="capitalize text-sm font-medium">{formatDate(date)}</span>
        </div>
        <div className="w-px h-5 bg-slate-700 self-center"></div>
        <div className="flex items-center gap-2 px-3">
          <Clock className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-mono">
            {date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </header>
  );
};