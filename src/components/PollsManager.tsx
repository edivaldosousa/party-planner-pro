import React, { useState } from 'react';
import { Poll, Guest, User } from '../types';
import { PollIcon, PlusIcon, TrashIcon } from './Icons';
import Modal from './Modal';

interface PollsManagerProps {
  polls: Poll[];
  eventGuests: Guest[];
  onAddPoll: (poll: Omit<Poll, 'id' | 'votes'>) => void;
  onRemovePoll: (pollId: number) => void;
  onVote: (pollId: number, guestUserId: number, optionId: number) => void;
  currentUser: User | null;
}

const PollsManager: React.FC<PollsManagerProps> = ({ polls, eventGuests, onAddPoll, onRemovePoll, onVote, currentUser }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newPollQuestion, setNewPollQuestion] = useState('');
    const [newPollOptions, setNewPollOptions] = useState<string[]>(['', '']);

    // For organizers to vote on behalf of a guest
    const [selectedVoterId, setSelectedVoterId] = useState<number | null>(() => {
        if(currentUser?.role === 'guest') return currentUser.id;
        if(eventGuests.length > 0 && eventGuests[0].userId) return eventGuests[0].userId;
        return null;
    });

    const handleAddOption = () => {
        setNewPollOptions([...newPollOptions, '']);
    };
    
    const handleRemoveOption = (index: number) => {
        if (newPollOptions.length > 2) {
            setNewPollOptions(newPollOptions.filter((_, i) => i !== index));
        }
    };
    
    const handleOptionChange = (index: number, value: string) => {
        const updatedOptions = [...newPollOptions];
        updatedOptions[index] = value;
        setNewPollOptions(updatedOptions);
    };

    const handleSavePoll = () => {
        if (newPollQuestion.trim() && newPollOptions.every(opt => opt.trim())) {
            const pollData = {
                question: newPollQuestion,
                options: newPollOptions.map((opt, index) => ({ id: index + 1, text: opt })),
            };
            onAddPoll(pollData);
            setIsModalOpen(false);
            setNewPollQuestion('');
            setNewPollOptions(['', '']);
        }
    };

    const getTotalVotes = (poll: Poll) => {
        return poll.votes.size;
    };


    return (
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><PollIcon /> Enquetes do Evento</h2>
             <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                    {currentUser?.role === 'organizer' || currentUser?.role === 'admin' ? (
                         <div className="flex items-center gap-2">
                            <label htmlFor="voter-select" className="text-sm font-medium text-gray-300">Votando como:</label>
                            <select
                                id="voter-select"
                                value={selectedVoterId ?? ''}
                                onChange={(e) => setSelectedVoterId(Number(e.target.value))}
                                className="bg-slate-700 border border-slate-600 text-white rounded-md p-2 text-sm focus:ring-2 focus:ring-purple-500"
                                disabled={eventGuests.filter(g => g.userId).length === 0}
                            >
                                {eventGuests.filter(g => g.userId).map(g => <option key={g.userId} value={g.userId}>{g.name}</option>)}
                            </select>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-300">Vote na sua opção preferida!</p>
                    )}
                    {(currentUser?.role === 'organizer' || currentUser?.role === 'admin') && (
                        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition">
                            <PlusIcon /> Criar Enquete
                        </button>
                    )}
                </div>
                
                <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                    {polls.length > 0 ? polls.map(poll => {
                        const totalVotes = getTotalVotes(poll);
                        const votesByOption: Record<number, number> = {};
                        poll.votes.forEach(optionId => {
                            votesByOption[optionId] = (votesByOption[optionId] || 0) + 1;
                        });
                        
                        const voterUserId = currentUser?.role === 'guest' ? currentUser.id : selectedVoterId;
                        const selectedGuestVote = voterUserId ? poll.votes.get(voterUserId) : undefined;

                        return (
                            <div key={poll.id} className="bg-slate-700/50 p-4 rounded-lg">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-xl font-semibold text-white mb-3">{poll.question}</h3>
                                     {(currentUser?.role === 'organizer' || currentUser?.role === 'admin') && (
                                        <button onClick={() => onRemovePoll(poll.id)} className="p-2 text-gray-400 hover:text-red-500"><TrashIcon /></button>
                                     )}
                                </div>
                                <div className="space-y-2">
                                    {poll.options.map(option => {
                                        const voteCount = votesByOption[option.id] || 0;
                                        const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;
                                        const isVotedBySelected = selectedGuestVote === option.id;

                                        return (
                                             <button
                                                key={option.id}
                                                onClick={() => voterUserId && onVote(poll.id, voterUserId, option.id)}
                                                disabled={!voterUserId}
                                                className={`w-full text-left p-2 rounded-lg transition relative overflow-hidden ${
                                                    isVotedBySelected
                                                    ? 'bg-purple-600 text-white font-bold ring-2 ring-purple-300' 
                                                    : 'bg-slate-600 hover:bg-slate-500'
                                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                                            >
                                                <div
                                                    className="absolute top-0 left-0 h-full bg-purple-500/30"
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                                <div className="relative flex justify-between items-center text-sm">
                                                    <span>{option.text}</span>
                                                    <span className="font-semibold">{voteCount}</span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    }) : <p className="text-center text-gray-400 py-8">Nenhuma enquete criada ainda.</p>}
                </div>
             </div>

             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Criar Nova Enquete">
                <div className="space-y-4">
                    <input 
                        type="text" 
                        placeholder="Qual é a sua pergunta?" 
                        value={newPollQuestion} 
                        onChange={e => setNewPollQuestion(e.target.value)} 
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3" 
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Opções</label>
                        <div className="space-y-2">
                            {newPollOptions.map((option, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <input 
                                        type="text"
                                        placeholder={`Opção ${index + 1}`}
                                        value={option}
                                        onChange={e => handleOptionChange(index, e.target.value)}
                                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-2"
                                    />
                                    <button onClick={() => handleRemoveOption(index)} disabled={newPollOptions.length <= 2} className="text-red-500 disabled:text-gray-600"><TrashIcon /></button>
                                </div>
                            ))}
                        </div>
                         <button onClick={handleAddOption} className="mt-2 text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1">
                            <PlusIcon className="w-4 h-4" /> Adicionar Opção
                        </button>
                    </div>
                     <button onClick={handleSavePoll} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition">Salvar Enquete</button>
                </div>
             </Modal>
        </div>
    );
};

export default PollsManager;
