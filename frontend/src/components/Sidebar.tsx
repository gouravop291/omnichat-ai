import React, { useState } from 'react';
import { Plus, X, Pencil, Trash2, MessageSquare } from 'lucide-react';
import { useChatStore } from '@/stores/chatStore';
import type { Conversation } from '@/types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const {
    conversations,
    currentConversationId,
    setCurrentConversation,
    deleteConversation,
    updateConversation,
    newConversation,
  } = useChatStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const handleEditStart = (conversation: Conversation) => {
    setEditingId(conversation.id);
    setEditTitle(conversation.title);
  };

  const handleEditSave = (id: string) => {
    if (editTitle.trim()) {
      updateConversation(id, { title: editTitle.trim() });
    }
    setEditingId(null);
  };

  const handleEditCancel = () => {
    setEditingId(null);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this conversation?')) {
      deleteConversation(id);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white dark:bg-dark-950 border-r border-dark-200 dark:border-dark-800 flex flex-col transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        aria-label="Conversations"
      >
        {/* Header */}
        <div className="p-4 border-b border-dark-200 dark:border-dark-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <h2 className="font-semibold text-dark-900 dark:text-dark-50">
              Chats
            </h2>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-lg text-dark-500 hover:text-dark-900 dark:hover:text-dark-100 hover:bg-dark-100 dark:hover:bg-dark-800"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <button
          onClick={newConversation}
          className="m-4 btn-primary w-full justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
          {conversations.length === 0 ? (
            <p className="text-center text-dark-400 dark:text-dark-500 py-8 text-sm">
              No conversations yet
            </p>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className="relative group"
              >
                <button
                  onClick={() => {
                    setCurrentConversation(conv.id);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-2 p-2.5 rounded-lg text-left transition-all duration-150 ${
                    currentConversationId === conv.id
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                      : 'text-dark-600 dark:text-dark-400 hover:bg-dark-100 dark:hover:bg-dark-800 hover:text-dark-900 dark:hover:text-dark-100'
                  }`}
                >
                  <div className="flex-1 min-w-0 flex items-center gap-2">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        currentConversationId === conv.id
                          ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                          : 'bg-dark-100 dark:bg-dark-800 text-dark-500 dark:text-dark-400'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      {editingId === conv.id ? (
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleEditSave(conv.id);
                            if (e.key === 'Escape') handleEditCancel();
                          }}
                          onBlur={() => handleEditSave(conv.id)}
                          className="w-full px-2 py-1 text-sm bg-transparent border border-primary-300 dark:border-primary-700 rounded focus:outline-none focus:ring-1 focus:ring-primary-500"
                          autoFocus
                        />
                      ) : (
                        <p className="truncate font-medium text-sm">
                          {conv.title}
                        </p>
                      )}
                      <p className="truncate text-xs text-dark-400 dark:text-dark-500">
                        {formatDate(conv.updatedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditStart(conv);
                      }}
                      className="p-1.5 rounded hover:bg-dark-200 dark:hover:bg-dark-700 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300 transition-colors"
                      aria-label="Rename"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(conv.id, e)}
                      className="p-1.5 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-400 hover:text-red-600 transition-colors"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-dark-200 dark:border-dark-800">
          <p className="text-xs text-center text-dark-400 dark:text-dark-500">
            Powered by FreeLLMAPI / OmniRoute
          </p>
        </div>
      </aside>
    </>
  );
};
