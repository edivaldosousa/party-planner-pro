import React, { useState } from 'react';
import { PartyPopperIcon } from './Icons';

interface LoginPageProps {
    onLogin: (username: string, password: string) => boolean;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        const success = onLogin(username, password);
        if (!success) {
            setError('Usuário ou senha inválidos. Por favor, tente novamente.');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-block bg-slate-800 p-4 rounded-full">
                         <PartyPopperIcon className="w-12 h-12 text-purple-400" />
                    </div>
                    <h1 className="text-4xl font-bold text-white tracking-tight mt-4">Party Planner Pro</h1>
                    <p className="text-gray-400">Faça login para planejar seu próximo evento.</p>
                </div>
                <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-2xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-2">Usuário</label>
                            <input
                                type="text"
                                id="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                                required
                                placeholder="e.g., admin"
                            />
                        </div>
                        <div>
                            <label htmlFor="password"className="block text-sm font-medium text-gray-300 mb-2">Senha</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-slate-700 border border-slate-600 text-white rounded-md p-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                                required
                                placeholder="e.g., admin123"
                            />
                        </div>

                        {error && (
                            <p className="text-red-500 text-sm text-center bg-red-900/20 p-3 rounded-md border border-red-500/30">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold py-3 px-4 rounded-lg transition"
                        >
                            Entrar
                        </button>
                    </form>
                </div>
                 <div className="text-center text-xs text-gray-500 mt-6">
                    <p className="font-bold">Exemplos para teste:</p>
                    <p>Admin: admin / admin123</p>
                    <p>Organizador (Dono): organizador / festa123</p>
                    <p>Organizador (Editor): editor / editor123</p>
                    <p>Convidado: alice@example.com / 9999</p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
