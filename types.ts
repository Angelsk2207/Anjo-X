
export enum Role {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system',
}

export interface Message {
  role: Role;
  text: string;
}

export type SessionStatus = 'idle' | 'connecting' | 'listening' | 'processing' | 'speaking' | 'error';
