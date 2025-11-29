
import React, { useState } from 'react';
import { Song, User } from '../types';
import { MusicNoteIcon, PlusIcon, TrashIcon } from './Icons';

interface PlaylistManagerProps {
  playlist: Song[];
  currentUser: User;
  onAddSong: (title: string, artist: string) => void;
  onVoteSong: (songId: number, userId: number) => void;
  onRemoveSong: (songId: number) => void;
}

const PlaylistManager: React.FC<PlaylistManagerProps> = ({ playlist, currentUser, onAddSong, onVoteSong, onRemoveSong }) => {
    const [newTitle, setNewTitle] = useState('');
    const [newArtist, setNewArtist] = useState('');

    const handleAdd = () => {
        if (newTitle.trim() && newArtist.trim()) {
            onAddSong(newTitle.trim(), newArtist.trim());
            setNewTitle('');
            setNewArtist('');
        }
    };

    // Sort: Most votes first, then alphabetical by title
    const sortedPlaylist = [...playlist].sort((a, b) => {
        const votesA = a.votes.length;
        const votesB = b.votes.length;
        if (votesA !== votesB) return votesB - votesA;
        return a.title.localeCompare(b.title);
    });

    const isOrganizer = currentUser.role === 'admin' || currentUser.role === 'organizer';

    return (
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><MusicNoteIcon /> Playlist Colaborativa</h2>
            
            <div className="grid md:grid-cols-2 gap-8">
                {/* Add Song Form */}
                <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg h-fit">
                    <h3 className="text-xl font-semibold text-white mb-4">Sugerir Música</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Nome da Música</label>
                            <input
                                type="text"
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500"
                                placeholder="Ex: Evidências"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-1">Artista / Banda</label>
                            <input
                                type="text"
                                value={newArtist}
                                onChange={(e) => setNewArtist(e.target.value)}
                                className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500"
                                placeholder="Ex: Chitãozinho & Xororó"
                            />
                        </div>
                        <button 
                            onClick={handleAdd}
                            disabled={!newTitle.trim() || !newArtist.trim()}
                            className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <PlusIcon /> Adicionar à Fila
                        </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-4 text-center">
                        Convidados podem votar nas músicas favoritas para que elas toquem primeiro!
                    </p>
                </div>

                {/* Playlist Display */}
                <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold text-white mb-4">Fila de Reprodução ({playlist.length})</h3>
                    
                    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                        {sortedPlaylist.length > 0 ? sortedPlaylist.map((song, index) => {
                            const hasVoted = song.votes.includes(currentUser.id);
                            return (
                                <div key={song.id} className="flex items-center justify-between bg-slate-700/50 p-3 rounded-lg hover:bg-slate-700 transition">
                                    <div className="flex items-center gap-4 overflow-hidden">
                                        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-slate-800 rounded-full font-bold text-gray-400 text-sm">
                                            {index + 1}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-white font-medium truncate">{song.title}</p>
                                            <p className="text-sm text-gray-400 truncate">{song.artist}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-3">
                                        <button 
                                            onClick={() => onVoteSong(song.id, currentUser.id)}
                                            className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold transition ${
                                                hasVoted 
                                                ? 'bg-pink-600 text-white shadow-lg shadow-pink-500/30' 
                                                : 'bg-slate-600 text-gray-300 hover:bg-slate-500'
                                            }`}
                                        >
                                            ❤️ {song.votes.length}
                                        </button>
                                        
                                        {(isOrganizer || song.addedByUserId === currentUser.id) && (
                                            <button 
                                                onClick={() => onRemoveSong(song.id)}
                                                className="p-2 text-gray-500 hover:text-red-500 transition"
                                                title="Remover música"
                                            >
                                                <TrashIcon className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        }) : (
                            <div className="text-center text-gray-500 py-12">
                                <MusicNoteIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                <p>Nenhuma música sugerida ainda.</p>
                                <p className="text-sm">Seja o primeiro a pedir um som!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlaylistManager;
