
import React from 'react';

interface CardProps {
  title: string;
  children: React.ReactNode;
  // FIX: Replaced JSX.Element with React.ReactElement to resolve namespace error.
  icon?: React.ReactElement;
}

const Card: React.FC<CardProps> = ({ title, icon, children }) => {
  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden">
      <div className="p-5 bg-gray-700/50">
        <div className="flex items-center gap-3">
            {icon}
            <h3 className="text-xl font-semibold text-white">{title}</h3>
        </div>
      </div>
      <div className="p-5">
        {children}
      </div>
    </div>
  );
};

export default Card;