import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { UsersGroupIcon } from './Icons';

interface TeamManagerProps {
    allOrganizers: User[];
    editorIds: number[];
    onUpdateEditors: (editorIds: number[]) => void;
}

const TeamManager: React.FC<TeamManagerProps> = ({ allOrganizers, editorIds, onUpdateEditors }) => {
    const [selectedIds, setSelectedIds] = useState<number[]>(editorIds);

    useEffect(() => {
        setSelectedIds(editorIds);
    }, [editorIds]);

    const handleToggleEditor = (id: number) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(editorId => editorId !== id) : [...prev, id]
        );
    };

    const handleSaveChanges = () => {
        onUpdateEditors(selectedIds);
        alert('Equipe salva com sucesso!');
    };

    return (
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><UsersGroupIcon /> Gerenciar Equipe</h2>
            <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold text-white mb-2">Editores do Evento</h3>
                <p className="text-gray-400 mb-6">Selecione quais organizadores terão permissão para editar todos os aspectos deste evento. Somente o criador do evento pode gerenciar esta equipe.</p>

                <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                    {allOrganizers.length > 0 ? (
                        allOrganizers.map(user => (
                             <label key={user.id} htmlFor={`editor-${user.id}`} className="flex items-center gap-3 p-3 rounded-md hover:bg-slate-700/50 cursor-pointer transition bg-slate-700">
                                <input
                                    type="checkbox"
                                    id={`editor-${user.id}`}
                                    checked={selectedIds.includes(user.id)}
                                    onChange={() => handleToggleEditor(user.id)}
                                    className="h-5 w-5 rounded bg-slate-800 border-slate-600 text-purple-500 focus:ring-purple-600"
                                />
                                <span className="text-white font-medium">{user.username}</span>
                            </label>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 py-8">Não há outros organizadores disponíveis para adicionar à equipe.</p>
                    )}
                </div>

                <div className="mt-6 pt-6 border-t border-slate-700">
                    <button
                        onClick={handleSaveChanges}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-teal-500 hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition"
                    >
                        Salvar Alterações na Equipe
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TeamManager;
