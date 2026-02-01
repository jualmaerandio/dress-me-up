
import React from 'react';
import { ASPECT_RATIOS } from '../constants';
import { AspectRatio } from '../types';

interface AspectRatioSelectorProps {
  selectedRatio: AspectRatio;
  onSelect: (ratio: AspectRatio) => void;
}

const AspectRatioSelector: React.FC<AspectRatioSelectorProps> = ({ selectedRatio, onSelect }) => {
  return (
    <div className="w-full">
      <h3 className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center">
        <span className="w-8 h-[1px] bg-zinc-800 mr-2"></span>
        Aspect Ratio
      </h3>
      <div className="flex flex-wrap gap-2">
        {ASPECT_RATIOS.map((ratio) => (
          <button
            key={ratio.value}
            onClick={() => onSelect(ratio.value as AspectRatio)}
            className={`
              px-4 py-2 rounded-lg text-xs font-bold transition-all
              ${selectedRatio === ratio.value 
                ? 'bg-white text-black' 
                : 'bg-zinc-900 text-zinc-500 border border-zinc-800 hover:border-zinc-700'}
            `}
          >
            {ratio.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default AspectRatioSelector;
