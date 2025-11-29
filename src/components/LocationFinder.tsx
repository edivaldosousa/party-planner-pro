
import React, { useState, useEffect } from 'react';
import { MapPinIcon, SparklesIcon } from './Icons';
import { searchLocations } from '../services/geminiService';

const LocationFinder: React.FC = () => {
    const [query, setQuery] = useState('');
    const [location, setLocation] = useState<{latitude: number, longitude: number} | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(false);
    const [responseText, setResponseText] = useState('');
    const [groundingChunks, setGroundingChunks] = useState<any[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                    });
                },
                (err) => {
                    console.warn("Geolocation permission denied or error:", err);
                }
            );
        }
    }, []);

    const handleSearch = async () => {
        if (!query.trim()) return;
        setIsLoading(true);
        setError(null);
        setResponseText('');
        setGroundingChunks([]);

        try {
            const response = await searchLocations(query, location);
            setResponseText(response.text || "Nenhuma informação encontrada.");
            if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
                setGroundingChunks(response.candidates[0].groundingMetadata.groundingChunks);
            }
        } catch (err) {
            setError("Ocorreu um erro ao buscar informações. Verifique sua conexão ou tente novamente mais tarde.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    return (
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><MapPinIcon /> Localizar Serviços e Espaços</h2>
            
            <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <label htmlFor="locationQuery" className="block text-sm font-medium text-gray-300 mb-2">
                            O que você procura? 
                            {location && <span className="text-green-400 text-xs ml-2">(Localização atual detectada)</span>}
                        </label>
                        <input
                            type="text"
                            id="locationQuery"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ex: Restaurantes italianos próximos, Loja de artigos para festa, Buffet infantil..."
                            className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 transition"
                        />
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={handleSearch}
                            disabled={isLoading || !query.trim()}
                            className="w-full md:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition flex items-center gap-2 justify-center"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <SparklesIcon />
                            )}
                            Buscar com IA
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-red-900/20 border border-red-500/30 text-red-200 p-4 rounded-lg mb-6">
                    {error}
                </div>
            )}

            {(responseText || groundingChunks.length > 0) && (
                <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
                    {responseText && (
                        <div className="prose prose-invert max-w-none text-gray-200 whitespace-pre-wrap mb-6">
                            {responseText}
                        </div>
                    )}

                    {groundingChunks.length > 0 && (
                        <div className="border-t border-slate-700 pt-6">
                            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                                <MapPinIcon className="text-red-400"/> Links encontrados no Google Maps
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {groundingChunks.map((chunk, index) => {
                                    if (chunk.web?.uri && chunk.web?.title) {
                                         return (
                                            <a 
                                                key={index}
                                                href={chunk.web.uri}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block bg-slate-700 hover:bg-slate-600 p-4 rounded-lg transition group"
                                            >
                                                <div className="font-semibold text-purple-300 group-hover:text-purple-200 mb-1 truncate">
                                                    {chunk.web.title}
                                                </div>
                                                <div className="text-xs text-gray-400 truncate">
                                                    {chunk.web.uri}
                                                </div>
                                            </a>
                                        );
                                    }
                                    return null;
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default LocationFinder;
