

import React, { useState, useMemo, useEffect } from 'react';
import { Event, EventDetailsType, Guest, Expense, Tab, Poll, Suggestion, User, UserRole, Song, TimelineItem } from './types';
import Header from './components/Header';
import EventDetails from './components/EventDetails';
import GuestManager from './components/GuestManager';
import ExpenseTracker from './components/ExpenseTracker';
import BbqCalculator from './components/BbqCalculator';
import InvitationGenerator from './components/InvitationGenerator';
import ExpenseSplit from './components/ExpenseSplit';
import EventSelector from './components/EventSelector';
import SocialManager from './components/SocialManager';
import PollsManager from './components/PollsManager';
import SuggestionsManager from './components/SuggestionsManager';
import TeamManager from './components/TeamManager';
import MyGuestProfile from './components/MyGuestProfile';
import LoginPage from './components/LoginPage';
import ChecklistManager from './components/ChecklistManager';
import LocationFinder from './components/LocationFinder';
import PlaylistManager from './components/PlaylistManager';
import TimelineManager from './components/TimelineManager';
import ChatBot from './components/ChatBot';
import { CalendarIcon, UsersIcon, CurrencyDollarIcon, FireIcon, MailIcon, ScaleIcon, ShareIcon, PollIcon, LightbulbIcon, UsersGroupIcon, UserCircleIcon, ChecklistIcon, MapPinIcon, MusicNoteIcon, ClockIcon } from './components/Icons';

const initialUsers: User[] = [
  { id: 1, username: 'admin', password: 'admin123', role: 'admin' },
  { id: 2, username: 'organizador', password: 'festa123', role: 'organizer' },
  { id: 3, username: 'alice@example.com', password: '9999', role: 'guest' },
  { id: 4, username: 'editor', password: 'editor123', role: 'organizer' },
];

const initialEventId = 1;
const initialEvent: Event = {
  id: initialEventId,
  organizerId: 2, // 'organizador' is the owner
  editorIds: [4], // 'editor' can also edit this event
  details: {
    name: 'Festa do Organizador',
    date: new Date().toISOString().split('T')[0],
    startTime: '18:00',
    endDate: new Date().toISOString().split('T')[0],
    endTime: '23:00',
    description: 'Uma festa de confraternização para celebrar as conquistas do ano.',
    organizer: 'Equipe de Eventos',
    contact: 'eventos@empresa.com',
    address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP',
    notes: 'Lembrar de confirmar o DJ. Verificar acesso para cadeirantes.',
    guestCount: 2,
    socialLinks: {
      instagram: 'https://instagram.com/meuevento',
    },
  },
  guests: [
    { id: 1, name: 'Alice', phone: '5511999999999', email: 'alice@example.com', companions: [{name: 'Carlos'}], userId: 3 },
    { id: 2, name: 'Beto', phone: '5511988888888', email: 'beto@example.com', companions: [] },
  ],
  expenses: [
    { id: 1, description: 'Aluguel do Espaço', amount: 500, category: 'Local', splitWith: [1, 2], paidById: 1, supplierPhone: '5511912345678', supplierEmail: 'contato@espaco.com' },
    { id: 2, description: 'DJ Set', amount: 150, category: 'Entretenimento', splitWith: [1, 2], paidById: 2 },
  ],
  polls: [
      {
          id: 1,
          question: 'Qual estilo de música prefere?',
          options: [{id: 1, text: 'Rock'}, {id: 2, text: 'Samba'}, {id: 3, text: 'Eletrônica'}],
          votes: new Map([[3, 1]]) // userId 3 (Alice) voted for option 1 (Samba's ID was 2 before, now it's 1)
      }
  ],
  suggestions: [
      { id: 1, guestId: 1, text: 'Poderia ter uma opção de comida vegetariana.', isRead: true, reply: 'Ótima ideia! Vamos providenciar.' },
      { id: 2, guestId: 2, text: 'Que tal um show de mágica?', isRead: false, reply: '' },
  ],
  checklist: [
      { id: 1, text: 'Confirmar reserva do local', completed: true },
      { id: 2, text: 'Contratar serviço de buffet', completed: false },
      { id: 3, text: 'Enviar convites', completed: false },
  ],
  playlist: [
      { id: 1, title: 'Bohemian Rhapsody', artist: 'Queen', addedByUserId: 2, votes: [2, 3] },
      { id: 2, title: 'Evidências', artist: 'Chitãozinho & Xororó', addedByUserId: 3, votes: [3] }
  ],
  timeline: [
      { id: 1, time: '18:00', title: 'Recepção dos Convidados', description: 'Entrada permitida, welcome drinks.' },
      { id: 2, time: '19:30', title: 'Jantar Servido', description: 'Buffet liberado no salão principal.' },
      { id: 3, time: '21:00', title: 'Pista de Dança', description: 'DJ começa a tocar.' }
  ]
};


