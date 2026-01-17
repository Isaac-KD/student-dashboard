import React, { useState } from 'react';
import { X, Plus, Trash2, Settings } from 'lucide-react';
import { CategoryDef, CATEGORY_COLORS } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryDef[];
  onUpdateCategories: (categories: CategoryDef[]) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, categories, onUpdateCategories }) => {
  const [newCatName, setNewCatName] = useState('');
  const [selectedColor, setSelectedColor] = useState('blue');

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    
    // Avoid duplicates
    if (categories.some(c => c.name.toLowerCase() === newCatName.trim().toLowerCase())) {
        alert("Cette catégorie existe déjà !");
        return;
    }

    const newCat: CategoryDef = {
      id: crypto.randomUUID(),
      name: newCatName.trim(),
      color: selectedColor
    };

    onUpdateCategories([...categories, newCat]);
    setNewCatName('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Supprimer cette catégorie ?')) {
      onUpdateCategories(categories.filter(c => c.id !== id));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-800/50">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-indigo-400" />
            Paramètres & Catégories
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Gérer les catégories</h3>
          
          {/* List */}
          <div className="space-y-2 mb-6 max-h-[200px] overflow-y-auto custom-scrollbar pr-1">
            {categories.map(cat => {
               const colorDef = CATEGORY_COLORS[cat.color] || CATEGORY_COLORS.slate;
               return (
                <div key={cat.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50 border border-slate-700/50">
                    <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded-full ${colorDef.bg.replace('/10', '')} border ${colorDef.border}`}></div>
                        <span className="text-slate-200 font-medium">{cat.name}</span>
                    </div>
                    <button 
                        onClick={() => handleDelete(cat.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
               );
            })}
          </div>

          {/* Add New */}
          <form onSubmit={handleAdd} className="bg-slate-800 p-4 rounded-xl border border-slate-700">
             <label className="block text-xs text-slate-500 font-medium mb-2">Ajouter une nouvelle catégorie</label>
             <div className="flex gap-2 mb-3">
               <input
                 type="text"
                 value={newCatName}
                 onChange={(e) => setNewCatName(e.target.value)}
                 placeholder="Nom (ex: Sport)"
                 className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
               />
               <button 
                type="submit"
                disabled={!newCatName.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-2 rounded-lg transition-colors"
               >
                 <Plus className="w-5 h-5" />
               </button>
             </div>
             
             {/* Color Picker */}
             <div className="flex gap-2 flex-wrap">
                {Object.keys(CATEGORY_COLORS).map(colorKey => {
                    const c = CATEGORY_COLORS[colorKey];
                    const isSelected = selectedColor === colorKey;
                    return (
                        <button
                          key={colorKey}
                          type="button"
                          onClick={() => setSelectedColor(colorKey)}
                          className={`w-6 h-6 rounded-full border transition-all ${c.bg.replace('/10', '')} ${isSelected ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100 border-transparent'}`}
                        />
                    );
                })}
             </div>
          </form>
        </div>
      </div>
    </div>
  );
};