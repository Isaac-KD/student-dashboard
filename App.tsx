import React, { useState, useEffect } from 'react';
import { Plus, ListTodo, Activity, BarChart3, LayoutList, Calendar, Settings } from 'lucide-react';
import { Header } from './components/Header';
import { TaskCard } from './components/TaskCard';
import { HabitRow } from './components/HabitRow';
import { AiCoach } from './components/AiCoach';
import { CreateTaskModal } from './components/CreateTaskModal';
import { SettingsModal } from './components/SettingsModal';
import { TimelineView } from './components/TimelineView';
import { Task, Habit, CategoryDef } from './types';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';

type ViewMode = 'list' | 'timeline';

const App: React.FC = () => {
  // State
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [categories, setCategories] = useState<CategoryDef[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [newHabitTitle, setNewHabitTitle] = useState('');

  // Initial Load
  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    const savedHabits = localStorage.getItem('habits');
    const savedCategories = localStorage.getItem('categories');
    
    // Categories
    if (savedCategories) {
        setCategories(JSON.parse(savedCategories));
    } else {
        // Defaults
        setCategories([
            { id: 'cat-1', name: 'Code', color: 'blue' },
            { id: 'cat-2', name: 'Études', color: 'purple' },
            { id: 'cat-3', name: 'Perso', color: 'emerald' },
        ]);
    }

    // Tasks
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    } else {
      // --- SEED DATA ---
      const today = new Date();
      const getDateStr = (offsetDays: number) => {
        const d = new Date(today);
        d.setDate(d.getDate() + offsetDays);
        return d.toISOString().split('T')[0];
      };

      const seedTasks: Task[] = [
        {
          id: 'demo-1',
          title: 'Devoir Maison : Algèbre Linéaire',
          completed: false,
          category: 'Études',
          ue: 'UE 101 - Mathématiques',
          tags: ['maths', 'urgent'],
          startDate: getDateStr(0),
          dueDate: getDateStr(5),
          createdAt: Date.now()
        },
        {
          id: 'demo-2',
          title: 'Révisions Partiel Algèbre',
          completed: false,
          category: 'Études',
          ue: 'UE 101 - Mathématiques',
          tags: ['révision'],
          startDate: getDateStr(2),
          dueDate: getDateStr(4),
          createdAt: Date.now()
        },
        {
          id: 'demo-3',
          title: 'Projet React : Dashboard',
          completed: false,
          category: 'Code',
          ue: 'UE 202 - Web Développement',
          tags: ['frontend', 'react'],
          startDate: getDateStr(-3),
          dueDate: getDateStr(2),
          createdAt: Date.now()
        },
        {
          id: 'demo-4',
          title: 'Préparer présentation',
          completed: false,
          category: 'Perso',
          ue: '',
          tags: ['soft-skills'],
          startDate: getDateStr(1),
          dueDate: getDateStr(1),
          createdAt: Date.now()
        }
      ];
      setTasks(seedTasks);
    }

    // Habits
    if (savedHabits) {
      const parsedHabits: Habit[] = JSON.parse(savedHabits);
      const today = new Date().toISOString().split('T')[0];
      const updatedHabits = parsedHabits.map(h => {
        if (h.lastCompletedDate !== today) {
           return { ...h, completedToday: false };
        }
        return h;
      });
      setHabits(updatedHabits);
    } else {
      setHabits([{
        id: 'habit-1',
        title: 'Commit Github Quotidien',
        streak: 3,
        completedToday: false,
        lastCompletedDate: null,
        history: []
      }]);
    }
  }, []);

  // Persistence
  useEffect(() => { localStorage.setItem('tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('habits', JSON.stringify(habits)); }, [habits]);
  useEffect(() => { localStorage.setItem('categories', JSON.stringify(categories)); }, [categories]);

  // Handlers
  const handleCreateTask = (newTaskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      completed: false,
      createdAt: Date.now(),
      ...newTaskData
    };
    setTasks([...tasks, newTask]);
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      title: newHabitTitle,
      streak: 0,
      completedToday: false,
      lastCompletedDate: null,
      history: []
    };
    setHabits([...habits, newHabit]);
    setNewHabitTitle('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter(h => h.id !== id));
  };

  const toggleHabit = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    
    setHabits(habits.map(h => {
      if (h.id !== id) return h;
      
      const isCompleting = !h.completedToday;
      let newStreak = h.streak;
      
      if (isCompleting) {
         newStreak += 1;
      } else {
         newStreak = Math.max(0, newStreak - 1);
      }

      return {
        ...h,
        completedToday: isCompleting,
        streak: newStreak,
        lastCompletedDate: isCompleting ? today : (newStreak > 0 ? h.lastCompletedDate : null)
      };
    }));
  };

  // Mock data for chart visualization
  const chartData = [
    { name: 'Lun', tasks: 4 },
    { name: 'Mar', tasks: 6 },
    { name: 'Mer', tasks: 3 },
    { name: 'Jeu', tasks: 8 },
    { name: 'Ven', tasks: 5 },
    { name: 'Sam', tasks: 2 },
    { name: 'Dim', tasks: tasks.filter(t => t.completed).length }, // Real data for today
  ];

  const incompleteTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      <Header />
      
      <CreateTaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleCreateTask}
        categories={categories}
      />

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        categories={categories}
        onUpdateCategories={setCategories}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Column: Tasks (Adjusts based on view mode) */}
        <div className={`flex flex-col gap-6 ${viewMode === 'timeline' ? 'lg:col-span-12' : 'lg:col-span-7'}`}>
          
          {/* Controls Bar */}
          <div className="flex items-center justify-between">
            <div className="bg-slate-800/50 p-1 rounded-lg border border-slate-700/50 flex gap-1">
               <button 
                 onClick={() => setViewMode('list')}
                 className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'list' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
               >
                 <LayoutList className="w-4 h-4" /> Liste
               </button>
               <button 
                 onClick={() => setViewMode('timeline')}
                 className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'timeline' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
               >
                 <Calendar className="w-4 h-4" /> Timeline
               </button>
            </div>

            <div className="flex items-center gap-2">
                <button
                onClick={() => setIsSettingsOpen(true)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white p-2.5 rounded-lg border border-slate-700 transition-colors"
                title="Gérer les catégories"
                >
                <Settings className="w-4 h-4" />
                </button>
                <button
                onClick={() => setIsModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Nouvelle Tâche</span>
                </button>
            </div>
          </div>

          {/* Main Task View */}
          <div className="min-h-[400px]">
            {viewMode === 'list' ? (
              <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <div className="flex items-center gap-2 mb-3 px-1">
                    <ListTodo className="w-5 h-5 text-slate-400" />
                    <h2 className="text-lg font-semibold text-white">À faire ({incompleteTasks.length})</h2>
                  </div>
                  <div className="space-y-3">
                    {incompleteTasks.length === 0 && (
                      <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl">
                        <p className="text-slate-500">Aucune tâche en attente. Profite pour coder !</p>
                      </div>
                    )}
                    {incompleteTasks.map(task => (
                      <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} categories={categories} />
                    ))}
                  </div>
                </div>

                {completedTasks.length > 0 && (
                  <div>
                    <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-3 px-1">Terminé</h2>
                    <div className="space-y-3 opacity-70">
                      {completedTasks.map(task => (
                        <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} categories={categories} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <TimelineView tasks={tasks} onToggle={toggleTask} onDelete={deleteTask} categories={categories} />
            )}
          </div>
        </div>

        {/* Secondary Column: Habits & Stats */}
        <div className={`${viewMode === 'timeline' ? 'lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6' : 'lg:col-span-5 flex flex-col gap-6'}`}>
          
          <div className="flex flex-col h-full">
             <AiCoach tasks={tasks} habits={habits} />
          </div>

          {/* Habits Section */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6 flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                <h3 className="font-semibold text-white">Habitudes</h3>
              </div>
              <form onSubmit={addHabit} className="flex gap-2">
                 <input 
                   type="text" 
                   value={newHabitTitle}
                   onChange={(e) => setNewHabitTitle(e.target.value)}
                   placeholder="+"
                   className="bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-sm text-white focus:outline-none w-20"
                 />
                 <button type="submit" className="bg-slate-700 hover:bg-slate-600 p-1.5 rounded-md text-white">
                   <Plus className="w-4 h-4" />
                 </button>
              </form>
            </div>
            
            <div className="flex flex-col flex-1">
              {habits.length === 0 && (
                  <p className="text-slate-500 text-sm text-center py-4">Ajoute une habitude</p>
              )}
              {habits.map(habit => (
                <HabitRow key={habit.id} habit={habit} onToggle={toggleHabit} onDelete={deleteHabit} />
              ))}
            </div>
          </div>

          {/* Stats Chart */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-slate-700 p-6 flex flex-col h-full">
             <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                <h3 className="font-semibold text-white">Productivité</h3>
             </div>
             <div className="flex-1 w-full min-h-[150px]">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                   <XAxis 
                     dataKey="name" 
                     stroke="#64748b" 
                     fontSize={12} 
                     tickLine={false} 
                     axisLine={false}
                     interval={0}
                   />
                   <Tooltip 
                     cursor={{fill: '#334155', opacity: 0.2}}
                     contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                   />
                   <Bar 
                     dataKey="tasks" 
                     fill="#6366f1" 
                     radius={[4, 4, 0, 0]} 
                     barSize={20}
                   />
                 </BarChart>
               </ResponsiveContainer>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;