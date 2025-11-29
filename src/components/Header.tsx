import React from 'react';
import { PartyPopperIcon } from './Icons';
import { User } from '../types';

interface HeaderProps {
    currentUser: User | null;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onLogout }) => {
  return (
    <header className="bg-slate-900/70 backdrop-blur-lg sticky top-0 z-10 border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3">
                <PartyPopperIcon />
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Party Planner Pro</h1>
            </div>
            {currentUser && (
                <div className="flex items-center gap-4">
                    <span className="text-gray-300">Olá, <span className="font-bold text-white">{currentUser.username}</span>!</span>
                    <button 
                        onClick={onLogout}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition"
                    >
                        Sair
                    </button>
                </div>
            )}
        </div>
      </div>
    </header>
  );
};

export default Header;