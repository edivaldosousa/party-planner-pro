import React, { useState } from 'react';
import { Suggestion, Guest, User } from '../types';
import { LightbulbIcon } from './Icons';

interface SuggestionsManagerProps {
  suggestions: Suggestion[];
  guests: Guest[];
  onToggleRead: (suggestionId: number) => void;
  onReply: (suggestionId: number, replyText: string) => void;
  currentUser: User;
  onAddSuggestion: (suggestion: Omit<Suggestion, 'id' | 'isRead' | 'reply'>) => void;
}

const SuggestionsManager: React.FC<SuggestionsManagerProps> = ({ suggestions, guests, onToggleRead, onReply, currentUser, onAddSuggestion }) => {
    const [replyingTo, setReplyingTo] = useState<number | null>(null);
    const [replyText, setReplyText] = useState('');
    const [newSuggestionText, setNewSuggestionText] = useState('');

    const getGuestName = (guestId: number) => guests.find(g => g.id === guestId)?.name || 'Convidado Desconhecido';

    const guestProfile = guests.find(g => g.userId === currentUser.id);
    const canSuggest = !!guestProfile;

    const handleReplySubmit = (suggestionId: number) => {
        if (replyText.trim()) {
            onReply(suggestionId, replyText);
            setReplyingTo(null);
            setReplyText('');
        }
    };
    
    const handleAddSuggestion = () => {
        if (newSuggestionText.trim() && guestProfile) {
            onAddSuggestion({
                guestId: guestProfile.id,
                text: newSuggestionText,
            });
            setNewSuggestionText('');
        }
    };
    
    const canReply = currentUser.role === 'admin' || currentUser.role === 'organizer';

    return (
         <div className="animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><LightbulbIcon /> Sugestões</h2>
             <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
                <div className="mb-6 pb-6 border-b border-slate-700">
                     <h3 className="text-xl font-semibold text-white mb-3">Enviar Nova Sugestão</h3>
                     <textarea
                        value={newSuggestionText}
                        onChange={(e) => setNewSuggestionText(e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        placeholder={canSuggest ? "Tem alguma ideia para a festa? Escreva aqui..." : "Você precisa ser um convidado do evento para enviar sugestões."}
                        rows={3}
                        disabled={!canSuggest}
                     />
                     <button 
                        onClick={handleAddSuggestion} 
                        className="mt-3 w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={!canSuggest || !newSuggestionText.trim()}
                    >
                        Enviar Sugestão
                     </button>
                     {!canSuggest && (
                        <p className="text-xs text-yellow-400 mt-2">
                            Apenas usuários que estão na lista de convidados podem enviar sugestões.
                        </p>
                     )}
                </div>

                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    {suggestions.length > 0 ? suggestions.map(suggestion => (
                        <div key={suggestion.id} className={`p-4 rounded-lg transition-all ${suggestion.isRead ? 'bg-slate-700/50' : 'bg-purple-900/40 border border-purple-600'}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold text-white">{getGuestName(suggestion.guestId)} sugeriu:</p>
                                    <p className="text-gray-300 italic">"{suggestion.text}"</p>
                                </div>
                                {canReply && (
                                    <button onClick={() => onToggleRead(suggestion.id)} className={`text-sm px-3 py-1 rounded-full ${suggestion.isRead ? 'bg-gray-600 text-gray-300' : 'bg-purple-500 text-white'}`}>
                                        {suggestion.isRead ? 'Lida' : 'Marcar como lida'}
                                    </button>
                                )}
                            </div>
                            
                            {suggestion.reply && (
                                <div className="mt-3 pt-3 border-t border-slate-600 bg-slate-600/30 p-2 rounded-md">
                                    <p className="font-semibold text-purple-300 text-sm">Resposta do organizador:</p>
                                    <p className="text-gray-300 text-sm italic">"{suggestion.reply}"</p>
                                </div>
                            )}

                            {canReply && replyingTo === suggestion.id ? (
                                <div className="mt-3">
                                    <textarea 
                                        value={replyText}
                                        onChange={(e) => setReplyText(e.target.value)}
                                        className="w-full bg-slate-600 border border-slate-500 text-white rounded-md p-2"
                                        placeholder="Escreva sua resposta..."
                                        rows={2}
                                    />
                                    <div className="flex gap-2 justify-end mt-2">
                                        <button onClick={() => setReplyingTo(null)} className="text-sm bg-slate-500 text-white px-3 py-1 rounded-md">Cancelar</button>
                                        <button onClick={() => handleReplySubmit(suggestion.id)} className="text-sm bg-purple-600 text-white px-3 py-1 rounded-md">Enviar</button>
                                    </div>
                                </div>
                            ) : (
                                canReply && !suggestion.reply && <div className="text-right mt-2">
                                    <button onClick={() => {setReplyingTo(suggestion.id); setReplyText('')}} className="text-sm text-purple-400 hover:text-purple-300">Responder</button>
                                </div>
                            )}

                        </div>
                    )) : <p className="text-center text-gray-400 py-8">Nenhuma sugestão recebida ainda.</p>}
                </div>
             </div>
        </div>
    );
};

export default SuggestionsManager;