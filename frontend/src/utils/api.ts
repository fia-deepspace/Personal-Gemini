// Centralized Mock API Service Layer for fia-deepspace
// All methods return stub data — no backend required.

// ─── Mock Data ──────────────────────────────────────────────────────────────

const MOCK_MODELS = [
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    family: 'reasoning',
    alias: null,
    description: 'Advanced reasoning and analysis',
    is_default: true,
    modalities: { input: ['text', 'image'], output: ['text'] },
    capabilities: { reasoning: true, code: true, vision: true },
    context_window: 1000000,
  },
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    family: 'realtime',
    alias: null,
    description: 'Fast, efficient responses',
    is_default: false,
    modalities: { input: ['text', 'image'], output: ['text'] },
    capabilities: { reasoning: true, code: true, vision: true },
    context_window: 1000000,
  },
  {
    id: 'imagen-4',
    name: 'Imagen 4',
    family: 'image-generation',
    alias: null,
    description: 'State-of-the-art image generation',
    is_default: false,
    modalities: { input: ['text'], output: ['image'] },
    capabilities: { image_generation: true },
    context_window: 4096,
  },
];

const MOCK_USER = {
  id: 'mock-deepspace-001',
  email: 'deepspace@example.com',
  name: 'Deepspace',
  avatar_url: '',
};

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Simulate a small async delay for realistic UX */
const delay = (ms = 50) => new Promise(r => setTimeout(r, ms));

/** Generate a unique ID */
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// ─── Mock API ───────────────────────────────────────────────────────────────

export const chatApi = {
  // ── SESSIONS (Standard Chats) ─────────────────────────────────────────────
  sessions: {
    list: async (): Promise<any[]> => {
      await delay();
      return [];
    },
    getHistory: async (_sessionId: string): Promise<any[]> => {
      await delay();
      return [];
    },
    delete: async (_sessionId: string): Promise<void> => {
      await delay();
    },
    updateState: async (_sessionId: string, _state: any): Promise<void> => {
      await delay();
    },
    generateImage: async (payload: { prompt: string; model: string; session_id: string }): Promise<any> => {
      await delay(500);
      return {
        image_data_url: '',
        mime_type: 'image/png',
        enhanced_prompt: payload.prompt,
      };
    },
    truncate: async (_sessionId: string, _keepCount: number): Promise<void> => {
      await delay();
    },
  },

  // ── AGENTS ───────────────────────────────────────────────────────────────
  agents: {
    list: async (): Promise<any[]> => {
      await delay();
      return [];
    },
    create: async (payload: { name: string; description: string; model: string; role: string }): Promise<any> => {
      await delay();
      return {
        id: uid(),
        ...payload,
        instructions: [],
        attached_files: [],
        created_at: new Date().toISOString(),
      };
    },
    delete: async (_agentId: string): Promise<void> => {
      await delay();
    },

    // Agent Directives
    addInstruction: async (_agentId: string, text: string): Promise<{ instructions: string[] }> => {
      await delay();
      return { instructions: [text] };
    },
    deleteInstruction: async (_agentId: string, _index: number): Promise<{ instructions: string[] }> => {
      await delay();
      return { instructions: [] };
    },

    // Reference/Context Files
    addFiles: async (_agentId: string, _files: File[]): Promise<{ attached_files: any[] }> => {
      await delay();
      return { attached_files: [] };
    },
    deleteFile: async (_agentId: string, _fileId: string): Promise<{ attached_files: any[] }> => {
      await delay();
      return { attached_files: [] };
    },

    // Agent threads
    listThreads: async (_agentId: string): Promise<any[]> => {
      await delay();
      return [];
    },
    createThread: async (_agentId: string, title: string): Promise<any> => {
      await delay();
      return { id: uid(), title, messages: [], created_at: new Date().toISOString() };
    },
    renameThread: async (_agentId: string, _threadId: string, _title: string): Promise<void> => {
      await delay();
    },
    deleteThread: async (_agentId: string, _threadId: string): Promise<void> => {
      await delay();
    },
    truncateThread: async (_agentId: string, _threadId: string, _keepCount: number): Promise<void> => {
      await delay();
    },
  },

  // ── MODELS ───────────────────────────────────────────────────────────────
  models: {
    list: async (): Promise<any[]> => {
      await delay();
      return MOCK_MODELS;
    },
  },

  // ── COMMANDS ─────────────────────────────────────────────────────────────
  commands: {
    list: async (_agentId?: string): Promise<any[]> => {
      await delay();
      return [];
    },
  },

  // ── PROMPTS ──────────────────────────────────────────────────────────────
  prompts: {
    list: async (_params?: { category?: string; active_only?: boolean }): Promise<any[]> => {
      await delay();
      return [];
    },
    getByKey: async (_key: string): Promise<any> => {
      await delay();
      return null;
    },
    get: async (_id: string): Promise<any> => {
      await delay();
      return null;
    },
    create: async (payload: { key: string; version: string; title: string; content: string; category: string }): Promise<any> => {
      await delay();
      return { id: uid(), ...payload };
    },
    update: async (_id: string, payload: { title?: string; content?: string }): Promise<any> => {
      await delay();
      return { id: _id, ...payload };
    },
    getVersions: async (_key: string): Promise<any[]> => {
      await delay();
      return [];
    },
    activateVersion: async (_key: string, _version: string): Promise<void> => {
      await delay();
    },
    delete: async (_id: string): Promise<void> => {
      await delay();
    },
  },

  // ── AUTH ─────────────────────────────────────────────────────────────────
  auth: {
    me: async (): Promise<any> => {
      await delay();
      return MOCK_USER;
    },
    logout: async (): Promise<void> => {
      await delay();
    },
  },

  // ── KNOWLEDGE BASE ───────────────────────────────────────────────────────
  kb: {
    listFiles: async (_scopeType: 'CHAT' | 'AGENT' | 'COMMON', _scopeId: string): Promise<{ files: any[]; folders: any[] }> => {
      await delay();
      return { files: [], folders: [] };
    },
    getFileCounts: async (): Promise<{ counts: Record<string, number> }> => {
      await delay();
      return { counts: {} };
    },
    uploadFile: async (_scopeType: 'CHAT' | 'AGENT' | 'COMMON', _scopeId: string, _file: File, _logicalPath: string): Promise<any> => {
      await delay();
      return { id: uid(), status: 'uploaded' };
    },
    deleteFile: async (_fileId: string): Promise<void> => {
      await delay();
    },
    createFolder: async (_scopeType: 'CHAT' | 'AGENT' | 'COMMON', _scopeId: string, name: string, _parentPath: string): Promise<{ folder: any }> => {
      await delay();
      return { folder: { id: uid(), name } };
    },
    renameFolder: async (_folderId: string, name: string): Promise<{ folder: any }> => {
      await delay();
      return { folder: { id: _folderId, name } };
    },
    deleteFolder: async (_folderId: string): Promise<void> => {
      await delay();
    },
    searchSimilarity: async (_scopeType: 'CHAT' | 'AGENT' | 'COMMON', _scopeId: string, _query: string): Promise<{ results: any[] }> => {
      await delay();
      return { results: [] };
    },
  },
};
