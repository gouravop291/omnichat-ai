import { useCallback, useRef, useState } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { api, ApiError } from '@/services/api';
import type { ChatMessage } from '@/types';

export function useChat() {
  const {
    conversations,
    currentConversationId,
    selectedModel,
    isStreaming,
    setIsStreaming,
    addConversation,
    updateConversation,
    setCurrentConversation,
    getCurrentConversation,
  } = useChatStore();

  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const currentConversation = getCurrentConversation();
  const messages = currentConversation?.messages || [];

  const sendMessage = useCallback(
    async (content: string, model?: string) => {
      if (isStreaming) return;

      const targetModel = model || selectedModel;

      const userMessage: ChatMessage = { role: 'user', content };
      const messagesToSend = [...messages, userMessage];

      let conversationId = currentConversationId;

      // Create new conversation if needed
      if (!conversationId) {
        const title = content.slice(0, 50) + (content.length > 50 ? '...' : '');
        const newConversation = {
          id: crypto.randomUUID(),
          title,
          messages: messagesToSend,
          model: targetModel,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        addConversation(newConversation);
        conversationId = newConversation.id;
        setCurrentConversation(conversationId);
      } else {
        // Update existing conversation with user message
        updateConversation(conversationId, {
          messages: messagesToSend,
          updatedAt: new Date().toISOString(),
        });
      }

      setIsStreaming(true);
      setError(null);

      abortControllerRef.current = new AbortController();
      let assistantContent = '';
      let usage: { prompt_tokens: number; completion_tokens: number; total_tokens: number } | null = null;

      try {
        await api.sendMessage(
          {
            model: targetModel,
            messages: messagesToSend,
            stream: true,
            stream_options: { include_usage: true },
          },
          (chunk) => {
            if (chunk.choices?.[0]?.delta?.content) {
              assistantContent += chunk.choices[0].delta.content;
              updateConversation(conversationId!, {
                messages: [
                  ...messagesToSend,
                  { role: 'assistant', content: assistantContent },
                ],
                updatedAt: new Date().toISOString(),
              });
            }

            // Capture usage from final chunk
            if (chunk.usage && !chunk.choices?.length) {
              usage = chunk.usage;
            }
          },
          abortControllerRef.current.signal
        );

        // Update with final usage info
        if (usage) {
          updateConversation(conversationId!, {
            messages: [
              ...messagesToSend,
              { role: 'assistant', content: assistantContent },
            ],
            updatedAt: new Date().toISOString(),
          });
        }
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else if (err instanceof Error) {
          if (err.name === 'AbortError') {
            // User stopped generation - keep partial response
            if (assistantContent) {
              updateConversation(conversationId!, {
                messages: [
                  ...messagesToSend,
                  { role: 'assistant', content: assistantContent },
                ],
                updatedAt: new Date().toISOString(),
              });
            }
          } else {
            setError(err.message);
          }
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [isStreaming, selectedModel, messages, currentConversationId, getCurrentConversation, addConversation, updateConversation, setCurrentConversation, setIsStreaming, setError]
  );

  const stopGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const regenerateResponse = useCallback(async () => {
    if (!currentConversationId || isStreaming) return;

    const conversation = getCurrentConversation();
    if (!conversation || conversation.messages.length < 2) return;

    // Find last user message
    const lastUserMessage = [...conversation.messages].reverse().find(m => m.role === 'user');
    if (!lastUserMessage) return;

    // Remove the assistant response
    const messagesBeforeLastAssistant = conversation.messages.slice(0, -1);
    updateConversation(currentConversationId, {
      messages: messagesBeforeLastAssistant,
    });

    await sendMessage(lastUserMessage.content, conversation.model);
  }, [currentConversationId, isStreaming, getCurrentConversation, updateConversation, sendMessage]);

  const newConversation = useCallback(() => {
    setCurrentConversation(null);
  }, [setCurrentConversation]);

  const deleteConversation = useCallback((id: string) => {
    useChatStore.getState().deleteConversation(id);
  }, []);

  return {
    messages,
    currentConversation,
    conversations,
    currentConversationId,
    isStreaming,
    error,
    sendMessage,
    stopGeneration,
    regenerateResponse,
    newConversation,
    deleteConversation,
    setError,
  };
}