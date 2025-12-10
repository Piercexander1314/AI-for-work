export type Role = 'admin' | 'user';

export type AgentKind = 'research' | 'code' | 'seo';

export interface Agent {
  id: string;
  kind: AgentKind;
  display_name: string;
  prompt: string;
  is_enabled: boolean;
}

export interface Chat {
  id: string;
  user_id: string;
  agent_kind: AgentKind;
  title: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  chat_id: string;
  role: 'user' | 'agent';
  content: string;
  created_at: string;
}
