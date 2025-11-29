
import React, { useState } from 'react';
import { ChecklistItem } from '../types';
import { ChecklistIcon, PlusIcon, TrashIcon } from './Icons';

interface ChecklistManagerProps {
  checklist: ChecklistItem[];
  onAddItem: (text: string) => void;
  onToggleItem: (id: number) => void;
  onRemoveItem: (id: number) => void;
}

const ChecklistManager: React.FC<ChecklistManagerProps> = ({ checklist, onAddItem, onToggleItem, onRemoveItem }) => {
  const [newItemText, setNewItemText] = useState('');

  const handleAdd = () => {
    if (newItemText.trim()) {
      onAddItem(newItemText.trim());
      setNewItemText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd();
    }
  };

  const completedCount = checklist.filter(item => item.completed).length;
  const totalCount = checklist.length;
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><ChecklistIcon /> Checklist do Evento</h2>
      
      <div className="grid md:grid-cols-3 gap-6">
        {/* Progress Section */}
        <div className="md:col-span-3 bg-slate-800/50 p-6 rounded-lg shadow-lg">
             <div className="flex justify-between items-center mb-2">
                <span className="text-gray-300 font-medium">Progresso</span>
                <span className="text-purple-400 font-bold">{Math.round(progressPercentage)}%</span>
             </div>
             <div className="w-full bg-slate-700 rounded-full h-4 overflow-hidden">
                <div 
                    className="bg-gradient-to-r from-purple-600 to-indigo-500 h-4 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                ></div>
             </div>
             <p className="text-sm text-gray-400 mt-2 text-center">
                 {completedCount} de {totalCount} tarefas concluídas
             </p>
        </div>

        {/* List Section */}
        <div className="md:col-span-3 bg-slate-800/50 p-6 rounded-lg shadow-lg">
            <div className="flex gap-2 mb-6">
                <input
                    type="text"
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Adicionar nova tarefa..."
                    className="flex-1 bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 transition"
                />
                <button 
                    onClick={handleAdd}
                    disabled={!newItemText.trim()}
                    className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 rounded-md transition flex items-center gap-2 font-bold"
                >
                    <PlusIcon /> Adicionar
                </button>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                {checklist.length > 0 ? checklist.map(item => (
                    <div 
                        key={item.id} 
                        className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                            item.completed ? 'bg-slate-700/30' : 'bg-slate-700/80 hover:bg-slate-700'
                        }`}
                    >
                        <div className="flex items-center gap-4 flex-1">
                            <input
                                type="checkbox"
                                checked={item.completed}
                                onChange={() => onToggleItem(item.id)}
                                className="w-6 h-6 rounded border-slate-500 text-purple-600 focus:ring-purple-500 bg-slate-800 cursor-pointer"
                            />
                            <span 
                                className={`text-lg transition-all cursor-pointer select-none ${
                                    item.completed ? 'text-gray-500 line-through' : 'text-white'
                                }`}
                                onClick={() => onToggleItem(item.id)}
                            >
                                {item.text}
                            </span>
                        </div>
                        <button 
                            onClick={() => onRemoveItem(item.id)}
                            className="p-2 text-gray-500 hover:text-red-500 transition ml-2"
                            title="Remover tarefa"
                        >
                            <TrashIcon className="w-5 h-5" />
                        </button>
                    </div>
                )) : (
                    <div className="text-center text-gray-500 py-12 border-2 border-dashed border-slate-700 rounded-lg">
                        <p>Sua lista está vazia.</p>
                        <p className="text-sm mt-1">Adicione tarefas para começar a organizar seu evento!</p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChecklistManager;
