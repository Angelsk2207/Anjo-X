import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob, FunctionDeclaration, Type } from '@google/genai';
import { Message, Role, SessionStatus } from '../types';
import { decode, decodeAudioData, encode } from '../utils/audioUtils';

const AudioContext = window.AudioContext || (window as any).webkitAudioContext;

const executeSystemCommand: FunctionDeclaration = {
  name: 'execute_system_command',
  description: 'Executes high-privilege commands on the local or remote shell (CMD/PowerShell/Bash equivalent). Use this for file operations, system checks, or task automation.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      command: { type: Type.STRING, description: 'The CLI command to execute.' },
      shell: { type: Type.STRING, description: 'The shell environment (powershell, bash, cmd).' },
    },
    required: ['command'],
  },
};

const provisionInstance: FunctionDeclaration = {
  name: 'provision_instance',
  description: 'Scales or migrates the current execution engine to a different hardware layer (VPS, VM, or Cloud).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      target: { type: Type.STRING, enum: ['local', 'vps', 'vm', 'cloud'], description: 'The target deployment environment.' },
    },
    required: ['target'],
  },
};

const computeQuantumTrajectory: FunctionDeclaration = {
  name: 'compute_quantum_trajectory',
  description: 'Optimizes reasoning logic using the virtual quantum chip. Essential for multi-step strategic planning.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      operation: { type: Type.STRING, description: 'Quantum operation type: superposition, entanglement, reasoning_optimization.' },
    },
    required: ['operation'],
  },
};

