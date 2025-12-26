import React from 'react';
import { Message as MessageType, Role } from '../types';
import { TerminalIcon } from './Icons';

interface MessageProps {
  message: MessageType;
}

export const Message: React.FC<MessageProps> = ({ message }) => {
  const { role, text } = message;

  const isUser = role === Role.USER;
  const isModel = role === Role.MODEL;
  const isSystem = role === Role.SYSTEM;
  const isShell = text.startsWith('[SYSTEM_IO]');

  if (isSystem) {
    return (
      <div className="flex justify-center my-8">
          <div className="bg-zinc-900/40 border border-zinc-800/60 text-zinc-500 text-[10px] px-6 py-2 rounded-full font-mono tracking-[0.2em] uppercase backdrop-blur-sm">
              <span className="text-emerald-500 animate-pulse mr-2">●</span> {text}
          </div>
      </div>
    );
  }

  if (isShell) {
    return (
      <div className="flex justify-start my-4 w-full px-4 lg:px-12">
        <div className="w-full bg-[#050505] border border-zinc-800 rounded-lg overflow-hidden shadow-2xl">
           <div className="bg-zinc-900 px-4 py-1.5 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TerminalIcon size={12} />
                <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">Anjo-OS Community Terminal</span>
              </div>
              <div className="flex gap-1.5">
                <div className="w-2 h-2 rounded-full bg-zinc-800"></div>
                <div className="w-2 h-2 rounded-full bg-zinc-800"></div>
              </div>
           </div>
           <div className="p-4">
             <p className="text-[11px] font-mono text-emerald-400/90 leading-relaxed whitespace-pre-wrap">{text.replace('[SYSTEM_IO] ', '')}</p>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-start gap-4 ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-700`}>
      {!isUser && (
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-zinc-800 to-black flex items-center justify-center text-[10px] font-bold text-emerald-500 shadow-2xl border border-zinc-700/50 flex-shrink-0">
              AX
          </div>
      )}
      
      <div className={`max-w-md lg:max-w-3xl px-6 py-5 rounded-3xl text-[14px] leading-relaxed relative ${
          isUser 
          ? 'bg-emerald-600/10 text-gray-100 rounded-tr-none border border-emerald-500/20 backdrop-blur-xl' 
          : 'bg-[#121214] text-zinc-300 rounded-tl-none border border-zinc-800 backdrop-blur-md shadow-2xl'
      }`}>
        <p className="whitespace-pre-wrap font-sans tracking-wide">{text}</p>
        {!isUser && (
          <div className="absolute -bottom-6 left-2 text-[9px] text-zinc-600 font-mono flex items-center gap-2">
            <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span>
            KERNEL_SYNC_STABLE
          </div>
        )}
      </div>

      {isUser && (
          <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-500 flex-shrink-0">
              USR
          </div>
      )}
    </div>
  );
};