
import { useQuery } from '@tanstack/react-query';
import { API_BASE } from '../../../utils/api';

// ============================================
// Types
// ============================================

export interface Game {
  id: number;
  short: string;
  name: string;
  active?: boolean;
  description?: string;
  thumbnail?: string;
  logo?: string;
  version?: string | null;
}

export interface ModVersion {
  id?: number;
  friendly_version?: string;
  game_version?: string;
}

export interface Mod {
  id: number;
  name: string;
  author?: string;
  short_description?: string;
  background?: string;
  url: string;
  game?: string;
  game_id?: number;
  downloads?: number;
  followers?: number;
  versions?: ModVersion[];
}

export interface GameCategory {
  id: number;
  name: string;
  stub: string;
}

export interface GameNotification {
  id: number;
  name: string;
  add_url?: string;
  change_url?: string;
}

export type GameMods = Mod[];

// ============================================
// Query Configuration
// ============================================

const GAME_STALE_TIME = 5 * 60 * 1000;
const MODS_STALE_TIME = 2 * 60 * 1000;

// ============================================
// API Helpers
// ============================================

async function fetchApi<T>(
  url: string,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(
      `API error ${response.status}: ${response.statusText} (${url})`
    );
  }

  return response.json() as Promise<T>;
}

// ============================================
// Game ID Resolution
// ============================================

export function useGame(gameId: string) {
  return useQuery({
    queryKey: ['game', gameId],

    queryFn: async ({ signal }): Promise<Game | undefined> => {
      // Numeric IDs can use the direct backend endpoint.
      if (/^\d+$/.test(gameId)) {
        return fetchApi<Game>(
          `${API_BASE}/game/${encodeURIComponent(gameId)}`,
          signal
        );
      }

      // Slugs must first be resolved through the games list.
      const games = await fetchApi<Game[]>(
        `${API_BASE}/game/all`,
        signal
      );

      return games.find((game) => game.short === gameId);
    },

    enabled: !!gameId,
    staleTime: GAME_STALE_TIME,
  });
}

// ============================================
// Game Categories
// ============================================

export function useGameCategories(gameId?: number) {
  return useQuery({
    queryKey: ['gameCategories', gameId],

    queryFn: ({ signal }) =>
      fetchApi<GameCategory[]>(
        `${API_BASE}/game/${gameId}/category/all`,
        signal
      ),

    enabled: typeof gameId === 'number' && gameId > 0,
    staleTime: GAME_STALE_TIME,
  });
}

// ============================================
// Game Versions
// ============================================

export function useGameVersions(gameId?: number) {
  return useQuery({
    queryKey: ['gameVersions', gameId],

    queryFn: ({ signal }) =>
      fetchApi<ModVersion[]>(
        `${API_BASE}/game/${gameId}/version/all`,
        signal
      ),

    enabled: typeof gameId === 'number' && gameId > 0,
    staleTime: GAME_STALE_TIME,
  });
}

// ============================================
// Game Notifications
// ============================================

export function useGameNotifications(gameId?: number) {
  return useQuery({
    queryKey: ['gameNotifications', gameId],

    queryFn: ({ signal }) =>
      fetchApi<GameNotification[]>(
        `${API_BASE}/game/${gameId}/notification/all`,
        signal
      ),

    enabled: typeof gameId === 'number' && gameId > 0,
    staleTime: GAME_STALE_TIME,
  });
}

// ============================================
// Featured Mods
// ============================================

export function useGameFeaturedMods(
  gameId?: number,
  categoryStub = 'all'
) {
  return useQuery({
    queryKey: ['gameFeaturedMods', gameId, categoryStub],

    queryFn: ({ signal }) =>
      fetchApi<GameMods>(
        `${API_BASE}/game/${gameId}/${encodeURIComponent(categoryStub)}/browse/featured`,
        signal
      ),

    enabled: typeof gameId === 'number' && gameId > 0,
    staleTime: MODS_STALE_TIME,
  });
}

// ============================================
// Popular Mods
// ============================================

export function useGamePopularMods(
  gameId?: number,
  categoryStub = 'all'
) {
  return useQuery({
    queryKey: ['gamePopularMods', gameId, categoryStub],

    queryFn: ({ signal }) =>
      fetchApi<GameMods>(
        `${API_BASE}/game/${gameId}/${encodeURIComponent(categoryStub)}/browse/top`,
        signal
      ),

    enabled: typeof gameId === 'number' && gameId > 0,
    staleTime: MODS_STALE_TIME,
  });
}

// ============================================
// New Mods
// ============================================

export function useGameNewMods(
  gameId?: number,
  categoryStub = 'all'
) {
  return useQuery({
    queryKey: ['gameNewMods', gameId, categoryStub],

    queryFn: ({ signal }) =>
      fetchApi<GameMods>(
        `${API_BASE}/game/${gameId}/${encodeURIComponent(categoryStub)}/browse/new`,
        signal
      ),

    enabled: typeof gameId === 'number' && gameId > 0,
    staleTime: MODS_STALE_TIME,
  });
}
