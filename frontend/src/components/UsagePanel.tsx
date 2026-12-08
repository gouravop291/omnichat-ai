import React, { useEffect, useState } from 'react';
import { BarChart2, Activity, Zap, Layers, RefreshCw, X } from 'lucide-react';
import { useChatStore } from '@/stores/chatStore';
import { api } from '@/services/api';

export const UsagePanel: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const { usage, setUsage, freeTier, setFreeTier } = useChatStore();
  const [loading, setLoading] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [uRes, fRes] = await Promise.all([
        api.getUsage().catch(() => null),
        api.getFreeTier().catch(() => null),
      ]);
      if (uRes) setUsage(uRes);
      if (fRes) setFreeTier(fRes);
    } catch (err) {
      console.error('Failed to fetch usage:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStats();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-dark-900 rounded-2xl border border-dark-200 dark:border-dark-700 shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-dark-100 dark:border-dark-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
              <BarChart2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-dark-900 dark:text-dark-50">
                Usage & Free Tier Dashboard
              </h2>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                FreeLLMAPI Unified Gateway Statistics
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchStats}
              disabled={loading}
              className="p-2 rounded-lg text-dark-500 hover:text-dark-900 dark:hover:text-dark-100 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-dark-500 hover:text-dark-900 dark:hover:text-dark-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="card p-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-dark-500">
              <Activity className="w-4 h-4 text-primary-500" />
              Total Requests
            </div>
            <div className="text-2xl font-bold text-dark-900 dark:text-dark-50">
              {usage?.requests?.toLocaleString() || 0}
            </div>
          </div>

          <div className="card p-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-dark-500">
              <Zap className="w-4 h-4 text-secondary-500" />
              Total Tokens
            </div>
            <div className="text-2xl font-bold text-dark-900 dark:text-dark-50">
              {usage?.tokens?.toLocaleString() || 0}
            </div>
          </div>

          <div className="card p-4 space-y-1 col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 text-xs font-medium text-dark-500">
              <Layers className="w-4 h-4 text-purple-500" />
              Active Pools
            </div>
            <div className="text-2xl font-bold text-dark-900 dark:text-dark-50">
              {freeTier?.summary?.poolCount || 0}
            </div>
          </div>
        </div>

        {/* Free Tier Pools */}
        {freeTier?.pools && freeTier.pools.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100">
              Free Tier Model Pools
            </h3>
            <div className="grid gap-3">
              {freeTier.pools.map((pool) => (
                <div
                  key={pool.poolKey}
                  className="p-3 rounded-xl border border-dark-200 dark:border-dark-750 bg-dark-50 dark:bg-dark-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-dark-900 dark:text-dark-100">
                        {pool.bestLabel || pool.poolKey}
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                        {pool.platform}
                      </span>
                    </div>
                    <p className="text-xs text-dark-500 dark:text-dark-400">
                      {pool.modelCount} models ({pool.keyCount} active keys)
                    </p>
                  </div>

                  {pool.quota && (
                    <div className="text-right">
                      <div className="text-xs text-dark-500">Quota Remaining</div>
                      <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {pool.quota.remaining.toLocaleString()} / {pool.quota.limit.toLocaleString()}{' '}
                        {pool.quota.metric}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Platform Breakdown */}
        {usage?.byPlatform && usage.byPlatform.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-dark-900 dark:text-dark-100">
              Usage by Provider
            </h3>
            <div className="space-y-2">
              {usage.byPlatform.map((p) => (
                <div key={p.platform} className="space-y-1">
                  <div className="flex justify-between text-xs text-dark-600 dark:text-dark-300">
                    <span className="font-medium capitalize">{p.platform}</span>
                    <span>
                      {p.requests} requests ({p.tokens.toLocaleString()} tokens)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-dark-100 dark:bg-dark-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          ((p.tokens || 1) / (usage.tokens || 1)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
