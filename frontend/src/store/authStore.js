import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "../api/axios";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,

      signup: async (data) => {
        set({ isLoading: true });
        try {
          const res = await api.post("/auth/signup", data);
          set({ user: res.data.user });
          return { success: true };
        } catch (err) {
          return { success: false, message: err.response?.data?.message || "Signup failed" };
        } finally {
          set({ isLoading: false });
        }
      },

      login: async (data) => {
        set({ isLoading: true });
        try {
          const res = await api.post("/auth/login", data);
          set({ user: res.data.user });
          return { success: true };
        } catch (err) {
          return { success: false, message: err.response?.data?.message || "Login failed" };
        } finally {
          set({ isLoading: false });
        }
      },

      logout: async () => {
        try {
          await api.post("/auth/logout");
        } catch {}
        set({ user: null });
      },

      fetchProfile: async () => {
        try {
          const res = await api.get("/auth/profile");
          set({ user: res.data.user });
        } catch {
          set({ user: null });
        }
      },

      updateProfile: async (data) => {
        try {
          const res = await api.put("/auth/profile", data);
          set({ user: res.data.user });
          return { success: true };
        } catch (err) {
          return { success: false, message: err.response?.data?.message };
        }
      },

      isAuthenticated: () => !!get().user,
      isAdmin: () => get().user?.role === "admin",
      isVendor: () => get().user?.role === "vendor",
    }),
    { name: "auth-store", partialize: (state) => ({ user: state.user }) }
  )
);
