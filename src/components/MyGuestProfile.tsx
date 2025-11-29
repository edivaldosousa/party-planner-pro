import React, { useState } from 'react';
import { Guest } from '../types';
import { UserCircleIcon, PlusIcon, TrashIcon, MailIcon, PhoneIcon } from './Icons';

interface MyGuestProfileProps {
  guest: Guest;
  onUpdateGuest: (guest: Guest) => void;
}

const MyGuestProfile: React.FC<MyGuestProfileProps> = ({ guest, onUpdateGuest }) => {
  const [companions, setCompanions] = useState(guest.companions);
  const [companionName, setCompanionName] = useState('');

  const handleAddCompanion = () => {
    if (companionName.trim()) {
      const newCompanions = [...companions, { name: companionName.trim() }];
      setCompanions(newCompanions);
      onUpdateGuest({ ...guest, companions: newCompanions });
      setCompanionName('');
    }
  };

  const handleRemoveCompanion = (indexToRemove: number) => {
    const newCompanions = companions.filter((_, index) => index !== indexToRemove);
    setCompanions(newCompanions);
    onUpdateGuest({ ...guest, companions: newCompanions });
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><UserCircleIcon /> Meu Perfil de Convidado</h2>
      <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg space-y-6">
        <div>
            <h3 className="text-xl font-semibold text-white mb-4">Meus Dados</h3>
            <div className="space-y-2 text-gray-300">
                <p><strong className="font-medium text-white">Nome:</strong> {guest.name}</p>
                <p className="flex items-center gap-2"><MailIcon className="w-5 h-5 text-purple-400"/> {guest.email}</p>
                <p className="flex items-center gap-2"><PhoneIcon className="w-5 h-5 text-purple-400"/> {guest.phone}</p>
            </div>
        </div>

        <div className="pt-6 border-t border-slate-700">
            <h3 className="text-xl font-semibold text-white mb-4">Meus Acompanhantes ({companions.length})</h3>
            <div className="space-y-3 mb-4">
                {companions.length > 0 ? (
                    companions.map((comp, index) => (
                        <div key={index} className="flex justify-between items-center bg-slate-700/50 p-3 rounded-md">
                            <span className="text-white">{comp.name}</span>
                            <button onClick={() => handleRemoveCompanion(index)} className="p-1 text-red-500 hover:text-red-400 transition">
                                <TrashIcon />
                            </button>
                        </div>
                    ))
                ) : (
                    <p className="text-gray-400">Você não adicionou nenhum acompanhante.</p>
                )}
            </div>

            <div>
                <label htmlFor="companionName" className="block text-sm font-medium text-gray-300 mb-2">Adicionar Acompanhante</label>
                 <div className="flex gap-2">
                    <input 
                        type="text" 
                        id="companionName"
                        placeholder="Nome do acompanhante" 
                        value={companionName} 
                        onChange={(e) => setCompanionName(e.target.value)} 
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-2 focus:ring-2 focus:ring-purple-500" 
                    />
                    <button 
                        onClick={handleAddCompanion} 
                        className="bg-purple-600 text-white px-4 rounded-md hover:bg-purple-700 transition"
                        title="Adicionar Acompanhante"
                    >
                        <PlusIcon />
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MyGuestProfile;
