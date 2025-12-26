import React, { useRef, useEffect } from 'react';
import { useGeminiLive } from '../hooks/useGeminiLive';
import { Message as MessageType, Role } from '../types';
import { Message } from './Message';
import { OrbVisualizer } from './OrbVisualizer';
import { MicIcon, StopIcon, CpuIcon } from './Icons';

export const ChatInterface: React.FC = () => {
  const { status, history, startSession, stopSession, error } = useGeminiLive();
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const isSessionActive = status !== 'idle' && status !== 'error';

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [history, status]);

  const initialMessage: MessageType = {
    role: Role.SYSTEM,
    text: "Anjo-X Open Access [Gemini 3 Flash Core] initialized.\nReasoning Budget: 24,576 tokens.\nCommunity Link: ACTIVE & FREE.\nReady for high-speed task orchestration.",
  };

  const messagesToShow = history.length > 0 ? history : [initialMessage];

  return (
    <div className="flex flex-col h-full w-full relative z-10">
      {/* Header */}
      <header className="h-16 border-b border-zinc-800/50 flex items-center justify-between px-8 bg-[#0a0a0c]/60 backdrop-blur-xl">
        <div className="flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${isSessionActive ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.8)]' : 'bg-zinc-700'}`}></div>
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-[0.2em]">
                {status === 'idle' ? 'Core Standby' : `STATUS: ${status}`}
            </span>
        </div>
        <div className="flex items-center gap-6 text-[10px] font-mono text-zinc-500">
            <span className="flex items-center gap-1.5"><div className="w-1 h-1 bg-emerald-500 rounded-full"></div> Core: G3-Flash</span>
            <span className="flex items-center gap-1.5"><div className="w-1 h-1 bg-teal-500 rounded-full"></div> Tier: Open Access</span>
        </div>
      </header>

      {/* Chat Area */}
      <div ref={chatContainerRef} className="flex-grow p-8 overflow-y-auto space-y-8 scroll-smooth scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
        {messagesToShow.map((msg, index) => (
          <Message key={index} message={msg} />
        ))}
        {status === 'processing' && (
            <div className="flex flex-col gap-2 px-6">
                <div className="flex items-center gap-3 text-emerald-400 text-xs font-mono animate-pulse">
                    <CpuIcon size={14} />
                    <span>Gemini 3 Flash Deep Reasoning...</span>
                </div>
                <div className="w-48 h-1 bg-zinc-900 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 animate-[loading_1.5s_infinite] w-1/2"></div>
                </div>
            </div>
        )}
      </div>

      {/* Control Bar */}
      <div className="p-8 border-t border-zinc-800/50 bg-[#070708]">
        <div className="max-w-5xl mx-auto flex flex-col gap-5">
            {error && <div className="p-3 bg-red-950/20 border border-red-900/50 text-red-400 text-[10px] rounded-lg text-center uppercase font-bold tracking-widest">{error}</div>}
            
            <div className="flex items-center gap-6 bg-zinc-900/40 p-3 rounded-2xl border border-zinc-800/50 shadow-2xl backdrop-blur-md">
                <div className="flex-grow relative h-14 flex items-center px-6">
                    <OrbVisualizer status={status} />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        {!isSessionActive && <span className="text-xs text-zinc-600 uppercase tracking-widest font-bold">Inicie o Link de Voz com o Core Gratuito</span>}
                    </div>
                </div>

                <div className="h-10 w-[1px] bg-zinc-800/50"></div>

                <button
                    onClick={isSessionActive ? stopSession : startSession}
                    disabled={status === 'connecting'}
                    className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 transform active:scale-95 ${
                        isSessionActive 
                        ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/30' 
                        : 'bg-emerald-600 text-white hover:bg-emerald-500 hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] border border-emerald-400/30'
                    }`}
                >
                    {isSessionActive ? (
                        <StopIcon size={24} />
                    ) : (
                        <MicIcon size={24} />
                    )}
                </button>
            </div>
            <div className="text-center">
                <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-bold">Anjo-X Community Trace | Open Access Mode Enabled</p>
            </div>
        </div>
      </div>
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
};