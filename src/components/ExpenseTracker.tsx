

import React, { useState, useEffect, useMemo } from 'react';
import { Expense, Guest } from '../types';
import { CurrencyDollarIcon, PlusIcon, TrashIcon, PencilIcon, PhoneIcon, WhatsAppIcon, MailIcon } from './Icons';
import Modal from './Modal';

interface ExpenseTrackerProps {
  expenses: Expense[];
  guests: Guest[];
  onAddExpense: (expense: Omit<Expense, 'id' | 'category'> & { category: string }) => void;
  onUpdateExpense: (expense: Expense) => void;
  onRemoveExpense: (id: number) => void;
  totalExpenses: number;
}

const EXPENSE_CATEGORIES = ['Alimentação', 'Bebidas', 'Decoração', 'Local', 'Entretenimento', 'Transporte', 'Outros'];

const CATEGORY_SUGGESTIONS: Record<string, string> = {
    'Alimentação': 'Ex: Buffet, Bolo, Salgados...',
    'Bebidas': 'Ex: Refrigerantes, Cerveja, Água...',
    'Decoração': 'Ex: Balões, Flores, Toalhas...',
    'Local': 'Ex: Aluguel do salão, Chácara...',
    'Entretenimento': 'Ex: DJ, Banda, Mágico...',
    'Transporte': 'Ex: Van, Uber, Estacionamento...',
    'Outros': 'Ex: Lembrancinhas, Fotógrafo...',
};

