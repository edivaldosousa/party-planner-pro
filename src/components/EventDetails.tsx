
import React, { useState, useEffect } from 'react';
import { EventDetailsType } from '../types';
import { CalendarIcon, MapPinIcon } from './Icons';

interface EventDetailsProps {
  eventDetails: EventDetailsType;
  onSave: (details: EventDetailsType) => void;
  isCreating?: boolean;
}

const EventDetails: React.FC<EventDetailsProps> = ({ eventDetails, onSave, isCreating }) => {
  const [formData, setFormData] = useState<EventDetailsType>(eventDetails);

  useEffect(() => {
    setFormData(eventDetails);
  }, [eventDetails]);

  const handleChange = (field: keyof EventDetailsType, value: string | number) => {
    setFormData(prev => ({
        ...prev,
        [field]: value
    }));
  };

  const handleSave = () => {
    onSave(formData);
    if (!isCreating) {
        alert('Detalhes do evento salvos com sucesso!');
    }
  };

  const handleViewRoute = () => {
    if (formData.address) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(formData.address)}`;
      window.open(url, '_blank');
    }
  };

  return (
    <div className="animate-fade-in">
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                <CalendarIcon /> 
                {isCreating ? 'Criar Novo Evento' : 'Detalhes do Evento'}
            </h2>
            {!isCreating && (
                <button
                    onClick={handleSave}
                    className="bg-gradient-to-r from-green-500 to-teal-500 hover:opacity-90 text-white font-bold py-2 px-6 rounded-lg transition shadow-lg"
                >
                    Salvar Alterações
                </button>
            )}
        </div>
        
        <div className="space-y-6 bg-slate-800/50 p-6 rounded-lg shadow-lg">
            <div>
                <label htmlFor="eventName" className="block text-sm font-medium text-gray-300 mb-2">Nome do Evento</label>
                <input
                    type="text"
                    id="eventName"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                />
            </div>
            <div>
                <label htmlFor="eventDescription" className="block text-sm font-medium text-gray-300 mb-2">Descrição do Evento</label>
                <textarea
                    id="eventDescription"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                    placeholder="Descreva o propósito e a atmosfera do seu evento..."
                />
            </div>

            <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-300 mb-2">Endereço do Local</label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <input
                        type="text"
                        id="address"
                        value={formData.address}
                        onChange={(e) => handleChange('address', e.target.value)}
                        className="flex-1 bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                        placeholder="Ex: Rua das Flores, 123 - Centro, Cidade - SP"
                    />
                    <button
                        onClick={handleViewRoute}
                        disabled={!formData.address}
                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed justify-center shrink-0"
                        title="Ver rota no Google Maps"
                    >
                        <MapPinIcon /> Ver Rota
                    </button>
                </div>
                
                {/* Interactive Map Preview */}
                {formData.address && formData.address.length > 3 && (
                    <div className="mt-4 rounded-xl overflow-hidden border border-slate-600 shadow-lg relative group transition-all duration-300 hover:shadow-purple-500/20 hover:border-purple-500/50">
                        <iframe
                            width="100%"
                            height="300"
                            frameBorder="0"
                            scrolling="no"
                            marginHeight={0}
                            marginWidth={0}
                            src={`https://maps.google.com/maps?q=${encodeURIComponent(formData.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                            className="w-full h-64 md:h-80 bg-slate-700 grayscale-[30%] group-hover:grayscale-0 transition-all duration-700"
                            title="Mapa de Localização do Evento"
                        ></iframe>
                        
                        {/* Overlay for interaction hint */}
                        <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                             <button
                                onClick={handleViewRoute}
                                className="pointer-events-auto bg-white text-slate-900 px-6 py-2 rounded-full font-bold shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:bg-purple-50 hover:scale-105 flex items-center gap-2"
                            >
                                <MapPinIcon className="w-4 h-4 text-purple-600"/> Ampliar Mapa
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="eventDate" className="block text-sm font-medium text-gray-300 mb-2">Data de Início</label>
                    <input
                        type="date"
                        id="eventDate"
                        value={formData.date}
                        onChange={(e) => handleChange('date', e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition [color-scheme:dark]"
                    />
                </div>
                <div>
                    <label htmlFor="startTime" className="block text-sm font-medium text-gray-300 mb-2">Hora de Início</label>
                    <input
                        type="time"
                        id="startTime"
                        value={formData.startTime}
                        onChange={(e) => handleChange('startTime', e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition [color-scheme:dark]"
                    />
                </div>
                 <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-gray-300 mb-2">Data de Fim</label>
                    <input
                        type="date"
                        id="endDate"
                        value={formData.endDate}
                        onChange={(e) => handleChange('endDate', e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition [color-scheme:dark]"
                    />
                </div>
                <div>
                    <label htmlFor="endTime" className="block text-sm font-medium text-gray-300 mb-2">Hora de Fim</label>
                    <input
                        type="time"
                        id="endTime"
                        value={formData.endTime}
                        onChange={(e) => handleChange('endTime', e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition [color-scheme:dark]"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                    <label htmlFor="organizer" className="block text-sm font-medium text-gray-300 mb-2">Organizador Principal</label>
                    <input
                        type="text"
                        id="organizer"
                        value={formData.organizer}
                        onChange={(e) => handleChange('organizer', e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                        placeholder="Nome do responsável ou grupo"
                    />
                </div>
                <div>
                    <label htmlFor="contact" className="block text-sm font-medium text-gray-300 mb-2">Contato para Dúvidas</label>
                    <input
                        type="text"
                        id="contact"
                        value={formData.contact}
                        onChange={(e) => handleChange('contact', e.target.value)}
                        className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                        placeholder="E-mail ou telefone"
                    />
                </div>
            </div>
             <div>
                <label htmlFor="guestCount" className="block text-sm font-medium text-gray-300 mb-2">Número de Convidados (Estimativa)</label>
                <input
                    type="number"
                    id="guestCount"
                    value={formData.guestCount}
                    min="0"
                    onChange={(e) => handleChange('guestCount', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                />
            </div>
             <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-300 mb-2">Observações / Lembretes</label>
                <textarea
                    id="notes"
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => handleChange('notes', e.target.value)}
                    className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                    placeholder="Qualquer nota importante para o planejamento..."
                />
            </div>
            
            {isCreating && (
                <div className="pt-6 border-t border-slate-700">
                    <button
                        onClick={handleSave}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-teal-500 hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition"
                    >
                        Salvar e Continuar
                    </button>
                    <p className="text-center text-sm text-gray-500 mt-3">
                        Após salvar, você poderá gerenciar convidados, despesas e mais.
                    </p>
                </div>
            )}
        </div>
    </div>
  );
};

export default EventDetails;
