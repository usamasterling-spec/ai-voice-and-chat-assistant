
export enum Screen {
  Home,
  Voice,
  Chat,
  Calendar,
  Settings,
}

export interface ChatMessage {
  id: string;
  author: 'user' | 'ai';
  text: string;
}
