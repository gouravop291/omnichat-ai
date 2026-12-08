import React from 'react';
import { Bot, Zap, Cpu, Shield, ArrowRight, Sparkles } from 'lucide-react';

const examplePrompts = [
  {
    title: 'Explain a Concept',
    prompt: 'Explain quantum computing like I\'m 5 years old',
    icon: Bot,
  },
  {
    title: 'Code Assistant',
    prompt: 'Write a React hook for debouncing input with TypeScript',
    icon: Cpu,
  },
  {
    title: 'Creative Writing',
    prompt: 'Write a short story about an AI that discovers emotions',
    icon: Sparkles,
  },
  {
    title: 'Analysis & Summarization',
    prompt: 'Summarize the key differences between REST and GraphQL APIs',
    icon: Zap,
  },
];

export const WelcomeScreen: React.FC<{ onNewChat: () => void }> = ({ onNewChat }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
      <div className="max-w-2xl w-full space-y-8 text-center">
        {/* Logo & Title */}
        <div className="space-y-3 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-600 shadow-lg">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
              OmniChat AI
            </h1>
            <p className="text-lg text-dark-500 dark:text-dark-400 mt-2">
              Your unified gateway to every AI model
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 gap-4 text-left animate-slide-up" style={{ animationDelay: '100ms' }}>
          {[
            { icon: Zap, label: 'Auto-Routing', desc: 'Smart model selection' },
            { icon: Shield, label: 'Privacy First', desc: 'Keys stay server-side' },
            { icon: Cpu, label: '100+ Models', desc: 'Claude, GPT, Llama & more' },
            { icon: Sparkles, label: 'Free Tier', desc: 'Generous daily limits' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="p-4 rounded-xl border border-dark-200 dark:border-dark-700 bg-white/50 dark:bg-dark-900/50">
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5 text-primary-500" />
                <span className="font-semibold text-dark-900 dark:text-dark-100">{label}</span>
              </div>
              <p className="text-xs text-dark-500 dark:text-dark-400 mt-1">{desc}</p>
            </div>
          ))}
        </div>

        {/* Example Prompts */}
        <div className="space-y-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
          <p className="text-sm font-medium text-dark-500 dark:text-dark-400">
            Try asking:
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {examplePrompts.map(({ title, prompt, icon: Icon }) => (
              <button
                key={title}
                onClick={() => {
                  // We'll need to handle this - for now just show the prompt
                  console.log('Start with:', prompt);
                }}
                className="group p-4 rounded-xl border border-dark-200 dark:border-dark-700 bg-white/50 dark:bg-dark-900/50 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all text-left"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-dark-900 dark:text-dark-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      {title}
                    </p>
                    <p className="text-sm text-dark-500 dark:text-dark-400 mt-0.5 truncate">
                      "{prompt}"
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-dark-300 dark:text-dark-600 group-hover:text-primary-500 transition-colors flex-shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Start Chat Button */}
        <button
          onClick={onNewChat}
          className="btn-primary w-full sm:w-auto px-8 py-3 text-base animate-slide-up"
          style={{ animationDelay: '300ms' }}
        >
          <Sparkles className="w-4 h-4" />
          Start New Chat
        </button>

        <p className="text-xs text-dark-400 dark:text-dark-500 animate-fade-in" style={{ animationDelay: '400ms' }}>
          Powered by <a href="https://freellmapi.ai" target="_blank" rel="noopener noreferrer" className="text-primary-600 dark:text-primary-400 hover:underline font-medium">
          FreeLLMAPI
        </a> / OmniRoute
        </p>
      </div>
    </div>
  );
};
