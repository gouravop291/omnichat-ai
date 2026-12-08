import React, { useState } from 'react';
import { Copy, Check, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import type { ChatMessage } from '@/types';

interface MessageProps {
  message: ChatMessage;
  isStreaming?: boolean;
}

export const Message: React.FC<MessageProps> = ({ message, isStreaming }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div
      className={`group flex gap-3 ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}
    >
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 via-cyan-500 to-emerald-500 flex items-center justify-center mt-1 shadow-md shadow-cyan-500/20">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}

      <div className={`message-bubble ${isUser ? 'message-user' : 'message-assistant'} relative max-w-[85%]`}>
        {!isUser && (
          <button
            onClick={handleCopy}
            className="absolute -top-3 -right-3 p-1.5 rounded-lg bg-white dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-400 hover:text-primary-500 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
            title="Copy"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>
        )}

        {isUser ? (
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{message.content}</p>
        ) : (
          <div className="prose prose-sm max-w-none">
            <ReactMarkdown rehypePlugins={[rehypeHighlight]} remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {isStreaming && !isUser && (
          <div className="flex items-center gap-1.5 mt-3">
            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-typing-dot" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 bg-gold-400 rounded-full animate-typing-dot" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-typing-dot" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-gold-400 to-primary-500 flex items-center justify-center mt-1 shadow-md">
          <span className="text-xs font-bold text-white">You</span>
        </div>
      )}
    </div>
  );
};
