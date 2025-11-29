
import React, { useState } from 'react';
import { TimelineItem } from '../types';
import { ClockIcon, PlusIcon, TrashIcon, PencilIcon } from './Icons';
import Modal from './Modal';

interface TimelineManagerProps {
  timeline: TimelineItem[];
  onAddItem: (item: Omit<TimelineItem, 'id'>) => void;
  onUpdateItem: (item: TimelineItem) => void;
  onRemoveItem: (id: number) => void;
  isOrganizer: boolean;
}

const TimelineManager: React.FC<TimelineManagerProps> = ({ timeline, onAddItem, onUpdateItem, onRemoveItem, isOrganizer }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [newItem, setNewItem] = useState({ time: '', title: '', description: '' });

    const handleSave = () => {
        if (newItem.time && newItem.title) {
            if (editingId) {
                onUpdateItem({ ...newItem, id: editingId });
            } else {
                onAddItem(newItem);
            }
            setIsModalOpen(false);
            setNewItem({ time: '', title: '', description: '' });
            setEditingId(null);
        }
    };

    const handleEditClick = (item: TimelineItem) => {
        setNewItem({
            time: item.time,
            title: item.title,
            description: item.description
        });
        setEditingId(item.id);
        setIsModalOpen(true);
    };

    const handleAddNewClick = () => {
        setNewItem({ time: '', title: '', description: '' });
        setEditingId(null);
        setIsModalOpen(true);
    };

    // Sort by time
    const sortedTimeline = [...timeline].sort((a, b) => a.time.localeCompare(b.time));

    return (
        <div className="animate-fade-in">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white flex items-center gap-3"><ClockIcon /> Cronograma do Evento</h2>
                {isOrganizer && (
                    <button 
                        onClick={handleAddNewClick}
                        className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition"
                    >
                        <PlusIcon /> Adicionar Atividade
                    </button>
                )}
            </div>

            <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg relative">
                 {/* Vertical Line */}
                <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-slate-600 hidden md:block"></div>

                <div className="space-y-8">
                    {sortedTimeline.length > 0 ? sortedTimeline.map((item, index) => (
                        <div key={item.id} className="relative flex flex-col md:flex-row gap-4 md:gap-8 items-start group">
                            {/* Dot on Line */}
                            <div className="hidden md:block absolute left-[7px] top-1 w-4 h-4 rounded-full bg-purple-500 border-4 border-slate-800 z-10"></div>
                            
                            {/* Time */}
                            <div className="md:w-24 flex-shrink-0 pt-1">
                                <span className="bg-slate-700 text-white font-bold px-3 py-1 rounded-md text-sm border border-slate-600 shadow-sm whitespace-nowrap">
                                    {item.time}
                                </span>
                            </div>

                            {/* Content */}
                            <div className="flex-1 bg-slate-700/40 p-4 rounded-lg border border-slate-700/50 hover:bg-slate-700/60 transition w-full">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-lg font-bold text-white">{item.title}</h3>
                                    {isOrganizer && (
                                        <div className="flex gap-2">
                                             <button onClick={() => handleEditClick(item)} className="text-gray-500 hover:text-blue-400 transition" title="Editar">
                                                <PencilIcon className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => onRemoveItem(item.id)} className="text-gray-500 hover:text-red-500 transition" title="Remover">
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                                {item.description && (
                                    <p className="text-gray-300 mt-2 text-sm">{item.description}</p>
                                )}
                            </div>
                        </div>
                    )) : (
                        <div className="text-center text-gray-500 py-12">
                            <ClockIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>Nenhuma atividade programada ainda.</p>
                            {isOrganizer && <p className="text-sm">Defina os horários para manter tudo organizado!</p>}
                        </div>
                    )}
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? "Editar Atividade" : "Adicionar Atividade"}>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Horário</label>
                        <input
                            type="time"
                            value={newItem.time}
                            onChange={(e) => setNewItem({ ...newItem, time: e.target.value })}
                            className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Título da Atividade</label>
                        <input
                            type="text"
                            placeholder="Ex: Chegada dos Convidados, Brinde, Jantar..."
                            value={newItem.title}
                            onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                            className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Descrição (Opcional)</label>
                        <textarea
                            rows={3}
                            placeholder="Detalhes adicionais..."
                            value={newItem.description}
                            onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                            className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3"
                        />
                    </div>
                    <button onClick={handleSave} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition">
                        {editingId ? "Salvar Alterações" : "Adicionar"}
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default TimelineManager;
