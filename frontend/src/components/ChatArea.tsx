import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Send, Plus, StopCircle, RotateCw, X } from 'lucide-react';
import { Message } from './Message';
import { ModelSelector } from './ModelSelector';
import { WelcomeScreen } from './WelcomeScreen';
import { useChat } from '@/hooks/useChat';

export const ChatArea: React.FC = () => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [input, setInput] = useState('');
  const [inputHeight, setInputHeight] = useState(56);

  const {
    messages,
    currentConversation,
    isStreaming,
    error,
    sendMessage,
    stopGeneration,
    regenerateResponse,
    newConversation,
    setError,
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
    setInputHeight(56);
    if (textareaRef.current) textareaRef.current.style.height = '56px';
    await sendMessage(content);
  };

  const selectPrompt = (prompt: string) => {
    setInput(prompt);
    setTimeout(() => {
      textareaRef.current?.focus();
      adjustTextareaHeight();
    }, 0);
  };

  const hasMessages = messages.length > 0;
  const canRegenerate = currentConversation && currentConversation.messages.length >= 2;

  return (
    <div className="relative z-10 flex-1 flex flex-col min-h-0">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto">
        {!hasMessages ? (
          <WelcomeScreen onSelectPrompt={selectPrompt} />
        ) : (
          <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
            {messages.map((message, index) => (
              <Message
                key={`${message.role}-${index}`}
                message={message}
                isStreaming={
                  isStreaming && index === messages.length - 1 && message.role === 'assistant'
                }
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div className="max-w-3xl mx-auto w-[calc(100%-2rem)] mb-2 px-4">
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 flex items-center justify-between animate-slide-down">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Input dock (ChatGPT style) */}
      <div className="sticky bottom-0 border-t border-dark-200/50 dark:border-dark-700/40 bg-white/80 dark:bg-deep-950/80 backdrop-blur-xl p-3 sm:p-4">
        <div className="max-w-3xl mx-auto">
          <div className="gradient-border rounded-2xl bg-white/60 dark:bg-deep-900/50 p-3 sm:p-4">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Message OmniChat AI..."
              className="w-full px-2 py-1 bg-transparent text-dark-900 dark:text-dark-100 placeholder-dark-400 dark:placeholder-dark-500 focus:outline-none resize-none text-[15px] leading-relaxed"
              rows={1}
              style={{ height: inputHeight }}
              disabled={isStreaming}
            />
            <div className="flex items-center justify-between mt-2">
              <ModelSelector />
              <div className="flex items-center gap-2">
                {hasMessages && !isStreaming && (
                  <button
                    onClick={newConversation}
                    title="New chat"
                    className="p-2 rounded-lg text-dark-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                )}
                {isStreaming ? (
                  <button
                    onClick={stopGeneration}
                    className="p-2.5 rounded-xl bg-red-500/15 text-red-500 hover:bg-red-500/25 transition-colors"
                    title="Stop"
                  >
                    <StopCircle className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="p-2.5 rounded-xl bg-gradient-to-br from-primary-600 to-cyan-500 text-white disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-primary-500/30 transition-all"
                    title="Send"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {canRegenerate && !isStreaming && (
            <div className="mt-2 flex items-center justify-end">
              <button
                onClick={regenerateResponse}
                className="text-xs text-primary-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
              >
                <RotateCw className="w-3.5 h-3.5" /> Regenerate
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
