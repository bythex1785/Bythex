import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi, RefreshCw, CheckCircle2 } from 'lucide-react';
import { getOfflineQueue, clearOfflineQueue } from '../utils/offlineSync';

interface OfflineBannerProps {
  onSyncQueuedActions: (actions: any[]) => void;
  triggerToast?: (message: string, type?: any) => void;
}

export function OfflineBanner({ onSyncQueuedActions, triggerToast }: OfflineBannerProps) {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [queuedCount, setQueuedCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const checkQueue = () => {
    const queue = getOfflineQueue();
    setQueuedCount(queue.length);
  };

  useEffect(() => {
    checkQueue();
    const interval = setInterval(checkQueue, 2000);

    const handleOnline = () => {
      setIsOnline(true);
      const queue = getOfflineQueue();
      if (queue.length > 0) {
        handleSync(queue);
      } else {
        if (triggerToast) triggerToast('🌐 Back online! Connected to server.', 'success');
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      if (triggerToast) triggerToast('⚡ You are offline. Reading from cache & queuing posts.', 'info');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSync = (queueToSync?: any[]) => {
    const queue = queueToSync || getOfflineQueue();
    if (queue.length === 0) return;

    setIsSyncing(true);
    setTimeout(() => {
      onSyncQueuedActions(queue);
      clearOfflineQueue();
      setQueuedCount(0);
      setIsSyncing(false);
      if (triggerToast) {
        triggerToast(`🔄 Successfully synced ${queue.length} offline action(s)!`, 'success');
      }
    }, 1000);
  };

  if (isOnline && queuedCount === 0) {
    return null;
  }

  return (
    <div className={`sticky top-0 z-50 px-4 py-2.5 flex items-center justify-between text-xs font-sans transition-all duration-300 shadow-md ${
      !isOnline 
        ? 'bg-amber-600 text-white font-medium' 
        : 'bg-indigo-600 text-white font-medium'
    }`}>
      <div className="flex items-center gap-2">
        {!isOnline ? (
          <>
            <WifiOff className="w-4 h-4 animate-pulse flex-shrink-0" />
            <span><strong>Offline Mode:</strong> Reading cached feed & queuing offline posts.</span>
          </>
        ) : (
          <>
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''} flex-shrink-0`} />
            <span><strong>Pending Sync:</strong> {queuedCount} offline action(s) ready to sync.</span>
          </>
        )}
      </div>

      {queuedCount > 0 && (
        <button
          onClick={() => handleSync()}
          disabled={isSyncing || !isOnline}
          className="bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Syncing...' : 'Sync Now'}
        </button>
      )}
    </div>
  );
}
