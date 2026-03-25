import { create } from 'zustand';
import type { UserFavourite, UserTemplate } from '../data/types';
import { STORAGE_KEYS } from '../data/constants';

interface FavouriteState {
  favourites: UserFavourite[];
  templates: UserTemplate[];
  loadFavourites: () => void;
  addFavourite: (userId: string, projectId: string) => void;
  removeFavourite: (userId: string, projectId: string) => void;
  isFavourite: (userId: string, projectId: string) => boolean;
  getFavouritesForUser: (userId: string) => UserFavourite[];
  addTemplate: (template: UserTemplate) => void;
  removeTemplate: (id: string) => void;
  getTemplatesForUser: (userId: string) => UserTemplate[];
}

function persistFavourites(favourites: UserFavourite[]) {
  localStorage.setItem(STORAGE_KEYS.favourites, JSON.stringify(favourites));
}

function persistTemplates(templates: UserTemplate[]) {
  localStorage.setItem(STORAGE_KEYS.templates, JSON.stringify(templates));
}

function loadFavouritesFromStorage(): UserFavourite[] {
  const raw = localStorage.getItem(STORAGE_KEYS.favourites);
  if (!raw) return [];
  return JSON.parse(raw);
}

function loadTemplatesFromStorage(): UserTemplate[] {
  const raw = localStorage.getItem(STORAGE_KEYS.templates);
  if (!raw) return [];
  return JSON.parse(raw);
}

export const useFavouriteStore = create<FavouriteState>()((set, get) => ({
  favourites: loadFavouritesFromStorage(),
  templates: loadTemplatesFromStorage(),

  loadFavourites: () => {
    set({
      favourites: loadFavouritesFromStorage(),
      templates: loadTemplatesFromStorage(),
    });
  },

  addFavourite: (userId: string, projectId: string) => {
    set((state) => {
      const existing = state.favourites.find(
        (f) => f.userId === userId && f.projectId === projectId,
      );
      if (existing) return state;

      const userFavs = state.favourites.filter((f) => f.userId === userId);
      const newFav: UserFavourite = {
        id: `fav-${Date.now()}`,
        userId,
        projectId,
        sortOrder: userFavs.length + 1,
      };

      const updated = [...state.favourites, newFav];
      persistFavourites(updated);
      return { favourites: updated };
    });
  },

  removeFavourite: (userId: string, projectId: string) => {
    set((state) => {
      const updated = state.favourites.filter(
        (f) => !(f.userId === userId && f.projectId === projectId),
      );
      persistFavourites(updated);
      return { favourites: updated };
    });
  },

  isFavourite: (userId: string, projectId: string) => {
    return get().favourites.some((f) => f.userId === userId && f.projectId === projectId);
  },

  getFavouritesForUser: (userId: string) => {
    return get()
      .favourites.filter((f) => f.userId === userId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  },

  addTemplate: (template: UserTemplate) => {
    set((state) => {
      const updated = [...state.templates, template];
      persistTemplates(updated);
      return { templates: updated };
    });
  },

  removeTemplate: (id: string) => {
    set((state) => {
      const updated = state.templates.filter((t) => t.id !== id);
      persistTemplates(updated);
      return { templates: updated };
    });
  },

  getTemplatesForUser: (userId: string) => {
    return get().templates.filter((t) => t.userId === userId);
  },
}));