const App: React.FC = () => {
    const [users, setUsers] = useState<User[]>(() => {
        try {
            const savedUsers = localStorage.getItem('partyPlannerUsers');
            return savedUsers ? JSON.parse(savedUsers) : initialUsers;
        } catch (error) {
            console.error("Failed to parse users from localStorage", error);
            return initialUsers;
        }
    });

    const [events, setEvents] = useState<Event[]>(() => {
        try {
            const savedEvents = localStorage.getItem('partyPlannerEvents');
            if (savedEvents) {
                const parsed = JSON.parse(savedEvents);
                // Re-hydrate Map objects from arrays
                return parsed.map((event: any) => ({
                    ...event,
                    details: { ...event.details, address: event.details.address || '' }, // Ensure address exists
                    polls: event.polls.map((poll: any) => ({
                        ...poll,
                        votes: new Map(poll.votes),
                    })),
                    // Ensure new properties exist for legacy data
                    checklist: event.checklist || [],
                    playlist: event.playlist || [],
                    timeline: event.timeline || [],
                }));
            }
            return [initialEvent];
        } catch (error) {
            console.error("Failed to parse events from localStorage", error);
            return [initialEvent];
        }
    });

    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        try {
            const savedUser = sessionStorage.getItem('partyPlannerCurrentUser');
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (error) {
            console.error("Failed to parse current user from sessionStorage", error);
            return null;
        }
    });

  const [activeEventId, setActiveEventId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('event');
  const [isCreatingNewEvent, setIsCreatingNewEvent] = useState(false);
  
  // Persist state to localStorage/sessionStorage
  useEffect(() => {
    try {
        localStorage.setItem('partyPlannerUsers', JSON.stringify(users));
    } catch (error) {
        console.error("Failed to save users to localStorage", error);
    }
  }, [users]);

  useEffect(() => {
    try {
        // De-hydrate Map objects to arrays for JSON compatibility
        const eventsToSave = events.map(event => ({
            ...event,
            polls: event.polls.map(poll => ({
                ...poll,
                votes: Array.from(poll.votes.entries()),
            })),
        }));
        localStorage.setItem('partyPlannerEvents', JSON.stringify(eventsToSave));
    } catch (error) {
        console.error("Failed to save events to localStorage", error);
    }
  }, [events]);

  useEffect(() => {
    try {
        sessionStorage.setItem('partyPlannerCurrentUser', JSON.stringify(currentUser));
    } catch (error) {
        console.error("Failed to save current user to sessionStorage", error);
    }
  }, [currentUser]);


  const activeEvent = useMemo(() => events.find(e => e.id === activeEventId), [events, activeEventId]);

  const hasEditPermission = useMemo(() => {
    if (!currentUser || !activeEvent) return false;
    if (currentUser.role === 'admin') return true;
    if (currentUser.role === 'organizer') {
        return activeEvent.organizerId === currentUser.id || activeEvent.editorIds.includes(currentUser.id);
    }
    return false;
  }, [currentUser, activeEvent]);

  const visibleEvents = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') {
        return events;
    }
    if (currentUser.role === 'organizer') {
        return events.filter(e => e.organizerId === currentUser.id || e.editorIds.includes(currentUser.id));
    }
    if (currentUser.role === 'guest') {
        return events.filter(e => e.guests.some(g => g.userId === currentUser.id));
    }
    return [];
  }, [events, currentUser]);

  useEffect(() => {
      if (currentUser && visibleEvents.length > 0 && !visibleEvents.some(e => e.id === activeEventId)) {
          setActiveEventId(visibleEvents[0].id);
      } else if (currentUser && visibleEvents.length === 0) {
          setActiveEventId(null);
      }
  }, [currentUser, visibleEvents, activeEventId]);


  const handleLogin = (username: string, password: string): boolean => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        setCurrentUser(user);
        return true;
    } else {
        return false;
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveEventId(null);
    setIsCreatingNewEvent(false);
  };
  
  const handleSaveEventDetails = (newDetails: EventDetailsType) => {
    setEvents(prevEvents => prevEvents.map(event =>
      event.id === activeEventId
        ? { ...event, details: newDetails }
        : event
    ));
    // If we were creating a new event, we are done now
    if (isCreatingNewEvent) {
        setIsCreatingNewEvent(false);
    }
  };
  
  // Guest Management
  const addGuest = (guest: Omit<Guest, 'id' | 'userId'> & { role: UserRole }) => {
    const phoneDigits = guest.phone.replace(/\D/g, '');
    if (!guest.email || phoneDigits.length < 4) {
      alert('Email e um telefone com pelo menos 4 dígitos são obrigatórios.');
      return;
    }

    const newUserId = Date.now();
    const newUser: User = {
        id: newUserId,
        username: guest.email,
        password: phoneDigits.slice(-4),
        role: guest.role,
    };
    setUsers(prevUsers => [...prevUsers, newUser]);
    
    const { role, ...guestData } = guest;
    const newGuest = { ...guestData, id: Date.now() + 1, userId: newUserId };

    setEvents(prevEvents => prevEvents.map(event => {
      if (event.id === activeEventId) {
        const updatedGuests = [...event.guests, newGuest];
        const updatedEditorIds = guest.role === 'organizer' 
            ? [...event.editorIds, newUserId] 
            : event.editorIds;
        return {
          ...event,
          guests: updatedGuests,
          editorIds: updatedEditorIds,
          details: { ...event.details, guestCount: updatedGuests.length }
        };
      }
      return event;
    }));
  };

  const updateGuest = (updatedGuestWithRole: Guest & { role: UserRole }) => {
    const { role, ...updatedGuest } = updatedGuestWithRole;
    const phoneDigits = updatedGuest.phone.replace(/\D/g, '');
    if (updatedGuest.userId && (!updatedGuest.email || phoneDigits.length < 4)) {
        alert('Email e um telefone com pelo menos 4 dígitos são obrigatórios para um usuário convidado.');
        return;
    }

    if (updatedGuest.userId) {
        setUsers(prevUsers => prevUsers.map(user => 
            user.id === updatedGuest.userId
            ? { ...user, username: updatedGuest.email, password: phoneDigits.slice(-4), role: role }
            : user
        ));
    }

    setEvents(prevEvents => prevEvents.map(event => {
      if (event.id === activeEventId) {
        const oldGuest = event.guests.find(g => g.id === updatedGuest.id);
        const oldUser = oldGuest?.userId ? users.find(u => u.id === oldGuest.userId) : undefined;
        const oldRole = oldUser?.role;
        
        let updatedEditorIds = [...event.editorIds];
        if (updatedGuest.userId) {
            if (role === 'organizer' && oldRole !== 'organizer') {
                updatedEditorIds.push(updatedGuest.userId);
            } else if (role !== 'organizer' && oldRole === 'organizer') {
                updatedEditorIds = updatedEditorIds.filter(id => id !== updatedGuest.userId);
            }
        }

        return {
          ...event,
          editorIds: updatedEditorIds,
          guests: event.guests.map(guest => guest.id === updatedGuest.id ? updatedGuest : guest)
        };
      }
      return event;
    }));
  };

  const handleUpdateGuestProfile = (updatedGuest: Guest) => {
    const user = users.find(u => u.id === updatedGuest.userId);
    const role = user?.role || 'guest';
    updateGuest({ ...updatedGuest, role });
  };

  const removeGuest = (id: number) => {
    let guestToRemove: Guest | undefined;
    const activeEv = events.find(e => e.id === activeEventId);
    if(activeEv) {
        guestToRemove = activeEv.guests.find(g => g.id === id);
    }
    
    if (guestToRemove && guestToRemove.userId) {
        const userIdToRemove = guestToRemove.userId;
        setUsers(prevUsers => prevUsers.filter(user => user.id !== userIdToRemove));
    }

    setEvents(prevEvents => prevEvents.map(event => {
      if (event.id === activeEventId) {
        const updatedGuests = event.guests.filter(g => g.id !== id);
        // Also remove guest from any expense splits
        const updatedExpenses = event.expenses.map(expense => ({
            ...expense,
            splitWith: expense.splitWith.filter(guestId => guestId !== id),
        }));
        return {
          ...event,
          guests: updatedGuests,
          expenses: updatedExpenses,
          details: { ...event.details, guestCount: updatedGuests.length }
        };
      }
      return event;
    }));
  };

  // Expense Management
  const addExpense = (expense: Omit<Expense, 'id'>) => {
      const newExpense = { ...expense, id: Date.now() };
      setEvents(prevEvents => prevEvents.map(event => 
        event.id === activeEventId
          ? { ...event, expenses: [...event.expenses, newExpense] }
          : event
      ));
  };

  const updateExpense = (updatedExpense: Expense) => {
    setEvents(prevEvents => prevEvents.map(event => {
      if (event.id === activeEventId) {
        return {
          ...event,
          expenses: event.expenses.map(expense => 
            expense.id === updatedExpense.id ? updatedExpense : expense
          ),
        };
      }
      return event;
    }));
  };

  const removeExpense = (id: number) => {
      setEvents(prevEvents => prevEvents.map(event =>
        event.id === activeEventId
          ? { ...event, expenses: event.expenses.filter(e => e.id !== id) }
          : event
      ));
  };

  // Checklist Management
  const handleAddChecklistItem = (text: string) => {
    const newItem = { id: Date.now(), text, completed: false };
    setEvents(prevEvents => prevEvents.map(event => 
        event.id === activeEventId
        ? { ...event, checklist: [...(event.checklist || []), newItem] }
        : event
    ));
  };

  const handleToggleChecklistItem = (id: number) => {
      setEvents(prevEvents => prevEvents.map(event => 
        event.id === activeEventId
        ? { 
            ...event, 
            checklist: event.checklist.map(item => 
                item.id === id ? { ...item, completed: !item.completed } : item
            ) 
          }
        : event
      ));
  };

  const handleRemoveChecklistItem = (id: number) => {
      setEvents(prevEvents => prevEvents.map(event => 
        event.id === activeEventId
        ? { ...event, checklist: event.checklist.filter(item => item.id !== id) }
        : event
      ));
  };

  // Playlist Management
  const handleAddSong = (title: string, artist: string) => {
      if (!currentUser) return;
      const newSong: Song = { id: Date.now(), title, artist, addedByUserId: currentUser.id, votes: [currentUser.id] };
      setEvents(prevEvents => prevEvents.map(event =>
          event.id === activeEventId
          ? { ...event, playlist: [...(event.playlist || []), newSong] }
          : event
      ));
  };

  const handleVoteSong = (songId: number, userId: number) => {
      setEvents(prevEvents => prevEvents.map(event =>
        event.id === activeEventId
        ? {
            ...event,
            playlist: event.playlist.map(song => {
                if (song.id === songId) {
                    const newVotes = song.votes.includes(userId)
                        ? song.votes.filter(id => id !== userId) // unvote
                        : [...song.votes, userId]; // vote
                    return { ...song, votes: newVotes };
                }
                return song;
            })
        }
        : event
      ));
  };

  const handleRemoveSong = (songId: number) => {
      setEvents(prevEvents => prevEvents.map(event => 
        event.id === activeEventId
        ? { ...event, playlist: event.playlist.filter(song => song.id !== songId) }
        : event
      ));
  };

  // Timeline Management
  const handleAddTimelineItem = (item: Omit<TimelineItem, 'id'>) => {
      const newItem = { ...item, id: Date.now() };
      setEvents(prevEvents => prevEvents.map(event =>
        event.id === activeEventId
        ? { ...event, timeline: [...(event.timeline || []), newItem] }
        : event
      ));
  };

  const handleUpdateTimelineItem = (updatedItem: TimelineItem) => {
      setEvents(prevEvents => prevEvents.map(event =>
        event.id === activeEventId
        ? { 
            ...event, 
            timeline: event.timeline.map(item => item.id === updatedItem.id ? updatedItem : item) 
          }
        : event
      ));
  };

  const handleRemoveTimelineItem = (id: number) => {
      setEvents(prevEvents => prevEvents.map(event =>
        event.id === activeEventId
        ? { ...event, timeline: event.timeline.filter(item => item.id !== id) }
        : event
      ));
  };

  // Event Management
  const addEvent = () => {
    if (!currentUser || currentUser.role === 'guest') return;
    const newEventId = Date.now();
    const newEvent: Event = {
      id: newEventId,
      organizerId: currentUser.id,
      editorIds: [],
      details: {
        name: 'Novo Evento',
        date: new Date().toISOString().split('T')[0],
        startTime: '19:00',
        endDate: new Date().toISOString().split('T')[0],
        endTime: '23:59',
        description: '',
        organizer: currentUser.username,
        contact: '',
        address: '',
        notes: '',
        guestCount: 0,
        socialLinks: {},
      },
      guests: [],
      expenses: [],
      polls: [],
      suggestions: [],
      checklist: [],
      playlist: [],
      timeline: [],
    };
    setEvents(prevEvents => [...prevEvents, newEvent]);
    setActiveEventId(newEventId);
    setActiveTab('event');
    setIsCreatingNewEvent(true);
  };
  
  const removeEvent = (idToRemove: number) => {
    const isRemovingActive = activeEventId === idToRemove;
    setEvents(events.filter(event => event.id !== idToRemove));

    if (isRemovingActive) {
      setIsCreatingNewEvent(false);
      setActiveEventId(null); // Let the useEffect handle selecting the next available event
    }
  };
  
  const updateEventEditors = (editorIds: number[]) => {
     setEvents(prevEvents => prevEvents.map(event =>
        event.id === activeEventId
        ? { ...event, editorIds: editorIds }
        : event
    ));
  };

  const handleSelectEvent = (id: number) => {
    setActiveEventId(id);
    setIsCreatingNewEvent(false);
    setActiveTab('event');
  };

  // Socials
  const handleUpdateSocialLink = (platform: string, link: string) => {
     setEvents(prevEvents => prevEvents.map(event =>
      event.id === activeEventId
        ? { ...event, details: { ...event.details, socialLinks: {...event.details.socialLinks, [platform]: link } } }
        : event
    ));
  };

  // Polls
  const addPoll = (poll: Omit<Poll, 'id' | 'votes'>) => {
    const newPoll = { ...poll, id: Date.now(), votes: new Map<number, number>() };
     setEvents(prevEvents => prevEvents.map(event =>
      event.id === activeEventId
        ? { ...event, polls: [...event.polls, newPoll] }
        : event
    ));
  };

  const removePoll = (pollId: number) => {
     setEvents(prevEvents => prevEvents.map(event =>
      event.id === activeEventId
        ? { ...event, polls: event.polls.filter(p => p.id !== pollId) }
        : event
    ));
  };

  const handleVote = (pollId: number, guestUserId: number, optionId: number) => {
    setEvents(prevEvents => prevEvents.map(event => {
        if (event.id === activeEventId) {
            const updatedPolls = event.polls.map(poll => {
                if (poll.id === pollId) {
                    const newVotes = new Map(poll.votes);
                    newVotes.set(guestUserId, optionId);
                    return { ...poll, votes: newVotes };
                }
                return poll;
            });
            return { ...event, polls: updatedPolls };
        }
        return event;
    }));
  };

  // Suggestions
  const addSuggestion = (suggestion: Omit<Suggestion, 'id' | 'isRead' | 'reply'>) => {
    const newSuggestion = {
        ...suggestion,
        id: Date.now(),
        isRead: false,
        reply: '',
    };
    setEvents(prevEvents => prevEvents.map(event =>
      event.id === activeEventId
        ? { ...event, suggestions: [...event.suggestions, newSuggestion] }
        : event
    ));
  };

  const toggleSuggestionRead = (suggestionId: number) => {
    setEvents(prevEvents => prevEvents.map(event =>
      event.id === activeEventId
        ? { ...event, suggestions: event.suggestions.map(s => s.id === suggestionId ? {...s, isRead: !s.isRead} : s) }
        : event
    ));
  };

  const replyToSuggestion = (suggestionId: number, reply: string) => {
     setEvents(prevEvents => prevEvents.map(event =>
      event.id === activeEventId
        ? { ...event, suggestions: event.suggestions.map(s => s.id === suggestionId ? {...s, reply, isRead: true} : s) }
        : event
    ));
  };
  
  const TABS: { id: Tab; name: string; icon: React.ReactElement; roles: UserRole[] }[] = [
    { id: 'event', name: 'Detalhes', icon: <CalendarIcon />, roles: ['admin', 'organizer', 'guest'] },
    { id: 'profile', name: 'Meu Perfil', icon: <UserCircleIcon />, roles: ['guest'] },
    { id: 'timeline', name: 'Cronograma', icon: <ClockIcon />, roles: ['admin', 'organizer', 'guest'] },
    { id: 'checklist', name: 'Checklist', icon: <ChecklistIcon />, roles: ['admin', 'organizer'] },
    { id: 'locations', name: 'Locais & Serviços', icon: <MapPinIcon />, roles: ['admin', 'organizer'] },
    { id: 'guests', name: 'Convidados', icon: <UsersIcon />, roles: ['admin', 'organizer'] },
    { id: 'expenses', name: 'Despesas', icon: <CurrencyDollarIcon />, roles: ['admin', 'organizer'] },
    { id: 'team', name: 'Equipe', icon: <UsersGroupIcon />, roles: ['admin', 'organizer']},
    { id: 'split', name: 'Dividir Contas', icon: <ScaleIcon />, roles: ['admin', 'organizer'] },
    { id: 'calculator', name: 'Churrascômetro', icon: <FireIcon />, roles: ['admin', 'organizer'] },
    { id: 'playlist', name: 'Playlist Colaborativa', icon: <MusicNoteIcon />, roles: ['admin', 'organizer', 'guest'] },
    { id: 'invitation', name: 'Convites', icon: <MailIcon />, roles: ['admin', 'organizer'] },
    { id: 'social', name: 'Social', icon: <ShareIcon />, roles: ['admin', 'organizer'] },
    { id: 'polls', name: 'Enquetes', icon: <PollIcon />, roles: ['admin', 'organizer', 'guest'] },
    { id: 'suggestions', name: 'Sugestões', icon: <LightbulbIcon />, roles: ['admin', 'organizer', 'guest'] },
  ];
  
  const renderContent = (event: Event) => {
    const { details, guests, expenses, polls, suggestions, checklist, playlist, timeline } = event;
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    if (isCreatingNewEvent && event.id === activeEventId) {
        return <EventDetails 
            eventDetails={details} 
            onSave={handleSaveEventDetails}
            isCreating={true}
        />;
    }

    switch (activeTab) {
      case 'event':
        return <EventDetails eventDetails={details} onSave={handleSaveEventDetails} />;
      case 'checklist':
        return <ChecklistManager 
            checklist={checklist || []} 
            onAddItem={handleAddChecklistItem} 
            onToggleItem={handleToggleChecklistItem}
            onRemoveItem={handleRemoveChecklistItem}
        />;
      case 'locations':
        return <LocationFinder />;
      case 'playlist':
        return <PlaylistManager 
            playlist={playlist || []}
            currentUser={currentUser!}
            onAddSong={handleAddSong}
            onVoteSong={handleVoteSong}
            onRemoveSong={handleRemoveSong}
        />;
      case 'timeline':
        return <TimelineManager
            timeline={timeline || []}
            onAddItem={handleAddTimelineItem}
            onUpdateItem={handleUpdateTimelineItem}
            onRemoveItem={handleRemoveTimelineItem}
            isOrganizer={hasEditPermission}
        />;
      case 'guests':
        return <GuestManager users={users} guests={guests} onAddGuest={addGuest} onUpdateGuest={updateGuest} onRemoveGuest={removeGuest} guestCount={details.guestCount} />;
      case 'expenses':
        return <ExpenseTracker expenses={expenses} guests={guests} onAddExpense={addExpense} onUpdateExpense={updateExpense} onRemoveExpense={removeExpense} totalExpenses={totalExpenses} />;
      case 'split':
        return <ExpenseSplit expenses={expenses} guests={guests} />;
      case 'calculator':
        return <BbqCalculator guestCount={details.guestCount} />;
      case 'invitation':
        return <InvitationGenerator eventDetails={details} />;
      case 'social':
        return <SocialManager eventDetails={details} guests={guests} onUpdateSocialLink={handleUpdateSocialLink} />;
      case 'polls':
        return <PollsManager polls={polls} onAddPoll={addPoll} onRemovePoll={removePoll} onVote={handleVote} currentUser={currentUser} eventGuests={guests} />;
      case 'suggestions':
        return <SuggestionsManager suggestions={suggestions} guests={guests} onToggleRead={toggleSuggestionRead} onReply={replyToSuggestion} currentUser={currentUser!} onAddSuggestion={addSuggestion} />;
      case 'team':
         const allOrganizers = users.filter(u => u.role === 'organizer' && u.id !== event.organizerId);
         return <TeamManager allOrganizers={allOrganizers} editorIds={event.editorIds} onUpdateEditors={updateEventEditors} />;
      case 'profile':
        const guestProfile = guests.find(g => g.userId === currentUser?.id);
        return guestProfile ? <MyGuestProfile guest={guestProfile} onUpdateGuest={handleUpdateGuestProfile} /> : <p>Perfil não encontrado.</p>;
      default:
        return null;
    }
  };

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const canManageEvents = currentUser.role === 'admin' || currentUser.role === 'organizer';

  const visibleTabs = TABS.filter(tab => {
    if (!tab.roles.includes(currentUser.role)) return false;
    // Hide 'team' tab if user is not the main organizer
    if (tab.id === 'team' && activeEvent?.organizerId !== currentUser.id) return false;
    // For organizers, hide tabs if they don't have edit permission
    if (currentUser.role === 'organizer' && !['event', 'polls', 'suggestions', 'team', 'profile', 'checklist', 'locations', 'playlist', 'timeline'].includes(tab.id)) {
        return hasEditPermission;
    }
    return true;
  });

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white min-h-screen relative">
      <Header currentUser={currentUser} onLogout={handleLogout} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <EventSelector
          events={visibleEvents}
          activeEventId={activeEventId}
          onSelectEvent={handleSelectEvent}
          onAddEvent={addEvent}
          onRemoveEvent={removeEvent}
          userRole={currentUser.role}
        />
        
        {activeEvent ? (
          <div className="flex flex-col md:flex-row flex-1 gap-6 md:gap-8 mt-6">
            {!(isCreatingNewEvent && activeEvent.id === activeEventId) && (
              <nav className="w-full md:w-64 bg-slate-800/50 p-4 md:p-6 border border-slate-700 rounded-lg self-start overflow-y-auto max-h-[80vh]">
                <h3 className="text-lg font-semibold text-gray-300 mb-4">Gerenciar</h3>
                <ul className="space-y-2">
                  {visibleTabs.map(tab => (
                    <li key={tab.id}>
                      <button
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-md text-sm font-medium transition ${
                          activeTab === tab.id
                            ? 'bg-purple-600 text-white shadow-md'
                            : 'text-gray-300 hover:bg-slate-700/50 hover:text-white'
                        }`}
                      >
                        {tab.icon}
                        {tab.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            
            <section className="flex-1">
              {renderContent(activeEvent)}
            </section>
          </div>
        ) : (
          <div className="text-center text-gray-400 py-16 bg-slate-800/50 rounded-lg mt-6">
            <h2 className="text-2xl font-bold mb-2">Bem-vindo(a), {currentUser.username}!</h2>
            <p>
              {canManageEvents ? 'Selecione ou crie um evento para começar.' : 'Nenhum evento para você no momento.'}
            </p>
          </div>
        )}
      </main>
      
      {currentUser && <ChatBot activeEvent={activeEvent} />}
    </div>
  );
};

export default App;