import { useQuery } from '@tanstack/react-query';
import { API_BASE } from '../../../utils/api';

export function useGame(gameId: string) {
  return useQuery({
    queryKey: ['game', gameId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/game/all`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      const games = await response.json();
      return games.find((g: { id: number; slug: string }) => g.slug === gameId || String(g.id) === gameId);
    },
    enabled: !!gameId,
  });
}

export function useGameFeaturedMods(gameId: string) {
  return useQuery({
    queryKey: ['gameFeaturedMods', gameId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/game/${gameId}/featured`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!gameId,
  });
}

export function useGamePopularMods(gameId: string) {
  return useQuery({
    queryKey: ['gamePopularMods', gameId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/game/${gameId}/popular`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!gameId,
  });
}

export function useGameNewMods(gameId: string) {
  return useQuery({
    queryKey: ['gameNewMods', gameId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/game/${gameId}/new`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!gameId,
  });
}