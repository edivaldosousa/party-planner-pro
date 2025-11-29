import React from 'react';
import { EventDetailsType, Guest } from '../types';
import { ShareIcon, FacebookIcon, InstagramIcon, XIcon, YoutubeIcon, TelegramIcon, WhatsAppIcon } from './Icons';

interface SocialManagerProps {
  eventDetails: EventDetailsType;
  guests: Guest[];
  onUpdateSocialLink: (platform: string, link: string) => void;
}

const socialPlatforms = [
    { key: 'facebook', name: 'Facebook', icon: <FacebookIcon /> },
    { key: 'instagram', name: 'Instagram', icon: <InstagramIcon /> },
    { key: 'x', name: 'X / Twitter', icon: <XIcon /> },
    { key: 'youtube', name: 'YouTube', icon: <YoutubeIcon /> },
    { key: 'telegram', name: 'Telegram', icon: <TelegramIcon /> },
];

const SocialManager: React.FC<SocialManagerProps> = ({ eventDetails, guests, onUpdateSocialLink }) => {
    
    const createWhatsAppGroup = () => {
        const guestNumbers = guests.map(g => g.phone).filter(Boolean).join(', ');
        const message = `Olá! Criei este grupo para a festa "${eventDetails.name}".\n\nNúmeros para adicionar: ${guestNumbers}`;
        const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    return (
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><ShareIcon /> Integração Social & Compartilhamento</h2>
            <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
                    <h3 className="text-xl font-semibold text-white mb-4 border-b border-slate-700 pb-2">Links Oficiais do Evento</h3>
                    <div className="space-y-4">
                        {socialPlatforms.map(platform => (
                             <div key={platform.key}>
                                <label htmlFor={platform.key} className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">{platform.icon} {platform.name}</label>
                                <input
                                    type="url"
                                    id={platform.key}
                                    value={eventDetails.socialLinks?.[platform.key] || ''}
                                    onChange={(e) => onUpdateSocialLink(platform.key, e.target.value)}
                                    placeholder={`https://...`}
                                    className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
                     <h3 className="text-xl font-semibold text-white mb-4 border-b border-slate-700 pb-2">Ações Rápidas</h3>
                     <div className="space-y-4">
                        <p className="text-gray-400">Crie um grupo no WhatsApp com todos os convidados que possuem número de telefone cadastrado.</p>
                         <button onClick={createWhatsAppGroup} disabled={guests.length === 0} className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-green-800 disabled:cursor-not-allowed">
                            <WhatsAppIcon /> Criar Grupo no WhatsApp
                        </button>
                        <p className="text-xs text-gray-500 text-center">Isso abrirá o WhatsApp com uma mensagem pré-preenchida contendo os números dos convidados para facilitar a criação do grupo.</p>
                     </div>
                </div>
            </div>
        </div>
    );
};

export default SocialManager;