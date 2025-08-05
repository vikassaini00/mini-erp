// CREATE NEW FILE AT: src/lib/stores/gatePassStore.ts

import { create } from 'zustand';
import type { GatePassForAdmin } from '@/lib/types/gatePassTypes';
import { getGatePassesForAdmin } from '@/lib/actions/gate-pass/admin-actions';

// Define the shape of our store's state and actions
interface GatePassStore {
  passes: GatePassForAdmin[];
  isLoading: boolean;
  // Action to fetch all passes (e.g., on initial load or real-time update)
  fetchPasses: (preschoolId: string) => Promise<void>;
  // Action to optimistically update a pass after an admin action
  updateSinglePass: (updatedPass: GatePassForAdmin) => void;
}

export const useGatePassStore = create<GatePassStore>((set) => ({
  passes: [],
  isLoading: true,
  
  fetchPasses: async (preschoolId) => {
    set({ isLoading: true });
    const passes = await getGatePassesForAdmin(preschoolId);
    set({ passes, isLoading: false });
  },

  updateSinglePass: (updatedPass) => {
    set((state) => ({
      passes: state.passes.map(pass =>
        pass.id === updatedPass.id ? updatedPass : pass
      ),
    }));
  },
}));