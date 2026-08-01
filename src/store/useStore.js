import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export const useStore = create((set, get) => ({
  // User State
  userSession: null,
  setUserSession: (session) => set({ userSession: session }),
  userLocation: { city: 'Bangalore', college: 'RV College of Engineering' },
  setUserLocation: (location) => set({ userLocation: location }),

  // Search State
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  // Listings State
  listings: [],
  isLoadingListings: false,
  fetchListings: async () => {
    set({ isLoadingListings: true });
    try {
      const { data, error } = await supabase
        .from('listings')
        .select(`
          *,
          seller:profiles (
            id,
            full_name,
            avatar_url,
            allow_calls
          )
        `)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      set({ listings: data || [] });
    } catch (error) {
      console.error('Error fetching listings:', error.message);
    } finally {
      set({ isLoadingListings: false });
    }
  },

  addListing: (newListing) => set((state) => ({ 
    listings: [newListing, ...state.listings] 
  })),

  // UI State
  isLocationModalOpen: false,
  setLocationModalOpen: (isOpen) => set({ isLocationModalOpen: isOpen }),
  
  isCreateModalOpen: false,
  setCreateModalOpen: (isOpen) => set({ isCreateModalOpen: isOpen }),

  isAuthModalOpen: false,
  setAuthModalOpen: (isOpen) => set({ isAuthModalOpen: isOpen }),
}));
