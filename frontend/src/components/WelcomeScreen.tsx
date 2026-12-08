import React from 'react';
import { Bot, Zap, Cpu, Shield, Sparkles, Lightbulb, Code2, Globe } from 'lucide-react';

interface WelcomeProps {
  onSelectPrompt: (prompt: string) => void;
}

const prompts = [
  {
    icon: Lightbulb,
    label: 'Explain a concept',
    prompt: 'Explain quantum computing in simple terms with a real-world analogy',
  },
  {
    icon: Code2,
    label: 'Write code',
    prompt: 'Write a React hook for debouncing user input, in TypeScript',
  },
  {
    icon: Globe,
    label: 'Brainstorm ideas',
    prompt: 'Give me 10 creative product ideas for a one-person SaaS startup',
  },
  {
    icon: Zap,
    label: 'Analyze & summarize',
    prompt: 'Summarize the key differences between REST and GraphQL APIs',
  },
];

export const WelcomeScreen: React.FC<WelcomeProps> = ({ onSelectPrompt }) => {
  return (
    <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-10 overflow-y-auto">
      <div className="max-w-2xl w-full space-y-8 text-center">
        {/* Hero */}
        <div className="space-y-4 animate-fade-in">
          <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-500 via-cyan-500 to-emerald-500 animate-pulse-glow animate-rotate-slow flex items-center justify-center shadow-2xl">
            <Bot className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold gradient-text glow-text">
              OmniChat AI
            </h1>
            <p className="text-lg text-dark-500 dark:text-dark-400 mt-3">
              One gateway. Every model. What can I help you build?
            </p>
          </div>
        </div>

        {/* Feature chips */}
        <div className="flex flex-wrap justify-center gap-3 animate-slide-up">
          {[
            { icon: Zap, label: 'Auto-Routing' },
            { icon: Cpu, label: '100+ Models' },
            { icon: Shield, label: 'Private & Secure' },
            { icon: Sparkles, label: 'Free Tier' },
          ].map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-white/60 dark:bg-deep-900/60 backdrop-blur border border-dark-200/50 dark:border-dark-700/40 text-dark-600 dark:text-dark-300 animate-float"
            >
              <Icon className="w-3.5 h-3.5 text-gold-400" />
              {label}
            </span>
          ))}
        </div>

        {/* Prompt cards */}
        <div className="grid sm:grid-cols-2 gap-3">
          {prompts.map(({ icon: Icon, label, prompt }, i) => (
            <button
              key={label}
              onClick={() => onSelectPrompt(prompt)}
              className="group card tilt-3d p-4 text-left hover:border-primary-300 dark:hover:border-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-gold-400/15 to-cyan-500/15 text-gold-400 dark:text-gold-300 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-dark-900 dark:text-dark-100">{label}</p>
                  <p className="text-xs text-dark-500 dark:text-dark-400 mt-0.5 line-clamp-2">{prompt}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        <p className="text-xs text-dark-400 dark:text-dark-500">
          Powered by FreeLLMAPI / OmniRoute
        </p>
      </div>
    </div>
  );
};