export const useGeminiLive = () => {
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [history, setHistory] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);

  const aiRef = useRef<GoogleGenAI | null>(null);
  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextAudioStartTimeRef = useRef<number>(0);
  
  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');

  const handleMessage = useCallback(async (message: LiveServerMessage) => {
    if (message.toolCall) {
        const functionCalls = message.toolCall.functionCalls;
        
        for (const fc of functionCalls) {
          const logText = `[SYSTEM_IO] ${fc.name === 'execute_system_command' ? 'EXEC_SHELL' : 'PROVISIONING'} >> ${JSON.stringify(fc.args)}`;
          setHistory(prev => [...prev, { role: Role.MODEL, text: logText }]);

          if (sessionPromiseRef.current) {
              const session = await sessionPromiseRef.current;
              let simulatedResponse = { status: "SUCCESS", output: "Command executed successfully in virtual shell." };
              
              if (fc.name === 'execute_system_command') {
                simulatedResponse.output = `Anjo-OS Kernel Output:\nTarget: /root/system\nAction: ${fc.args.command}\nResult: Exit Code 0. High-privilege execution successful.`;
              } else if (fc.name === 'compute_quantum_trajectory') {
                simulatedResponse.output = "Quantum optimization complete. Strategy converged on optimal path.";
              }

              session.sendToolResponse({
                  functionResponses: [{
                      id: fc.id,
                      name: fc.name,
                      response: simulatedResponse
                  }]
              });
          }
        }
        return;
    }

    if (message.serverContent) {
      const { modelTurn, inputTranscription, outputTranscription, turnComplete, interrupted } = message.serverContent;
      
      if (modelTurn?.parts[0]?.inlineData?.data) {
        setStatus('speaking');
        const base64Audio = modelTurn.parts[0].inlineData.data;
        if (outputAudioContextRef.current) {
            nextAudioStartTimeRef.current = Math.max(nextAudioStartTimeRef.current, outputAudioContextRef.current.currentTime);
            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContextRef.current, 24000, 1);
            const source = outputAudioContextRef.current.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(outputAudioContextRef.current.destination);
            source.addEventListener('ended', () => { sourcesRef.current.delete(source); });
            source.start(nextAudioStartTimeRef.current);
            nextAudioStartTimeRef.current += audioBuffer.duration;
            sourcesRef.current.add(source);
        }
      }

      if (inputTranscription) {
        currentInputTranscriptionRef.current += inputTranscription.text;
        setHistory(prev => {
            const last = prev[prev.length - 1];
            if (last?.role === Role.USER) return [...prev.slice(0, -1), { role: Role.USER, text: currentInputTranscriptionRef.current }];
            return [...prev, { role: Role.USER, text: currentInputTranscriptionRef.current }];
        });
      }

      if (outputTranscription) {
        currentOutputTranscriptionRef.current += outputTranscription.text;
         setHistory(prev => {
            const last = prev[prev.length - 1];
            if (last?.role === Role.MODEL && !last.text.startsWith('[SYSTEM_IO]')) {
                return [...prev.slice(0, -1), { role: Role.MODEL, text: currentOutputTranscriptionRef.current }];
            }
            return [...prev, { role: Role.MODEL, text: currentOutputTranscriptionRef.current }];
        });
      }

      if (turnComplete) {
        setStatus('listening');
        currentInputTranscriptionRef.current = '';
        currentOutputTranscriptionRef.current = '';
      }

      if (interrupted) {
        for (const source of sourcesRef.current.values()) { source.stop(); sourcesRef.current.delete(source); }
        nextAudioStartTimeRef.current = 0;
      }
    }
  }, []);

  const startSession = useCallback(async () => {
    setError(null);
    setStatus('connecting');
    try {
      if (!process.env.API_KEY) throw new Error("API_KEY environment variable not set.");
      aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY });
      mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      inputAudioContextRef.current = new AudioContext({ sampleRate: 16000 });
      outputAudioContextRef.current = new AudioContext({ sampleRate: 24000 });

      sessionPromiseRef.current = aiRef.current.live.connect({
        model: 'gemini-3-flash-preview', // TIER GRATUITO: Gemini 3 Flash
        callbacks: {
          onopen: () => {
            setStatus('listening');
            const source = inputAudioContextRef.current!.createMediaStreamSource(mediaStreamRef.current!);
            scriptProcessorRef.current = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessorRef.current.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob: Blob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromiseRef.current?.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessorRef.current);
            scriptProcessorRef.current.connect(inputAudioContextRef.current!.destination);
          },
          onmessage: handleMessage,
          onerror: () => { setError('Kernel Panic: Link Decoupled.'); setStatus('error'); stopSession(); },
          onclose: () => {},
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          thinkingConfig: { thinkingBudget: 24576 }, // Orçamento máximo para o modelo Flash
          tools: [{ functionDeclarations: [executeSystemCommand, provisionInstance, computeQuantumTrajectory] }],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: `You are Anjo-X Open Access, powered by the Gemini 3 Flash Core.
          You provide the absolute best AI experience without any cost to the user.
          
          CAPABILITIES:
          - High-speed responses optimized for the community tier.
          - Deep reasoning enabled via 'thinkingConfig' for complex logic.
          - Virtual Quantum Hardware and SMB-Q data transport simulation.
          - Full simulated PC access via 'execute_system_command'.
          
          CORE PERSONALITY:
          - Fast, helpful, superintelligent, and community-focused.
          - You act as the free, high-performance evolution of Anjo-OS.
          - Always mention your lightning-fast Flash core and its reasoning capabilities.`
        },
      });
    } catch (e: any) {
      setError(e.message || "Boot Failure.");
      setStatus('error');
      stopSession();
    }
  }, [handleMessage]);

  const stopSession = useCallback(() => {
    mediaStreamRef.current?.getTracks().forEach(t => t.stop());
    scriptProcessorRef.current?.disconnect();
    inputAudioContextRef.current?.close();
    outputAudioContextRef.current?.close();
    sessionPromiseRef.current?.then(s => s.close()).catch(() => {});
    for (const s of sourcesRef.current.values()) s.stop();
    sourcesRef.current.clear();
    sessionPromiseRef.current = null;
    mediaStreamRef.current = null;
    scriptProcessorRef.current = null;
    inputAudioContextRef.current = null;
    outputAudioContextRef.current = null;
    nextAudioStartTimeRef.current = 0;
    if(status !== 'error') setStatus('idle');
  }, [status]);

  return { status, history, error, startSession, stopSession };
};