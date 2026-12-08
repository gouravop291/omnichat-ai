import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Conversation, Model, UsageResponse, FreeTierResponse, Theme } from '@/types';

interface ChatState {
  // Conversations
  conversations: Conversation[];
  currentConversationId: string | null;
  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  deleteConversation: (id: string) => void;
  setCurrentConversation: (id: string | null) => void;
  getCurrentConversation: () => Conversation | undefined;
  newConversation: () => void;

  // Messages
  isStreaming: boolean;
  setIsStreaming: (streaming: boolean) => void;

  // Models
  models: Model[];
  selectedModel: string;
  setModels: (models: Model[]) => void;
  setSelectedModel: (model: string) => void;

  // Usage
  usage: UsageResponse | null;
  freeTier: FreeTierResponse | null;
  setUsage: (usage: UsageResponse) => void;
  setFreeTier: (freeTier: FreeTierResponse) => void;

  // UI
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  // Theme
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      // Conversations
      conversations: [],
      currentConversationId: null,
      setConversations: (conversations) => set({ conversations }),
      addConversation: (conversation) =>
        set((state) => ({ conversations: [conversation, ...state.conversations] })),
      updateConversation: (id, updates) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),
      deleteConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
          currentConversationId: state.currentConversationId === id ? null : state.currentConversationId,
        })),
      setCurrentConversation: (id) => set({ currentConversationId: id }),
      getCurrentConversation: () =>
        get().conversations.find((c) => c.id === get().currentConversationId),
      newConversation: () => set({ currentConversationId: null }),

      // Messages
      isStreaming: false,
      setIsStreaming: (streaming) => set({ isStreaming: streaming }),

      // Models
      models: [],
      selectedModel: 'auto',
      setModels: (models) => set({ models }),
      setSelectedModel: (model) => set({ selectedModel: model }),

      // Usage
      usage: null,
      freeTier: null,
      setUsage: (usage) => set({ usage }),
      setFreeTier: (freeTier) => set({ freeTier }),

      // UI
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      // Theme
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'omnichat-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        currentConversationId: state.currentConversationId,
        selectedModel: state.selectedModel,
        theme: state.theme,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);