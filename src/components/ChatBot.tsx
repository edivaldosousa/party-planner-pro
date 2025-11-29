
import React, { useState, useRef, useEffect } from 'react';
import { ChatBubbleIcon, XMarkIcon, SendIcon, SparklesIcon } from './Icons';
import { chatWithAi } from '../services/geminiService';
import { Event } from '../types';

interface Message {
    role: 'user' | 'model';
    text: string;
}

interface ChatBotProps {
    activeEvent?: Event;
}

const ChatBot: React.FC<ChatBotProps> = ({ activeEvent }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'model', text: 'Olá! Eu sou seu assistente de festas. Como posso ajudar com seu evento hoje?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
        setIsLoading(true);

        try {
            // Prepare history for Gemini
            let history: {role: string, parts: {text: string}[]}[] = [];
            
            // If there's an active event, provide context as a system-like user message at the start
            if (activeEvent) {
                const eventContext = `Contexto do evento atual:\nNome: ${activeEvent.details.name}\nData: ${activeEvent.details.date}\nEndereço: ${activeEvent.details.address}\nDescrição: ${activeEvent.details.description}\nNúmero de convidados: ${activeEvent.guests.length}`;
                history.push({
                    role: 'user',
                    parts: [{ text: `Considere as seguintes informações sobre o evento que estou planejando:\n${eventContext}\n\nResponda as perguntas com base nisso.` }]
                });
                history.push({
                    role: 'model',
                    parts: [{ text: 'Entendido. Vou ajudar com base nos detalhes do seu evento.' }]
                });
            }

            // Append existing visible chat history
            const chatHistory = messages.map(msg => ({
                role: msg.role,
                parts: [{ text: msg.text }]
            }));
            
            history = [...history, ...chatHistory];

            const responseText = await chatWithAi(history, userMessage);
            
            if (responseText) {
                setMessages(prev => [...prev, { role: 'model', text: responseText }]);
            }
        } catch (error) {
            console.error("Chat error", error);
            setMessages(prev => [...prev, { role: 'model', text: 'Desculpe, tive um problema ao processar sua mensagem. Tente novamente.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <>
            {/* Floating Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed bottom-6 right-6 z-50 p-4 rounded-full shadow-lg transition-all transform hover:scale-110 ${
                    isOpen ? 'bg-red-500 hover:bg-red-600' : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90'
                }`}
                aria-label={isOpen ? "Fechar Chat" : "Abrir Chat"}
            >
                {isOpen ? <XMarkIcon className="w-6 h-6 text-white" /> : <ChatBubbleIcon className="w-6 h-6 text-white" />}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-24 right-6 w-80 sm:w-96 h-[500px] max-h-[80vh] bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden animate-fade-in-up">
                    {/* Header */}
                    <div className="bg-slate-800 p-4 border-b border-slate-700 flex items-center gap-2">
                        <div className="bg-purple-600 p-1.5 rounded-lg">
                            <SparklesIcon className="w-4 h-4 text-white" />
                        </div>
                        <h3 className="font-bold text-white">Assistente IA</h3>
                        <span className="text-xs text-green-400 bg-green-900/30 px-2 py-0.5 rounded-full ml-auto">Online</span>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/95">
                        {messages.map((msg, idx) => (
                            <div 
                                key={idx} 
                                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                            >
                                <div 
                                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                        msg.role === 'user' 
                                            ? 'bg-purple-600 text-white rounded-tr-sm' 
                                            : 'bg-slate-700 text-gray-200 rounded-tl-sm border border-slate-600'
                                    }`}
                                >
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-slate-700 rounded-2xl px-4 py-3 rounded-tl-sm border border-slate-600 flex gap-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-3 bg-slate-800 border-t border-slate-700">
                        <div className="relative flex items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Digite sua mensagem..."
                                className="w-full bg-slate-900 border border-slate-600 text-white rounded-full py-3 pl-4 pr-12 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || isLoading}
                                className="absolute right-2 p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-full transition disabled:opacity-50 disabled:bg-slate-600"
                            >
                                <SendIcon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatBot;
