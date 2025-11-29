
import React, { useState, useCallback } from 'react';
import { EventDetailsType } from '../types';
import { MailIcon, SparklesIcon, ClipboardCopyIcon, WhatsAppIcon, PaletteIcon } from './Icons';
import { generateInvitationText } from '../services/geminiService';

interface InvitationGeneratorProps {
  eventDetails: EventDetailsType;
}

interface Theme {
    id: string;
    name: string;
    containerClass: string;
    titleClass: string;
    textClass: string;
    accentClass: string;
    buttonColor: string;
}

const THEMES: Theme[] = [
    {
        id: 'modern',
        name: 'Neon Party',
        containerClass: 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 border-none shadow-xl shadow-purple-500/30',
        titleClass: 'text-white font-extrabold tracking-wider drop-shadow-md',
        textClass: 'text-white/90',
        accentClass: 'text-yellow-300 font-bold',
        buttonColor: 'bg-indigo-600'
    },
    {
        id: 'elegant',
        name: 'Gold Gala',
        containerClass: 'bg-slate-950 border-2 border-amber-400/50 shadow-xl',
        titleClass: 'text-amber-400 font-serif italic tracking-wide',
        textClass: 'text-gray-300 font-serif',
        accentClass: 'text-amber-200 border-b border-amber-400/30 pb-1',
        buttonColor: 'bg-slate-800 border border-amber-400/30'
    },
    {
        id: 'tropical',
        name: 'Summer Vibes',
        containerClass: 'bg-gradient-to-br from-orange-400 to-yellow-300 shadow-xl',
        titleClass: 'text-white font-bold drop-shadow-md uppercase',
        textClass: 'text-white font-medium',
        accentClass: 'text-teal-800 bg-white/30 px-2 rounded-md',
        buttonColor: 'bg-orange-500'
    },
    {
        id: 'minimal',
        name: 'Clean Slate',
        containerClass: 'bg-white border border-gray-200 shadow-xl',
        titleClass: 'text-slate-900 font-bold tracking-tight',
        textClass: 'text-slate-600',
        accentClass: 'text-slate-900 font-semibold uppercase tracking-widest text-sm',
        buttonColor: 'bg-slate-200 text-slate-800'
    }
];

const InvitationGenerator: React.FC<InvitationGeneratorProps> = ({ eventDetails }) => {
  const [invitationText, setInvitationText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [currentThemeId, setCurrentThemeId] = useState<string>('modern');

  const currentTheme = THEMES.find(t => t.id === currentThemeId) || THEMES[0];

  const handleGenerateText = useCallback(async () => {
    setIsLoading(true);
    const text = await generateInvitationText(eventDetails.name, eventDetails.date);
    setInvitationText(text);
    setIsLoading(false);
  }, [eventDetails.name, eventDetails.date]);
  
  const fullInvitationText = `🎉 Você está convidado! 🎉\n\nEvento: ${eventDetails.name}\nData: ${new Date(eventDetails.date).toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}\nLocal: ${eventDetails.address || 'A definir'}\n\n${invitationText}`;

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(fullInvitationText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedDate = new Date(eventDetails.date).toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
  });

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><MailIcon /> Gerador de Convite</h2>
      <div className="grid md:grid-cols-2 gap-8">
        
        {/* Actions */}
        <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg flex flex-col justify-between h-full">
           {/* Top Part */}
            <div className="flex flex-col gap-6">
              <div className="border-b border-slate-600 pb-4 mb-2">
                <h3 className="text-xl font-semibold flex items-center gap-2 text-white mb-4"><PaletteIcon /> Estilo do Convite</h3>
                <div className="flex gap-3 flex-wrap">
                    {THEMES.map(theme => (
                        <button
                            key={theme.id}
                            onClick={() => setCurrentThemeId(theme.id)}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                currentThemeId === theme.id
                                ? 'bg-purple-600 text-white shadow-lg scale-105 ring-2 ring-purple-400 ring-offset-2 ring-offset-slate-800'
                                : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                            }`}
                        >
                            {theme.name}
                        </button>
                    ))}
                </div>
              </div>

              <h3 className="text-xl font-semibold text-white">Mensagem</h3>
              <textarea
                  value={invitationText}
                  onChange={(e) => setInvitationText(e.target.value)}
                  placeholder="Clique em 'Sugerir Texto com IA' para começar, ou escreva sua própria mensagem aqui..."
                  className="w-full h-32 bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
              />
              <button 
                  onClick={handleGenerateText} 
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-purple-800 disabled:cursor-not-allowed">
                  {isLoading ? (
                      <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Gerando...
                      </>
                  ) : (
                      <><SparklesIcon /> Sugerir Texto com IA</>
                  )}
              </button>
            </div>

            {/* Bottom Part (Sharing) */}
            <div className="mt-6 pt-6 border-t border-slate-700">
              <h4 className="text-sm font-semibold text-gray-400 mb-3 text-center">Compartilhar Texto</h4>
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={handleCopyToClipboard} 
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition">
                  <ClipboardCopyIcon /> {copied ? 'Copiado!' : 'Copiar'}
                </button>
                <a 
                  href={`mailto:?subject=${encodeURIComponent(`Convite: ${eventDetails.name}`)}&body=${encodeURIComponent(fullInvitationText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="button"
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition">
                  <MailIcon className="w-5 h-5" /> Email
                </a>
                <a 
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(fullInvitationText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="button"
                  className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition">
                  <WhatsAppIcon className="w-5 h-5" /> WhatsApp
                </a>
              </div>
            </div>
        </div>

        {/* Preview */}
        <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg flex flex-col">
            <h3 className="text-xl font-semibold border-b border-slate-600 pb-3 mb-4 text-white">Pré-visualização</h3>
            
            <div className={`flex-1 p-8 rounded-xl transition-all duration-500 flex flex-col items-center justify-center text-center space-y-6 ${currentTheme.containerClass}`}>
                
                <div className={`${currentTheme.textClass} opacity-80 text-sm tracking-widest uppercase`}>Você está convidado para</div>
                
                <h1 className={`text-4xl sm:text-5xl mb-2 ${currentTheme.titleClass}`}>
                    {eventDetails.name}
                </h1>

                <div className="w-16 h-1 bg-current opacity-30 mx-auto rounded-full"></div>

                <div className={`space-y-1 ${currentTheme.textClass}`}>
                    <p className={`text-xl ${currentTheme.accentClass}`}>{formattedDate}</p>
                    <p className="text-lg">{eventDetails.startTime} - {eventDetails.endTime}</p>
                    {eventDetails.address && <p className="text-base opacity-90 mt-2 max-w-xs mx-auto">{eventDetails.address}</p>}
                </div>

                {invitationText && (
                    <div className={`mt-6 p-4 rounded-lg bg-black/10 backdrop-blur-sm ${currentTheme.textClass}`}>
                        <p className="italic">"{invitationText}"</p>
                    </div>
                )}

                <div className={`mt-8 ${currentTheme.textClass} text-sm font-bold opacity-75 uppercase tracking-wider`}>
                    Não esqueça de confirmar presença!
                </div>
            </div>
            
            <p className="text-center text-xs text-gray-500 mt-4">
                * Esta é uma pré-visualização do estilo. Ao compartilhar, será enviado o texto formatado.
            </p>
        </div>
      </div>
    </div>
  );
};

export default InvitationGenerator;
