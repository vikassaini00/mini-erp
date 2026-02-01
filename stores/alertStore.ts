// src/stores/alertStore.ts
import { create } from 'zustand';
import type { UserAlert } from '@/lib/types/alertTypes';
import { createClient } from '@/lib/supabase/client'; // Your client-side client

// Define the shape of our store's state and actions
interface AlertState {
  alerts: UserAlert[];
  unreadCount: number;
  hasInitialized: boolean;
  initialize: (initialAlerts: UserAlert[]) => void;
  subscribe: (userId: string) => () => void; // Returns an unsubscribe function
  addAlert: (newAlert: UserAlert) => void;
  markAllAsRead: () => void;
}

export const useAlertStore = create<AlertState>((set, get) => ({
  // --- STATE ---
  alerts: [],
  unreadCount: 0,
  hasInitialized: false,

  // --- ACTIONS ---
  
  /**
   * Initializes the store with alerts fetched on the server.
   * This runs only once.
   */
  initialize: (initialAlerts) => {
    if (get().hasInitialized) return; // Prevent re-initialization
    set({
      alerts: initialAlerts,
      unreadCount: initialAlerts.filter(a => !a.is_read).length,
      hasInitialized: true,
    });
  },

  /**
   * Adds a new alert received from a real-time event.
   */
  addAlert: (newAlert) => {
    set((state) => ({
      // Add to the top and prevent duplicates
      alerts: [newAlert, ...state.alerts.filter(a => a.id !== newAlert.id)],
      unreadCount: state.unreadCount + 1,
    }));
  },

  /**
   * Marks all alerts as read locally.
   * (The server action will handle the database update).
   */
  markAllAsRead: () => {
    set((state) => ({
      alerts: state.alerts.map(a => ({ ...a, is_read: true })),
      unreadCount: 0,
    }));
  },
  
  /**
   * Sets up the Supabase real-time subscription.
   * Returns a cleanup function to unsubscribe.
   */
  subscribe: (userId) => {
    const supabase = createClient();
    const channel = supabase
      .channel(`user-alerts-${userId}`)
      .on<UserAlert>(
        'postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'user_alerts', filter: `recipient_user_id=eq.${userId}` }, 
        (payload) => {
          console.log('Real-time alert received!', payload);
          get().addAlert(payload.new); // Call the addAlert action
          // You could also trigger a browser notification here
        }
      )
      .subscribe();
      
    // Return the cleanup function
    return () => {
      supabase.removeChannel(channel);
    };
  },
}));