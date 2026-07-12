import type { SyncItem } from '../types';

export class LocalSyncQueue {
  private static STORAGE_KEY = 'platform_pending_actions';
  private static syncCallback: ((item: SyncItem) => Promise<boolean>) | null = null;
  private static onQueueChange: ((queue: SyncItem[]) => void) | null = null;

  // Set callback to apply synced actions to local memory state
  public static registerSyncCallback(
    callback: (item: SyncItem) => Promise<boolean>,
    onQueueChange: (queue: SyncItem[]) => void
  ) {
    this.syncCallback = callback;
    this.onQueueChange = onQueueChange;
    
    // Initial notify of queue size
    this.onQueueChange(this.getQueue());
  }

  public static add(action: Omit<SyncItem, 'id' | 'timestamp'>): void {
    const queue = this.getQueue();
    const newItem: SyncItem = {
      ...action,
      id: `action_${Math.random().toString(36).substring(2, 9)}`,
      timestamp: Date.now(),
    };
    
    queue.push(newItem);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(queue));
    
    if (this.onQueueChange) {
      this.onQueueChange(queue);
    }

    if (navigator.onLine) {
      this.syncWithServer();
    }
  }

  public static getQueue(): SyncItem[] {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  public static clearQueue(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    if (this.onQueueChange) {
      this.onQueueChange([]);
    }
  }

  public static async syncWithServer(): Promise<void> {
    const queue = this.getQueue();
    if (queue.length === 0) return;

    const failedItems: SyncItem[] = [];

    for (const item of queue) {
      try {
        // If online, simulate network API roundtrip to /api/sync
        if (!navigator.onLine) {
          throw new Error("Device is offline");
        }
        
        // Simulating standard API latency
        await new Promise((resolve) => setTimeout(resolve, 1200));

        let success = true;
        if (this.syncCallback) {
          success = await this.syncCallback(item);
        }

        if (!success) {
          throw new Error("Server rejected request");
        }
      } catch (error) {
        console.warn(`Sync failed for item ${item.id}. Keeping in offline queue.`, error);
        failedItems.push(item);
      }
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(failedItems));
    
    if (this.onQueueChange) {
      this.onQueueChange(failedItems);
    }
  }
}

// Automatically trigger sync when connectivity is restored
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    LocalSyncQueue.syncWithServer();
  });
}
