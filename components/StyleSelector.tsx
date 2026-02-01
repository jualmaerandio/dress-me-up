
import React from 'react';
import { STYLES } from '../constants';
import { StyleID } from '../types';

interface StyleSelectorProps {
  selectedId: StyleID | null;
  onSelect: (id: StyleID) => void;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ selectedId, onSelect }) => {
  return (
    <div className="w-full">
      <h3 className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center">
        <span className="w-8 h-[1px] bg-zinc-800 mr-2"></span>
        Select Cinematic Theme
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {STYLES.map((style) => (
          <button
            key={style.id}
            onClick={() => onSelect(style.id)}
            className={`
              relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300
              ${selectedId === style.id 
                ? 'bg-amber-500/10 border-amber-400 text-white shadow-[0_0_20px_rgba(251,191,36,0.15)]' 
                : 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'}
            `}
          >
            <span className="text-2xl mb-2">{style.icon}</span>
            <span className="text-[11px] font-bold uppercase tracking-tight text-center">{style.label}</span>
            {selectedId === style.id && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center border-2 border-[#0a0a0a]">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-2 w-2 text-black" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>
      {selectedId && (
        <p className="mt-4 text-xs text-zinc-500 italic text-center">
          {STYLES.find(s => s.id === selectedId)?.description}
        </p>
      )}
    </div>
  );
};

export default StyleSelector;
