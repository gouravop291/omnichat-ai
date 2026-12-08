import React, { useEffect, useState } from 'react';
import { ChevronDown, Cpu, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import { useChatStore } from '@/stores/chatStore';
import { api } from '@/services/api';
import type { Model } from '@/types';

const AUTO_ROUTING_MODELS: Model[] = [
  { id: 'auto', object: 'model', created: Date.now(), owned_by: 'omniroute' },
  { id: 'auto:smart', object: 'model', created: Date.now(), owned_by: 'omniroute' },
  { id: 'auto:fast', object: 'model', created: Date.now(), owned_by: 'omniroute' },
  { id: 'auto:cheap', object: 'model', created: Date.now(), owned_by: 'omniroute' },
  { id: 'auto:reliable', object: 'model', created: Date.now(), owned_by: 'omniroute' },
];

export const ModelSelector: React.FC = () => {
  const { selectedModel, setSelectedModel, models, setModels } = useChatStore();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    async function loadModels() {
      try {
        const response = await api.getModels(true);
        if (response.data && response.data.length > 0) {
          setModels(response.data);
        }
      } catch (err) {
        console.error('Failed to load models:', err);
      }
    }
    loadModels();
  }, [setModels]);

  const allModels = models.length > 0 ? models : AUTO_ROUTING_MODELS;

  const getModelBadge = (id: string) => {
    if (id.startsWith('auto')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300">
          <Sparkles className="w-3 h-3" /> Auto
        </span>
      );
    }
    if (id.includes('claude') || id.includes('gpt-4')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
          <Zap className="w-3 h-3" /> Pro
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-dark-700 text-dark-600 dark:text-dark-300">
        <ShieldCheck className="w-3 h-3" /> Ready
      </span>
    );
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 text-sm font-medium hover:bg-dark-50 dark:hover:bg-dark-750 transition-colors shadow-sm"
      >
        <Cpu className="w-4 h-4 text-primary-500" />
        <span className="max-w-[140px] truncate">{selectedModel}</span>
        {getModelBadge(selectedModel)}
        <ChevronDown className="w-4 h-4 text-dark-400" />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-20"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-72 max-h-80 overflow-y-auto rounded-xl border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 shadow-xl z-30 p-2 space-y-1">
            <div className="px-2 py-1.5 text-xs font-semibold text-dark-400 uppercase tracking-wider">
              Auto-Routing
            </div>
            {AUTO_ROUTING_MODELS.map((model) => (
              <button
                key={model.id}
                onClick={() => {
                  setSelectedModel(model.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-sm transition-colors ${
                  selectedModel === model.id
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium'
                    : 'hover:bg-dark-100 dark:hover:bg-dark-700 text-dark-700 dark:text-dark-200'
                }`}
              >
                <span className="font-mono">{model.id}</span>
                {getModelBadge(model.id)}
              </button>
            ))}

            {allModels.filter((m) => !m.id.startsWith('auto')).length > 0 && (
              <>
                <div className="px-2 py-1.5 text-xs font-semibold text-dark-400 uppercase tracking-wider pt-2 border-t border-dark-100 dark:border-dark-700">
                  Direct Models ({allModels.filter((m) => !m.id.startsWith('auto')).length})
                </div>
                {allModels
                  .filter((m) => !m.id.startsWith('auto'))
                  .map((model) => (
                    <button
                      key={model.id}
                      onClick={() => {
                        setSelectedModel(model.id);
                        setIsOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-left text-sm transition-colors ${
                        selectedModel === model.id
                          ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium'
                          : 'hover:bg-dark-100 dark:hover:bg-dark-700 text-dark-700 dark:text-dark-200'
                      }`}
                    >
                      <span className="truncate max-w-[180px] font-mono text-xs">{model.id}</span>
                      {getModelBadge(model.id)}
                    </button>
                  ))}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};
