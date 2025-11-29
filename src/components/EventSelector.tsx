import React from 'react';
import { Event, UserRole } from '../types';
import { PlusIcon, TrashIcon } from './Icons';

interface EventSelectorProps {
  events: Event[];
  activeEventId: number | null;
  onSelectEvent: (id: number) => void;
  onAddEvent: () => void;
  onRemoveEvent: (id: number) => void;
  userRole: UserRole;
}

const EventSelector: React.FC<EventSelectorProps> = ({ events, activeEventId, onSelectEvent, onAddEvent, onRemoveEvent, userRole }) => {
  const handleRemove = () => {
    if (activeEventId && window.confirm('Tem certeza de que deseja excluir este evento? Esta ação não pode ser desfeita.')) {
        onRemoveEvent(activeEventId);
    }
  };
  
  const canManageEvents = userRole === 'admin' || userRole === 'organizer';

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-lg p-4 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <label htmlFor="event-selector" className="text-gray-300 font-medium">Evento Atual:</label>
        <select
          id="event-selector"
          value={activeEventId ?? ''}
          onChange={(e) => onSelectEvent(Number(e.target.value))}
          className="bg-slate-700 border border-slate-600 text-white rounded-md p-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
          disabled={events.length === 0}
        >
          {events.length > 0 ? events.map(event => (
            <option key={event.id} value={event.id}>
              {event.details.name}
            </option>
          )) : <option>Nenhum evento disponível</option>}
        </select>
      </div>
      
      {canManageEvents && (
        <div className="flex items-center gap-2">
            <button
            onClick={onAddEvent}
            className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-teal-500 hover:opacity-90 text-white font-bold py-2 px-4 rounded-lg transition"
            >
            <PlusIcon /> Criar Novo Evento
            </button>
            <button
                onClick={handleRemove}
                disabled={!activeEventId || events.length === 0}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition disabled:bg-red-800 disabled:cursor-not-allowed"
            >
                <TrashIcon /> Excluir Evento
            </button>
        </div>
      )}
    </div>
  );
};

export default EventSelector;