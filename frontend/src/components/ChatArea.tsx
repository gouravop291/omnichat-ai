import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Send, Mic, Paperclip, StopCircle, RotateCw, MoreVertical } from 'lucide-react';
import { Message } from './Message';
import { ModelSelector } from './ModelSelector';
import { useChat } from '@/hooks/useChat';

export const ChatArea: React.FC = () => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [input, setInput] = useState('');
  const [inputHeight, setInputHeight] = useState(44);

  const {
    messages,
    currentConversation,
    isStreaming,
    error,
    sendMessage,
    stopGeneration,
    regenerateResponse,
    newConversation,
  } = useChat();

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const height = Math.min(textarea.scrollHeight, 200);
      setInputHeight(height);
      textarea.style.height = `${height}px`;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    setTimeout(adjustTextareaHeight, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = async () => {
    const content = input.trim();
    if (!content || isStreaming) return;
    setInput('');
    setInputHeight(44);
    textareaRef.current?.style.setProperty('height', '44px');
    await sendMessage(content);
  };

  const canRegenerate = currentConversation && currentConversation.messages.length >= 2;

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" role="log" aria-live="polite">
        {messages.length === 0 && !currentConversation && (
          <div className="h-full flex items-center justify-center">
            <div className="text-center text-dark-500" onClick={newConversation}>
              <p className="text-sm">Click "New Chat" to start</p>
            </div>
          </div>
        )}
        {messages.map((message, index) => (
          <Message
            key={`${message.role}-${index}`}
            message={message}
            isStreaming={isStreaming && index === messages.length - 1 && message.role === 'assistant'}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mx-4 mb-3 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex items-center justify-between animate-slide-down">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <button
            onClick={() => {
              const { setError } = require('@/stores/chatStore').useChatStore.getState();
              setError(null);
            }}
            className="text-red-500 hover:text-red-700"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-dark-200 dark:border-dark-700 p-4 bg-white/50 dark:bg-dark-950/50 backdrop-blur-sm">
        <div className="flex items-end gap-3">
          {/* Model Selector */}
          <ModelSelector />

          {/* Textarea */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Message OmniChat AI..."
              className="w-full px-4 py-3 pr-12 rounded-xl border border-dark-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-dark-900 dark:text-dark-100 placeholder-dark-400 dark:placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none transition-all"
              rows={1}
              style={{ height: inputHeight }}
              disabled={isStreaming}
            />
            <div className="absolute bottom-2 right-2 flex items-center gap-1">
              <button
                className="p-2 rounded-lg text-dark-400 hover:text-dark-600 dark:hover:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                disabled
                title="Attach file"
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <button
                className="p-2 rounded-lg text-dark-400 hover:text-dark-600 dark:hover:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                disabled
                title="Voice input"
              >
                <Mic className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Send/Stop Button */}
          {isStreaming ? (
            <button
              onClick={stopGeneration}
              className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
              title="Stop generation"
            >
              <StopCircle className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className="p-3 rounded-xl bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Send message"
            >
              <Send className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Regenerate Hint */}
        {canRegenerate && !isStreaming && (
          <div className="mt-2 flex items-center justify-end">
            <button
              onClick={regenerateResponse}
              className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Regenerate response
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
