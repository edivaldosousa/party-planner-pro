import React, { useState, useEffect } from 'react';
import { Guest, User, UserRole } from '../types';
import { UsersIcon, MailIcon, PhoneIcon, WhatsAppIcon, PlusIcon, TrashIcon, DownloadIcon, PencilIcon } from './Icons';
import Modal from './Modal';

interface GuestManagerProps {
  guests: Guest[];
  users: User[];
  onAddGuest: (guest: Omit<Guest, 'id'> & { role: UserRole }) => void;
  onUpdateGuest: (guest: Guest & { role: UserRole }) => void;
  onRemoveGuest: (id: number) => void;
  guestCount: number;
}

const GuestRow: React.FC<{ guest: Guest, onRemove: (id: number) => void, onEdit: (guest: Guest) => void }> = ({ guest, onRemove, onEdit }) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center bg-slate-700/50 p-4 rounded-lg transition-all duration-200 hover:scale-[1.02] hover:bg-slate-700 hover:shadow-lg hover:shadow-purple-500/10">
        <div className="flex flex-col">
            <span className="font-semibold text-white">{guest.name} {guest.companions.length > 0 && `(+${guest.companions.length})`}</span>
            <span className="text-sm text-gray-400 flex items-center gap-2"><MailIcon className="w-4 h-4" /> {guest.email}</span>
            <span className="text-sm text-gray-400 flex items-center gap-2"><PhoneIcon className="w-4 h-4" /> {guest.phone}</span>
        </div>
        <div className="flex items-center justify-start md:justify-center gap-2">
            <a href={`mailto:${guest.email}`} title="Enviar e-mail para este convidado" className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full text-white transition-transform transform hover:scale-110"><MailIcon className="w-5 h-5" /></a>
            <a href={`https://wa.me/${guest.phone}`} title="Iniciar conversa no WhatsApp" target="_blank" rel="noopener noreferrer" className="p-2 bg-green-500 hover:bg-green-600 rounded-full text-white transition-transform transform hover:scale-110"><WhatsAppIcon className="w-5 h-5" /></a>
        </div>
        <div className="flex justify-end gap-2">
            <button onClick={() => onEdit(guest)} title="Editar este convidado" className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full text-white transition-transform transform hover:scale-110"><PencilIcon className="w-5 h-5" /></button>
            <button onClick={() => onRemove(guest.id)} title="Remover este convidado" className="p-2 bg-red-600 hover:bg-red-700 rounded-full text-white transition-transform transform hover:scale-110"><TrashIcon className="w-5 h-5" /></button>
        </div>
    </div>
);

const GuestManager: React.FC<GuestManagerProps> = ({ guests, users, onAddGuest, onUpdateGuest, onRemoveGuest, guestCount }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const getInitialGuestState = () => ({ name: '', phone: '', email: '', companions: [] as {name: string}[], role: 'guest' as UserRole});
  const [guestData, setGuestData] = useState(getInitialGuestState());
  const [companionName, setCompanionName] = useState('');

  useEffect(() => {
    if (isModalOpen) {
      if (editingGuest) {
        const user = users.find(u => u.id === editingGuest.userId);
        setGuestData({
            name: editingGuest.name,
            phone: editingGuest.phone,
            email: editingGuest.email,
            companions: editingGuest.companions,
            role: user?.role || 'guest'
        });
      }
    } else {
      setGuestData(getInitialGuestState());
    }
  }, [isModalOpen, editingGuest, users]);

  const handleOpenAddModal = () => {
    setEditingGuest(null);
    setIsModalOpen(true);
  };
  
  const handleOpenEditModal = (guest: Guest) => {
    setEditingGuest(guest);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (guestData.name && (guestData.phone || guestData.email)) {
      if(editingGuest) {
        onUpdateGuest({ ...editingGuest, ...guestData });
      } else {
        onAddGuest(guestData);
      }
      setIsModalOpen(false);
    }
  };
  
  const addCompanion = () => {
      if (companionName.trim()) {
          setGuestData(prev => ({...prev, companions: [...prev.companions, {name: companionName.trim()}]}));
          setCompanionName('');
      }
  };

  const removeCompanion = (index: number) => {
      setGuestData(prev => ({...prev, companions: prev.companions.filter((_, i) => i !== index)}));
  };

  const generateGuestList = () => {
    let listContent = `Lista de Convidados (${guests.length}):\n\n`;
    guests.forEach((guest, index) => {
        listContent += `${index + 1}. ${guest.name}\n   - Telefone: ${guest.phone}\n   - Email: ${guest.email}\n`;
        if (guest.companions.length > 0) {
            listContent += `   - Acompanhantes: ${guest.companions.map(c => c.name).join(', ')}\n`;
        }
        listContent += '\n';
    });

    const blob = new Blob([listContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lista_de_convidados.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><UsersIcon /> Gerenciar Convidados</h2>
      
      <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
              <div className="text-lg">
                  Total de Convidados: <span className="font-bold text-purple-400">{guests.length} / {guestCount}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={handleOpenAddModal} title="Adicionar um novo convidado à lista" className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition">
                    <PlusIcon /> Adicionar
                </button>
                <button onClick={generateGuestList} title="Baixar a lista de convidados em um arquivo de texto" className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition">
                    <DownloadIcon /> Gerar Lista
                </button>
              </div>
          </div>

          <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
            {guests.length > 0 ? guests.map(guest => (
                <GuestRow key={guest.id} guest={guest} onRemove={onRemoveGuest} onEdit={handleOpenEditModal}/>
            )) : <p className="text-center text-gray-400 py-8">Nenhum convidado adicionado ainda.</p>}
          </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingGuest ? "Editar Convidado" : "Adicionar Novo Convidado"}>
        <div className="space-y-4">
          <input type="text" placeholder="Nome" value={guestData.name} onChange={e => setGuestData({ ...guestData, name: e.target.value })} className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3" />
          <input type="tel" placeholder="Telefone (e.g., 55119...)" value={guestData.phone} onChange={e => setGuestData({ ...guestData, phone: e.target.value })} className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3" />
          <input type="email" placeholder="Email" value={guestData.email} onChange={e => setGuestData({ ...guestData, email: e.target.value })} className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3" />
          
           <div>
            <label htmlFor="guestRole" className="block text-sm font-medium text-gray-300 mb-2">Tipo de Acesso</label>
            <select
                id="guestRole"
                value={guestData.role}
                onChange={e => setGuestData({ ...guestData, role: e.target.value as UserRole })}
                className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3"
            >
                <option value="guest">Convidado Comum</option>
                <option value="organizer">Organizador (Pode Editar)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Acompanhantes</label>
            <div className="flex gap-2">
                <input type="text" placeholder="Nome do acompanhante" value={companionName} onChange={(e) => setCompanionName(e.target.value)} className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-2" />
                <button onClick={addCompanion} className="bg-purple-600 text-white px-4 rounded-md"><PlusIcon /></button>
            </div>
            <div className="mt-2 space-y-1">
                {guestData.companions.map((comp, index) => (
                    <div key={index} className="flex justify-between items-center bg-slate-600/50 p-2 rounded-md text-sm">
                        <span>{comp.name}</span>
                        <button onClick={() => removeCompanion(index)} className="text-red-500"><TrashIcon /></button>
                    </div>
                ))}
            </div>
          </div>

          <button onClick={handleSave} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition">Salvar</button>
        </div>
      </Modal>
    </div>
  );
};

export default GuestManager;