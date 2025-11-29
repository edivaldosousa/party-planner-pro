import React, { useMemo } from 'react';
import { FireIcon } from './Icons';

interface BbqCalculatorProps {
  guestCount: number;
}

const MeatCard: React.FC<{ name: string, amount: string, icon: string }> = ({ name, amount, icon }) => (
    <div className="bg-slate-700/50 p-6 rounded-lg flex flex-col items-center justify-center text-center shadow-md">
        <span className="text-5xl mb-3">{icon}</span>
        <h4 className="text-lg font-semibold text-white">{name}</h4>
        <p className="text-2xl font-bold text-purple-400">{amount}</p>
    </div>
);


const BbqCalculator: React.FC<BbqCalculatorProps> = ({ guestCount }) => {
  const calculations = useMemo(() => {
    // Assumptions: 450g total per person
    // Breakdown: 45% beef, 25% chicken, 20% sausage, 10% pork
    const totalMeat = guestCount * 0.45; // in kg
    return {
      beef: (totalMeat * 0.45).toFixed(2),
      chicken: (totalMeat * 0.25).toFixed(2),
      sausage: (totalMeat * 0.20).toFixed(2),
      pork: (totalMeat * 0.10).toFixed(2),
    };
  }, [guestCount]);

  return (
    <div className="animate-fade-in">
        <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><FireIcon /> Calculadora de Churrasco</h2>
        <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
            <p className="text-center text-lg text-gray-300 mb-6">
                Estimativa para <span className="font-bold text-purple-400">{guestCount}</span> convidados, considerando 450g de carne por pessoa.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MeatCard name="Carne Bovina" amount={`${calculations.beef} kg`} icon="🥩" />
                <MeatCard name="Frango" amount={`${calculations.chicken} kg`} icon="🍗" />
                <MeatCard name="Linguiça" amount={`${calculations.sausage} kg`} icon="🌭" />
                <MeatCard name="Carne Suína" amount={`${calculations.pork} kg`} icon="🍖" />
            </div>
            <p className="text-center text-sm text-gray-500 mt-6">
                * Valores são apenas uma estimativa. Ajuste conforme o perfil dos seus convidados.
            </p>
        </div>
    </div>
  );
};

export default BbqCalculator;