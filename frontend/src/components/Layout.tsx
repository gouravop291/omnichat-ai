import React, { useState } from 'react';
import { Menu, Bot, BarChart2 } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ChatArea } from './ChatArea';
import { ThemeToggle } from './ThemeToggle';
import { UsagePanel } from './UsagePanel';
import { useChatStore } from '@/stores/chatStore';

export const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [usagePanelOpen, setUsagePanelOpen] = useState(false);
  const { toggleSidebar } = useChatStore();

  return (
    <div className="min-h-screen bg-white dark:bg-dark-950 flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Top Bar */}
        <header className="h-14 border-b border-dark-200 dark:border-dark-800 bg-white/80 dark:bg-dark-950/80 backdrop-blur-sm flex items-center justify-between px-4 z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                toggleSidebar();
                setSidebarOpen(!sidebarOpen);
              }}
              className="lg:hidden p-2 rounded-lg text-dark-500 hover:text-dark-900 dark:hover:text-dark-100 hover:bg-dark-100 dark:hover:bg-dark-800"
              aria-label="Toggle sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary-500 to-purple-600">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-dark-900 dark:text-dark-50 hidden sm:block">
                OmniChat AI
              </span>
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