const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({ expenses, guests, onAddExpense, onUpdateExpense, onRemoveExpense, totalExpenses }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const getInitialExpenseState = () => ({
    description: '',
    amount: '',
    category: EXPENSE_CATEGORIES[0],
    splitWith: [] as number[],
    paidById: guests.length > 0 ? guests[0].id : 0,
    supplierPhone: '',
    supplierEmail: '',
  });

  const [newExpense, setNewExpense] = useState(getInitialExpenseState());
  
  const groupedExpenses = useMemo(() => {
    return expenses.reduce((acc, expense) => {
        const category = expense.category || 'Outros';
        if (!acc[category]) {
            acc[category] = [];
        }
        acc[category].push(expense);
        return acc;
    }, {} as Record<string, Expense[]>);
  }, [expenses]);

  useEffect(() => {
    if (!isModalOpen) {
       setEditingExpense(null);
       setNewExpense(getInitialExpenseState());
    }
  }, [isModalOpen, guests]);

  const handleOpenAddModal = () => {
    setEditingExpense(null);
    setNewExpense(getInitialExpenseState());
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    setNewExpense({
        ...expense,
        amount: String(expense.amount),
        supplierPhone: expense.supplierPhone || '',
        supplierEmail: expense.supplierEmail || '',
    });
    setIsModalOpen(true);
  };

  const toggleGuestSplit = (guestId: number) => {
    setNewExpense(prev => ({
        ...prev,
        splitWith: prev.splitWith.includes(guestId)
            ? prev.splitWith.filter(id => id !== guestId)
            : [...prev.splitWith, guestId],
    }));
  };

  const selectAllGuests = () => {
    setNewExpense(prev => ({
        ...prev,
        splitWith: prev.splitWith.length === guests.length ? [] : guests.map(g => g.id),
    }));
  }

  const handleSaveExpense = () => {
    const amount = parseFloat(newExpense.amount);
    if (newExpense.description && !isNaN(amount) && amount > 0 && newExpense.paidById) {
      const expenseData = {
        description: newExpense.description,
        amount,
        category: newExpense.category,
        splitWith: newExpense.splitWith,
        paidById: newExpense.paidById,
        supplierPhone: newExpense.supplierPhone,
        supplierEmail: newExpense.supplierEmail,
      };

      if (editingExpense) {
        onUpdateExpense({ ...expenseData, id: editingExpense.id });
      } else {
        onAddExpense(expenseData);
      }
      setIsModalOpen(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><CurrencyDollarIcon /> Controle de Despesas</h2>
      <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div className="text-lg">
            Despesa Total: <span className="font-bold text-green-400">R$ {totalExpenses.toFixed(2)}</span>
          </div>
          <button onClick={handleOpenAddModal} className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition">
            <PlusIcon /> Adicionar Despesa
          </button>
        </div>
        
        <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
            {expenses.length > 0 ? (
                Object.keys(groupedExpenses).map((category) => (
                    <div key={category}>
                        <h3 className="text-md font-semibold text-purple-300 border-b-2 border-slate-700 pb-1 mb-3">{category}</h3>
                        <div className="space-y-3">
                            {groupedExpenses[category].map(expense => (
                                <div key={expense.id} className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-700/50 p-4 rounded-lg transition-all duration-200 hover:scale-[1.01] hover:bg-slate-700 gap-4">
                                <div className="flex-1">
                                    <span className="text-white font-medium block">{expense.description}</span>
                                    <span className="text-xs text-gray-400 block mb-1">
                                        Pago por: {guests.find(g => g.id === expense.paidById)?.name || 'Desconhecido'}
                                        {expense.splitWith.length > 0 && ` | Dividido com ${expense.splitWith.length} pessoa(s)`}
                                    </span>
                                     {expense.supplierEmail && (
                                        <span className="text-xs text-gray-400 flex items-center gap-1 mb-1">
                                            <MailIcon className="w-3 h-3"/> {expense.supplierEmail}
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-3 self-end md:self-center">
                                    {expense.supplierPhone && (
                                        <div className="flex gap-2 mr-2 border-r border-slate-600 pr-4">
                                            <a 
                                                href={`tel:${expense.supplierPhone}`} 
                                                title="Ligar para o Fornecedor"
                                                className="p-2 bg-slate-600 hover:bg-blue-600 rounded-full text-white transition-transform transform hover:scale-110"
                                            >
                                                <PhoneIcon className="w-4 h-4" />
                                            </a>
                                            <a 
                                                href={`https://wa.me/${expense.supplierPhone.replace(/\D/g, '')}`} 
                                                title="Conversar no WhatsApp"
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="p-2 bg-green-600 hover:bg-green-700 rounded-full text-white transition-transform transform hover:scale-110"
                                            >
                                                <WhatsAppIcon className="w-4 h-4" />
                                            </a>
                                        </div>
                                    )}

                                    <span className="font-semibold text-green-300 whitespace-nowrap">R$ {expense.amount.toFixed(2)}</span>
                                    <button onClick={() => handleOpenEditModal(expense)} className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full text-white transition-transform transform hover:scale-110"><PencilIcon className="w-4 h-4" /></button>
                                    <button onClick={() => onRemoveExpense(expense.id)} className="p-2 bg-red-600 hover:bg-red-700 rounded-full text-white transition-transform transform hover:scale-110"><TrashIcon className="w-4 h-4" /></button>
                                </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            ) : <p className="text-center text-gray-400 py-8">Nenhuma despesa adicionada ainda.</p>}
        </div>
      </div>
      
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingExpense ? "Editar Despesa" : "Adicionar Nova Despesa"}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Categoria</label>
                <select value={newExpense.category} onChange={e => setNewExpense({ ...newExpense, category: e.target.value })} className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500">
                    {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
            </div>
            <div>
                 <label className="block text-sm font-medium text-gray-300 mb-2">Valor (R$)</label>
                 <input type="number" placeholder="ex: 200.50" value={newExpense.amount} onChange={e => setNewExpense({ ...newExpense, amount: e.target.value })} className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
            <input type="text" placeholder={CATEGORY_SUGGESTIONS[newExpense.category] || 'Descrição'} value={newExpense.description} onChange={e => setNewExpense({ ...newExpense, description: e.target.value })} className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3" />
          </div>
          
          <div className="bg-slate-700/30 p-4 rounded-lg border border-slate-700">
             <h4 className="text-sm font-bold text-gray-300 mb-3 uppercase tracking-wider flex items-center gap-2">
                 <PhoneIcon className="w-4 h-4" /> Dados do Fornecedor (Opcional)
             </h4>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                     <label className="block text-xs font-medium text-gray-400 mb-1">Telefone / WhatsApp</label>
                     <input 
                        type="tel" 
                        placeholder="(11) 99999-9999" 
                        value={newExpense.supplierPhone} 
                        onChange={e => setNewExpense({ ...newExpense, supplierPhone: e.target.value })} 
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 text-sm focus:ring-2 focus:ring-purple-500" 
                     />
                 </div>
                 <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Email</label>
                     <input 
                        type="email" 
                        placeholder="contato@fornecedor.com" 
                        value={newExpense.supplierEmail} 
                        onChange={e => setNewExpense({ ...newExpense, supplierEmail: e.target.value })} 
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 text-sm focus:ring-2 focus:ring-purple-500" 
                     />
                 </div>
             </div>
          </div>

          {guests.length > 0 && (
            <div>
                <label htmlFor="paidBy" className="block text-sm font-medium text-gray-300 mb-2">Quem pagou?</label>
                <select id="paidBy" value={newExpense.paidById} onChange={e => setNewExpense({...newExpense, paidById: Number(e.target.value)})} className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500">
                    {guests.map(guest => (
                        <option key={guest.id} value={guest.id}>{guest.name}</option>
                    ))}
                </select>
            </div>
          )}

          {guests.length > 0 && (
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="font-medium text-gray-300">Dividir conta com:</label>
                    <button onClick={selectAllGuests} className="text-sm text-purple-400 hover:text-purple-300 font-semibold transition">
                        {newExpense.splitWith.length === guests.length ? 'Desmarcar Todos' : 'Marcar Todos'}
                    </button>
                </div>
                <div className="max-h-32 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-700/50 p-3 rounded-md custom-scrollbar">
                {guests.map(guest => (
                    <label key={guest.id} htmlFor={`guest-${guest.id}`} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-600/50 cursor-pointer transition select-none">
                        <input
                            type="checkbox"
                            id={`guest-${guest.id}`}
                            checked={newExpense.splitWith.includes(guest.id)}
                            onChange={() => toggleGuestSplit(guest.id)}
                            className="h-4 w-4 rounded bg-slate-800 border-slate-600 text-purple-500 focus:ring-purple-600"
                        />
                        <span className="text-white truncate">{guest.name}</span>
                    </label>
                ))}
                </div>
            </div>
          )}
          
          <button onClick={handleSaveExpense} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition shadow-lg mt-4">
              Salvar Despesa
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ExpenseTracker;