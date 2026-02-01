
import React, { useState, useCallback } from 'react';
import { StyleID, AspectRatio, AppState, QualityTier } from './types';
import { STYLES } from './constants';
import { GeminiService } from './services/geminiService';
import Header from './components/Header';
import ImageCapture from './components/ImageCapture';
import StyleSelector from './components/StyleSelector';
import AspectRatioSelector from './components/AspectRatioSelector';

// Extend window interface for AI Studio helpers
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    originalImage: null,
    processedImage: null,
    isRemastered: true,
    selectedStyle: null,
    selectedRatio: '1:1',
    qualityTier: 'standard',
    isProcessing: false,
    error: null,
  });

  const handleImageReady = (base64: string) => {
    setState(prev => ({ ...prev, originalImage: base64, processedImage: null, error: null }));
  };

  const reset = () => {
    setState(prev => ({ ...prev, originalImage: null, processedImage: null, selectedStyle: null, error: null }));
  };

  const handleOpenKeySelector = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
    }
  };

  const handleProcess = async () => {
    if (!state.originalImage || !state.selectedStyle) return;

    // Check for API Key selection if using Pro
    if (state.qualityTier === 'ultra_pro') {
      try {
        if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
          await window.aistudio.openSelectKey();
        }
      } catch (e) {
        console.error("Key selection check failed", e);
      }
    }

    setState(prev => ({ ...prev, isProcessing: true, error: null }));
    
    try {
      const selectedStyleObj = STYLES.find(s => s.id === state.selectedStyle);
      if (!selectedStyleObj) throw new Error("Selected style is invalid.");

      const modelName = state.qualityTier === 'ultra_pro' ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
      
      const gemini = GeminiService.getInstance();
      const result = await gemini.transformImage(
        state.originalImage,
        selectedStyleObj.prompt,
        state.selectedRatio,
        state.isRemastered,
        modelName
      );

      setState(prev => ({ ...prev, processedImage: result, isProcessing: false }));
    } catch (err: any) {
      console.error("Synthesis Error:", err);
      let errorMsg = "Synthesis engine encountered an error.";
      
      const errStr = typeof err === 'string' ? err : (err.message || JSON.stringify(err));
      
      if (errStr.includes('403') || errStr.toLowerCase().includes('permission')) {
        errorMsg = "Ultra Pro Access Denied: This model requires a Paid Project API Key. Switch to Standard tier or use a billing-enabled key.";
      } else if (errStr.includes('500') || errStr.includes('xhr')) {
        errorMsg = "The AI engine is currently overloaded. Please retry in a few moments.";
      } else {
        errorMsg = errStr;
      }

      setState(prev => ({ ...prev, error: errorMsg, isProcessing: false }));
    }
  };

  const downloadImage = () => {
    if (!state.processedImage) return;
    const link = document.createElement('a');
    link.href = state.processedImage;
    link.download = `identitysafe-${state.qualityTier}-${state.selectedStyle}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAuthError = state.error?.includes('Ultra Pro Access Denied');

  return (
    <div className={`min-h-screen pb-24 transition-colors duration-1000 ${state.qualityTier === 'ultra_pro' ? 'bg-[#0c0c08]' : 'bg-[#0a0a0a]'}`}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <Header />

        <main className="space-y-12">
          {!state.originalImage ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
               <ImageCapture onImageReady={handleImageReady} />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start animate-in fade-in duration-500">
              {/* Left: Preview & Result */}
              <div className="space-y-6 lg:sticky lg:top-8">
                <div className="relative group">
                  <div className={`
                    relative overflow-hidden rounded-[2.5rem] border border-zinc-800 bg-black shadow-2xl transition-all duration-700
                    ${state.qualityTier === 'ultra_pro' ? 'ring-2 ring-amber-500/20 shadow-amber-500/5' : 'shadow-black/50'}
                    ${state.selectedRatio === '1:1' ? 'aspect-square' : ''}
                    ${state.selectedRatio === '3:4' ? 'aspect-[3/4]' : ''}
                    ${state.selectedRatio === '4:3' ? 'aspect-[4/3]' : ''}
                    ${state.selectedRatio === '9:16' ? 'aspect-[9/16]' : ''}
                    ${state.selectedRatio === '16:9' ? 'aspect-[16/9]' : ''}
                  `}>
                    {state.isProcessing && (
                      <div className="absolute inset-0 z-20 bg-black/80 flex flex-col items-center justify-center p-8 text-center backdrop-blur-xl">
                        <div className="relative mb-8">
                           <div className={`w-20 h-20 border-2 rounded-full ${state.qualityTier === 'ultra_pro' ? 'border-amber-400/20' : 'border-zinc-400/20'}`} />
                           <div className={`absolute inset-0 w-20 h-20 border-t-2 rounded-full animate-spin ${state.qualityTier === 'ultra_pro' ? 'border-amber-400' : 'border-white'}`} />
                        </div>
                        <h3 className="text-xl font-display font-bold text-white mb-2">
                          {state.qualityTier === 'ultra_pro' ? 'Ultra Pro Synthesis' : 'Standard Synthesis'}
                        </h3>
                        <p className="text-[11px] text-zinc-500 max-w-xs leading-relaxed uppercase tracking-widest font-bold">
                          Locking identity vectors & rendering character layers...
                        </p>
                      </div>
                    )}

                    {state.processedImage ? (
                      <img src={state.processedImage} alt="AI Result" className="w-full h-full object-contain" />
                    ) : (
                      <img src={state.originalImage} alt="Original" className="w-full h-full object-contain opacity-40 group-hover:opacity-100 transition-opacity duration-1000" />
                    )}
                    
                    {state.error && (
                      <div className="absolute inset-0 z-30 flex items-center justify-center p-6 backdrop-blur-sm bg-black/40">
                        <div className="max-w-xs w-full p-8 bg-zinc-900 border border-red-900/50 rounded-[2rem] text-center shadow-2xl animate-in zoom-in-95">
                          <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                             <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                             </svg>
                          </div>
                          <h3 className="text-white font-bold text-sm mb-3">Action Required</h3>
                          <p className="text-zinc-400 text-[11px] leading-relaxed mb-8">
                            {state.error}
                          </p>
                          <div className="space-y-3">
                             {isAuthError ? (
                               <>
                                 <button onClick={handleOpenKeySelector} className="w-full py-3 bg-amber-500 text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-amber-400 transition-colors">
                                   Select Paid API Key
                                 </button>
                                 <button onClick={() => setState(s => ({ ...s, qualityTier: 'standard', error: null }))} className="w-full py-3 bg-zinc-800 text-white font-bold text-[10px] uppercase tracking-widest rounded-xl hover:bg-zinc-700 transition-colors">
                                   Switch to Standard
                                 </button>
                               </>
                             ) : (
                               <button onClick={handleProcess} className="w-full py-3 bg-zinc-800 text-white font-bold text-[10px] uppercase tracking-widest rounded-xl hover:bg-zinc-700 transition-colors">
                                 Retry Synthesis
                               </button>
                             )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center mt-8">
                    <button onClick={reset} className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600 hover:text-white transition-colors flex items-center group">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-3 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                      Reset Studio
                    </button>
                    {state.processedImage && (
                      <button onClick={downloadImage} className="px-10 py-4 rounded-full bg-white text-black text-[11px] font-black uppercase tracking-[0.2em] hover:bg-amber-400 transition-all duration-300 shadow-2xl active:scale-95">
                        Export Synthesis
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Controls */}
              <div className="space-y-10">
                <div className="p-10 rounded-[2.5rem] bg-zinc-900/40 border border-zinc-800/40 backdrop-blur-3xl space-y-12 shadow-inner">
                  
                  {/* Synthesis Tier Selector */}
                  <div className="space-y-4">
                    <h3 className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest flex items-center">
                      <span className="w-8 h-[1px] bg-zinc-800 mr-2"></span>
                      Synthesis Engine Tier
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => setState(s => ({ ...s, qualityTier: 'standard', error: null }))}
                        className={`p-4 rounded-2xl border transition-all text-left ${state.qualityTier === 'standard' ? 'bg-zinc-800 border-white text-white' : 'bg-transparent border-zinc-800 text-zinc-600 hover:border-zinc-600'}`}
                      >
                        <div className="text-[10px] font-black uppercase tracking-widest mb-1">Standard</div>
                        <div className="text-[9px] opacity-60">Gemini 2.5 Flash</div>
                      </button>
                      <button 
                        onClick={() => setState(s => ({ ...s, qualityTier: 'ultra_pro', error: null }))}
                        className={`p-4 rounded-2xl border transition-all text-left relative overflow-hidden group ${state.qualityTier === 'ultra_pro' ? 'bg-amber-500/10 border-amber-400 text-amber-200 shadow-lg shadow-amber-500/10' : 'bg-transparent border-zinc-800 text-zinc-600 hover:border-zinc-600'}`}
                      >
                        <div className="text-[10px] font-black uppercase tracking-widest mb-1">Ultra Pro</div>
                        <div className="text-[9px] opacity-60">Gemini 3 Pro</div>
                        {state.qualityTier === 'ultra_pro' && <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />}
                      </button>
                    </div>
                  </div>

                  <div className="group">
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-zinc-200 font-bold text-sm tracking-tight">Physically Based Remastering</label>
                      <button onClick={() => setState(s => ({ ...s, isRemastered: !s.isRemastered }))} className={`w-14 h-7 rounded-full transition-all p-1.5 flex items-center ${state.isRemastered ? 'bg-amber-500' : 'bg-zinc-800'}`}>
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${state.isRemastered ? 'translate-x-7' : 'translate-x-0'}`} />
                      </button>
                    </div>
                    <p className="text-[10px] text-zinc-500 font-medium leading-relaxed">Advanced noise reduction and white-balance normalization.</p>
                  </div>

                  <AspectRatioSelector selectedRatio={state.selectedRatio} onSelect={(ratio) => setState(s => ({ ...s, selectedRatio: ratio }))} />

                  <StyleSelector selectedId={state.selectedStyle} onSelect={(id) => setState(s => ({ ...s, selectedStyle: id, error: null }))} />

                  <div className="space-y-4 pt-4">
                    <button
                      disabled={!state.selectedStyle || state.isProcessing}
                      onClick={handleProcess}
                      className={`
                        w-full py-7 rounded-3xl text-[13px] font-black uppercase tracking-[0.3em] transition-all duration-700 relative overflow-hidden
                        ${(!state.selectedStyle || state.isProcessing) 
                          ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' 
                          : 'bg-white text-black hover:scale-[1.02] shadow-2xl active:scale-95'}
                      `}
                    >
                      <span className="relative z-10">{state.isProcessing ? 'SYNTHESIZING...' : 'ACTIVATE CHARACTER SYNTHESIS'}</span>
                    </button>
                  </div>
                </div>

                <div className="p-8 rounded-[2.5rem] border border-zinc-800/50 bg-gradient-to-br from-zinc-800/10 to-transparent">
                  <div className="flex items-start space-x-5">
                     <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-700">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-zinc-400" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                     </div>
                     <div>
                        <h4 className="text-zinc-200 font-bold text-[11px] uppercase tracking-wider mb-2">IDENTITY LOCK PROTOCOL</h4>
                        <p className="text-[11px] text-zinc-500 leading-relaxed font-medium">
                          Our algorithms perform facial vector analysis to preserve structure, expression, and identity with surgical precision. Only clothing and environment are modified.
                        </p>
                     </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
