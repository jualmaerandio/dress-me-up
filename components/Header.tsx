
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-6 px-4 mb-8 text-center">
      <h1 className="text-4xl md:text-5xl font-display font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-white to-amber-200">
        IDENTITY<span className="text-white/40">SAFE</span>
      </h1>
      <p className="mt-2 text-zinc-400 font-medium tracking-wide uppercase text-xs">
        Advanced AI Character Synthesis & Style Transfer
      </p>
      <div className="mt-4 flex justify-center space-x-2">
        <span className="px-2 py-1 rounded bg-zinc-800 text-[10px] text-zinc-400 font-bold uppercase tracking-widest border border-zinc-700">100% Face Fidelity</span>
        <span className="px-2 py-1 rounded bg-zinc-800 text-[10px] text-zinc-400 font-bold uppercase tracking-widest border border-zinc-700">Cinematic Rendering</span>
      </div>
    </header>
  );
};

export default Header;
