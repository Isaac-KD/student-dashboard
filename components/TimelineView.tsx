import React, { useLayoutEffect, useRef, useMemo } from 'react';
import { Task, CategoryDef, CATEGORY_COLORS } from '../types';
import { Calendar as CalendarIcon } from 'lucide-react';

interface TimelineViewProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  categories: CategoryDef[];
}

const COL_WIDTH = 60; 
const TASK_HEIGHT = 28; 
const ROW_PADDING = 8; 
const HEADER_HEIGHT = 40; 
const TITLE_HEIGHT = 50; // Hauteur de la barre de titre

// Interface extension for layout calculation
interface ProcessedTask extends Task {
  startDateObj: Date;
  endDateObj: Date;
  laneIndex: number;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ tasks, onToggle, categories }) => {
  const rightContainerRef = useRef<HTMLDivElement>(null);
  const leftContainerRef = useRef<HTMLDivElement>(null);
  
  // 1. Prepare Data & Layout
  const { groupedTasks, sortedUEs, startDate, totalDays, dates } = useMemo(() => {
    // Filter tasks that have at least a Due Date or a Start Date.
    const activeTasks = tasks.filter(t => !t.completed && (t.dueDate || t.startDate));

    if (activeTasks.length === 0) {
      return { groupedTasks: {}, sortedUEs: [], startDate: new Date(), totalDays: 0, dates: [] };
    }

    // Determine Global View Range
    const today = new Date();
    today.setHours(0,0,0,0);
    
    let minDate = new Date(today);
    minDate.setDate(minDate.getDate() - 3);
    
    let maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 14);

    // Initial Process: normalize dates
    let taskData: ProcessedTask[] = activeTasks.map(t => {
      let end = t.dueDate ? new Date(t.dueDate) : new Date(t.startDate!); 
      let start = t.startDate ? new Date(t.startDate) : new Date(t.createdAt); 
      
      if (!t.startDate && t.dueDate) {
         const proposedStart = new Date(end);
         proposedStart.setDate(proposedStart.getDate() - 2);
         if (proposedStart > start) start = proposedStart; 
      }

      start.setHours(0,0,0,0);
      end.setHours(0,0,0,0);

      if (start > end) start = new Date(end);
      
      return { 
        ...t, 
        startDateObj: start, 
        endDateObj: end,
        laneIndex: 0 
      };
    });

    taskData.forEach(t => {
      if (t.startDateObj < minDate) minDate = new Date(t.startDateObj);
      if (t.endDateObj > maxDate) maxDate = new Date(t.endDateObj);
    });

    minDate.setDate(minDate.getDate() - 2);
    maxDate.setDate(maxDate.getDate() + 5);

    const totalDays = Math.ceil((maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24));
    
    const datesArray = Array.from({ length: totalDays }, (_, i) => {
      const d = new Date(minDate);
      d.setDate(d.getDate() + i);
      return d;
    });

    const grouped: Record<string, { tasks: ProcessedTask[], maxLanes: number }> = {};
    const ues = Array.from(new Set(taskData.map(t => t.ue || 'Divers / Général')));
    
    ues.forEach(ueName => {
      let ueTasks = taskData.filter(t => (t.ue || 'Divers / Général') === ueName);
      
      ueTasks.sort((a, b) => {
        if (a.startDateObj.getTime() !== b.startDateObj.getTime()) {
          return a.startDateObj.getTime() - b.startDateObj.getTime();
        }
        return b.endDateObj.getTime() - a.endDateObj.getTime(); 
      });

      const lanes: number[] = []; 
      
      ueTasks.forEach(task => {
         let placed = false;
         for(let i=0; i<lanes.length; i++) {
            if (task.startDateObj.getTime() > lanes[i]) {
               task.laneIndex = i;
               lanes[i] = task.endDateObj.getTime();
               placed = true;
               break;
            }
         }
         if (!placed) {
            task.laneIndex = lanes.length;
            lanes.push(task.endDateObj.getTime());
         }
      });

      grouped[ueName] = {
        tasks: ueTasks,
        maxLanes: lanes.length
      };
    });

    const sortedUEsList = ues.sort((a, b) => {
       if (a === 'Divers / Général') return 1;
       if (b === 'Divers / Général') return -1;
       return a.localeCompare(b);
    });

    return { 
      groupedTasks: grouped, 
      sortedUEs: sortedUEsList,
      startDate: minDate, 
      totalDays,
      dates: datesArray 
    };
  }, [tasks]);

  // Calculate dynamic height
  const containerHeight = useMemo(() => {
    if (sortedUEs.length === 0) return 256; 
    
    // Correction: Include TITLE_HEIGHT (50px) in calculation
    let totalHeight = TITLE_HEIGHT + HEADER_HEIGHT; 
    
    sortedUEs.forEach(ueName => {
      const { maxLanes } = groupedTasks[ueName];
      const rowHeight = (maxLanes * (TASK_HEIGHT + 4)) + (ROW_PADDING * 2);
      totalHeight += rowHeight;
      totalHeight += 1; // border
    });

    // Min 200px, Max 9600px. Buffer 20px.
    return Math.min(Math.max(totalHeight + 20, 200), 9600);
  }, [sortedUEs, groupedTasks]);

  useLayoutEffect(() => {
    if (rightContainerRef.current && dates.length > 0) {
      const today = new Date();
      today.setHours(0,0,0,0);
      const diffTime = today.getTime() - startDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays >= 0) {
        const scrollPos = (diffDays * COL_WIDTH) - (rightContainerRef.current.clientWidth / 2) + (COL_WIDTH / 2);
        rightContainerRef.current.scrollLeft = scrollPos;
      }
    }
  }, [startDate, dates.length]);

  const handleRightScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (leftContainerRef.current) {
        leftContainerRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  if (sortedUEs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-slate-700 rounded-xl bg-slate-800/30">
        <CalendarIcon className="w-8 h-8 text-slate-500 mb-3" />
        <p className="text-slate-400 font-medium">Aucune tâche planifiée.</p>
        <p className="text-slate-600 text-sm mt-1">Ajoutez une date (début ou fin) pour voir la timeline.</p>
      </div>
    );
  }

  const getDayLabel = (date: Date) => {
    return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  };

  const getTaskStyle = (catName: string) => {
    const catDef = categories.find(c => c.name === catName);
    const colorKey = catDef ? catDef.color : 'slate';
    const c = CATEGORY_COLORS[colorKey] || CATEGORY_COLORS.slate;
    return `${c.bg.replace('/10', '/20')} ${c.text.replace('400', '200')} ${c.border.replace('/20', '/30')}`;
  };

  return (
    <div 
      className="flex flex-col bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl transition-all duration-300"
      style={{ height: containerHeight }}
    >
      {/* Top Controls - Fixed Height 50px */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700 z-20 h-[50px] shrink-0">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-indigo-400" /> 
          Planning par UE
        </h3>
        <div className="flex items-center gap-4 text-xs">
          {categories.slice(0, 3).map(cat => {
              const colorKey = cat.color;
              const c = CATEGORY_COLORS[colorKey] || CATEGORY_COLORS.slate;
              return (
                <div key={cat.id} className="flex items-center gap-1.5 hidden sm:flex">
                    <span className={`w-3 h-3 rounded ${c.bg} border ${c.border}`}></span> {cat.name}
                </div>
              );
          })}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Sidebar (Synced Scroll) */}
        <div 
          ref={leftContainerRef}
          className="w-40 md:w-56 flex-shrink-0 bg-slate-800/50 border-r border-slate-700 z-10 flex flex-col shadow-xl overflow-hidden"
        >
           {/* Header Placeholder (Sticky) - Fixed Height 40px */}
           <div className="h-[40px] border-b border-slate-700 bg-slate-800 sticky top-0 z-40 box-border shrink-0"></div> 
           
           <div className="py-4 space-y-0 relative">
               {sortedUEs.map((ueName) => {
                 const groupInfo = groupedTasks[ueName];
                 const rowHeight = (groupInfo.maxLanes * (TASK_HEIGHT + 4)) + (ROW_PADDING * 2);

                 return (
                   <div key={ueName} className="px-4 flex items-center border-b border-slate-700/30 bg-slate-800/20" style={{ height: rowHeight }}>
                      <div className="truncate text-sm font-medium text-slate-200" title={ueName}>
                        {ueName}
                      </div>
                   </div>
                 );
               })}
           </div>
        </div>

        {/* Right Side (Scroll Master) */}
        <div 
          ref={rightContainerRef}
          onScroll={handleRightScroll}
          className="flex-1 overflow-x-auto overflow-y-auto relative bg-slate-900/50 custom-scrollbar"
        >
          <div style={{ width: totalDays * COL_WIDTH, minWidth: '100%' }} className="relative">
            
            {/* Header Dates - Fixed Height 40px */}
            <div className="flex border-b border-slate-700 sticky top-0 bg-slate-800 z-40 box-border" style={{ height: HEADER_HEIGHT }}>
              {dates.map((date, i) => (
                <div 
                  key={i} 
                  className={`flex-shrink-0 border-r border-slate-700/50 flex items-center justify-center text-xs font-medium uppercase tracking-wider box-border
                    ${isToday(date) ? 'bg-indigo-500/10 text-indigo-400' : 'text-slate-500'}
                  `}
                  style={{ width: COL_WIDTH }}
                >
                  {getDayLabel(date)}
                </div>
              ))}
            </div>

            <div className="relative py-4">
              {/* Grid Lines */}
              <div className="absolute inset-0 flex pointer-events-none h-full">
                {dates.map((_, i) => (
                   <div key={i} className="flex-shrink-0 border-r border-slate-800/60 h-full" style={{ width: COL_WIDTH }}></div>
                ))}
              </div>

              {/* Today Marker */}
              {(() => {
                const todayIndex = dates.findIndex(d => isToday(d));
                if (todayIndex !== -1) {
                   return (
                     <div 
                       className="absolute top-0 bottom-0 border-l-2 border-indigo-500 z-0 pointer-events-none h-full"
                       style={{ left: todayIndex * COL_WIDTH + (COL_WIDTH/2) }}
                     />
                   )
                }
                return null;
              })()}

              {/* Tasks */}
              {sortedUEs.map((ueName) => {
                const { tasks: ueTasks, maxLanes } = groupedTasks[ueName];
                const rowHeight = (maxLanes * (TASK_HEIGHT + 4)) + (ROW_PADDING * 2);
                
                return (
                  <div key={ueName} className="relative w-full border-b border-slate-700/30" style={{ height: rowHeight }}>
                    {ueTasks.map((task) => {
                      const startDiff = (task.startDateObj.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
                      const duration = (task.endDateObj.getTime() - task.startDateObj.getTime()) / (1000 * 60 * 60 * 24) + 1;
                      const topPosition = ROW_PADDING + (task.laneIndex * (TASK_HEIGHT + 4));

                      return (
                        <div 
                          key={task.id}
                          className="absolute rounded-md transition-all group z-10 hover:z-20 hover:scale-[1.02]"
                          style={{
                            left: startDiff * COL_WIDTH + 4,
                            width: Math.max(duration * COL_WIDTH - 8, COL_WIDTH - 8),
                            top: topPosition,
                            height: TASK_HEIGHT
                          }}
                        >
                           <div
                              onClick={() => onToggle(task.id)}
                              className={`w-full h-full rounded-md border text-[11px] flex items-center px-2 cursor-pointer shadow-sm hover:brightness-110 overflow-hidden whitespace-nowrap ${getTaskStyle(task.category)}`}
                           >
                              <span className="truncate font-medium">{task.title}</span>
                           </div>
                          
                          <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-slate-600 text-slate-100 text-xs rounded px-2 py-1 -top-8 left-0 whitespace-nowrap z-50 shadow-xl pointer-events-none">
                            <span className="font-bold">{task.title}</span> <br/>
                            {task.startDateObj.toLocaleDateString()} - {task.endDateObj.toLocaleDateString()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};