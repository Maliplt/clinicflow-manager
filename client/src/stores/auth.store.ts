import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { authService } from '@/services';
import { getErrorMessage } from '@/lib/api';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  // Impersonate state
  isImpersonating: boolean;
  originalAdminId: string | null;
  originalAdminToken: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  clearError: () => void;
  setUser: (user: User | null) => void;
  // Impersonate actions
  startImpersonate: (userId: string) => Promise<void>;
  stopImpersonate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      isAuthenticated: false,
      error: null,
      isImpersonating: false,
      originalAdminId: null,
      originalAdminToken: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await authService.login({ email, password });
          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(error),
            isAuthenticated: false,
            user: null,
          });
          throw error;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        
        try {
          await authService.logout();
        } catch (error) {
          console.error('Logout error:', getErrorMessage(error));
        } finally {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      fetchUser: async () => {
        if (!authService.isAuthenticated()) {
          set({ user: null, isAuthenticated: false });
          return;
        }

        set({ isLoading: true, error: null });
        
        try {
          const user = await authService.getCurrentUser();
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: getErrorMessage(error),
          });
        }
      },

      clearError: () => set({ error: null }),

      setUser: (user: User | null) => set({ 
        user, 
        isAuthenticated: !!user 
      }),

      startImpersonate: async (userId: string) => {
        set({ isLoading: true, error: null });
        
        try {
          // Store current token before impersonating
          const currentToken = localStorage.getItem('accessToken');
          
          const response = await authService.impersonate(userId);
          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            isImpersonating: true,
            originalAdminId: response.originalAdminId || null,
            originalAdminToken: currentToken,
          });
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(error),
          });
          throw error;
        }
      },

      stopImpersonate: async () => {
        const { originalAdminToken } = get();
        
        if (originalAdminToken) {
          // Restore original admin token
          localStorage.setItem('accessToken', originalAdminToken);
        }
        
        set({
          isImpersonating: false,
          originalAdminId: null,
          originalAdminToken: null,
        });

        // Fetch the original admin user
        await get().fetchUser();
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        isImpersonating: state.isImpersonating,
        originalAdminId: state.originalAdminId,
        originalAdminToken: state.originalAdminToken,
      }),
    }
  )
);

export default useAuthStore;
