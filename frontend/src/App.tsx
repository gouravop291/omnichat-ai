import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { useChatStore } from './stores/chatStore';
import { api } from './services/api';

function App() {
  const { setModels, setUsage, setFreeTier } = useChatStore();

  // Load initial data on mount
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [modelsRes, usageRes, freeTierRes] = await Promise.allSettled([
          api.getModels(true),
          api.getUsage(),
          api.getFreeTier(),
        ]);

        if (modelsRes.status === 'fulfilled' && modelsRes.value.data) {
          setModels(modelsRes.value.data);
        }
        if (usageRes.status === 'fulfilled') {
          setUsage(usageRes.value);
        }
        if (freeTierRes.status === 'fulfilled') {
          setFreeTier(freeTierRes.value);
        }
      } catch (err) {
        console.error('Failed to load initial data:', err);
      }
    };

    loadInitialData();
  }, [setModels, setUsage, setFreeTier]);

  return (
    <div className="h-screen w-screen overflow-hidden">
      <Layout />
    </div>
  );
}

export default App;
