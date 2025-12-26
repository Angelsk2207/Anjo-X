import React, { useState, useEffect } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { ServerIcon, CloudIcon, TerminalIcon, CpuIcon } from './components/Icons';

const App: React.FC = () => {
  const [coherence, setCoherence] = useState(99.98);
  const [throughput, setThroughput] = useState(945.2); 
  const [deployment, setDeployment] = useState<'local' | 'vps' | 'vm' | 'cloud'>('cloud');
  const [cpuUsage, setCpuUsage] = useState(8);

  useEffect(() => {
    const interval = setInterval(() => {
      setCoherence(99.92 + Math.random() * 0.07);
      const baseThroughput = deployment === 'cloud' ? 1500 : deployment === 'vps' ? 800 : 300;
      setThroughput(baseThroughput + Math.random() * 100);
      setCpuUsage(Math.floor(Math.random() * 5) + (deployment === 'local' ? 10 : 2));
    }, 2000);
    return () => clearInterval(interval);
  }, [deployment]);

  return (
    <div className="flex h-screen bg-black text-gray-200 font-sans overflow-hidden">
      {/* Sidebar / Community Command Center */}
      <aside className="w-80 bg-[#040405] border-r border-emerald-900/20 flex flex-col hidden lg:flex relative z-20">
        <div className="p-6 border-b border-zinc-800/50 bg-gradient-to-b from-emerald-900/10 to-transparent">
          <div className="flex items-center gap-3 text-white">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-teal-900 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)] border border-emerald-500/30">
              <CpuIcon size={22} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter leading-none">anjo<span className="text-emerald-400 font-mono">.x</span></h1>
              <p className="text-[9px] text-zinc-500 uppercase tracking-[0.3em] mt-1 font-bold">OPEN-ACCESS CORE</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-5 space-y-8">
          {/* Deployment Section */}
          <div>
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <ServerIcon size={12} /> Execution Layer
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'local', label: 'Local Host', icon: <CpuIcon size={12} /> },
                { id: 'vps', label: 'Private VPS', icon: <ServerIcon size={12} /> },
                { id: 'vm', label: 'Sandbox VM', icon: <TerminalIcon size={12} /> },
                { id: 'cloud', label: 'Free Cloud', icon: <CloudIcon size={12} /> }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setDeployment(item.id as any)}
                  className={`flex flex-col items-start gap-1 p-3 rounded-lg border text-[10px] transition-all duration-300 ${
                    deployment === item.id 
                    ? 'bg-emerald-600/10 border-emerald-500/50 text-emerald-300 shadow-[inset_0_0_15px_rgba(16,185,129,0.1)]' 
                    : 'bg-zinc-900/20 border-zinc-800 text-zinc-600 hover:border-zinc-700 hover:text-zinc-400'
                  }`}
                >
                  {item.icon}
                  <span className="font-bold">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Engine Metrics */}
          <div>
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-[0.2em] mb-4">Community Engine Metrics</h3>
             <div className="space-y-5 bg-zinc-900/30 p-5 rounded-2xl border border-zinc-800/50 backdrop-blur-xl">
               <div className="text-[10px]">
                 <div className="flex justify-between mb-2">
                   <span className="text-zinc-400">Quantum Reasoning</span> 
                   <span className="font-mono text-emerald-400">{coherence.toFixed(4)}%</span>
                 </div>
                 <div className="w-full bg-zinc-800/30 rounded-full h-1.5 overflow-hidden">
                   <div className="bg-gradient-to-r from-emerald-600 to-teal-400 h-full rounded-full shadow-[0_0_10px_#10b981] transition-all duration-1000" style={{ width: `${coherence}%` }}></div>
                 </div>
               </div>
               
               <div className="text-[10px]">
                 <div className="flex justify-between mb-2">
                   <span className="text-zinc-400">SMB-Q Data Stream</span> 
                   <span className="font-mono text-teal-400">{throughput.toFixed(1)} Pb/s</span>
                 </div>
                 <div className="w-full bg-zinc-800/30 rounded-full h-1.5 overflow-hidden">
                   <div className="bg-gradient-to-r from-teal-600 to-emerald-500 h-full rounded-full shadow-[0_0_10px_#14b8a6] transition-all duration-1000" style={{ width: '98%' }}></div>
                 </div>
               </div>

               <div className="pt-3 flex justify-between items-end border-t border-zinc-800/50">
                  <div className="space-y-1">
                    <p className="text-[9px] text-zinc-600 font-bold uppercase">Reasoning Power</p>
                    <p className="text-[10px] font-mono text-emerald-400">MAX_FLASH</p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-[9px] text-zinc-600 font-bold uppercase">Cost</p>
                    <p className="text-[10px] font-mono text-emerald-500">FREE_ACCESS</p>
                  </div>
               </div>
             </div>
          </div>
        </nav>

        <div className="p-6 border-t border-zinc-800/50 bg-[#020202]">
          <div className="flex items-center gap-3 group cursor-pointer bg-emerald-950/10 p-3 rounded-xl border border-emerald-900/20 hover:border-emerald-500/30 transition-all">
             <div className="w-10 h-10 rounded-full bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
               <CpuIcon size={20} />
             </div>
             <div className="text-[10px]">
               <p className="text-zinc-200 font-bold">Gemini 3 Flash Core</p>
               <p className="text-zinc-600 font-mono tracking-tighter">TIER: COMMUNITY_FREE</p>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Execution Area */}
      <main className="flex-1 flex flex-col relative bg-[#060608] overflow-hidden">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#064e3b,transparent_70%)] opacity-30 pointer-events-none"></div>
         <div className="absolute inset-0 bg-[linear-gradient(to_right,#13131a_1px,transparent_1px),linear-gradient(to_bottom,#13131a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-20"></div>
        <ChatInterface />
      </main>
    </div>
  );
};

export default App;