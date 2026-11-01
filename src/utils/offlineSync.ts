export interface OfflineAction {
  id: string;
  type: 'PUBLISH_POST' | 'LIKE_POST' | 'REPOST' | 'ADD_COMMENT';
  payload: any;
  timestamp: number;
}

const QUEUE_KEY = 'bythex_offline_queue';

export function getOfflineQueue(): OfflineAction[] {
  try {
    const saved = localStorage.getItem(QUEUE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Error reading offline queue:', e);
  }
  return [];
}

export function queueOfflineAction(type: OfflineAction['type'], payload: any): void {
  try {
    const queue = getOfflineQueue();
    const newAction: OfflineAction = {
      id: 'offline_' + Math.random().toString(36).substring(2, 9),
      type,
      payload,
      timestamp: Date.now(),
    };
    queue.push(newAction);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    console.error('Error queueing offline action:', e);
  }
}

export function clearOfflineQueue(): void {
  try {
    localStorage.removeItem(QUEUE_KEY);
  } catch (e) {
    console.error('Error clearing offline queue:', e);
  }
}
