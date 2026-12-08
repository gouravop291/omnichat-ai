import React, { useState } from 'react';
import { Menu, Bot, BarChart2 } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ChatArea } from './ChatArea';
import { ThemeToggle } from './ThemeToggle';
import { UsagePanel } from './UsagePanel';
import { Particles } from './Particles';
import { useChatStore } from '@/stores/chatStore';

export const Layout: React.FC = () => {
  const [usagePanelOpen, setUsagePanelOpen] = useState(false);
  const toggleSidebar = useChatStore((s) => s.toggleSidebar);
  const sidebarOpen = useChatStore((s) => s.sidebarOpen);

  return (
    <div className="min-h-screen bg-white dark:bg-deep-950 flex relative">
      <Particles />
      <Sidebar isOpen={sidebarOpen} onClose={toggleSidebar} />

      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 border-b border-dark-200/50 dark:border-dark-800/50 bg-white/70 dark:bg-deep-950/70 backdrop-blur-xl flex items-center justify-between px-4 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSidebar}
              className="lg:hidden p-2 rounded-lg text-dark-500 hover:text-dark-900 dark:hover:text-dark-100 hover:bg-dark-100 dark:hover:bg-dark-800"
              aria-label="Toggle sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary-500 via-cyan-500 to-emerald-500 shadow-md shadow-cyan-500/20">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold gradient-text hidden sm:block text-lg">OmniChat</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setUsagePanelOpen(true)}
              className="p-2 rounded-lg text-dark-500 hover:text-dark-900 dark:hover:text-dark-100 hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
              title="Usage Dashboard"
            >
              <BarChart2 className="w-5 h-5" />
            </button>
            <ThemeToggle />
          </div>
        </header>

        {/* Chat Area */}
        <ChatArea />

        {/* Usage Panel Modal */}
        <UsagePanel isOpen={usagePanelOpen} onClose={() => setUsagePanelOpen(false)} />
      </main>
    </div>
  );
};
