import { API_BASE } from '../../../utils/api';
import { useQuery } from '@tanstack/react-query';

interface Game {
  id: number;
  name: string;
  short: string;
  active: boolean;
  thumbnail?: string;
  version?: string;
}

export const GAME_QUERY_KEY = 'games';

export function useGames() {
  return useQuery<Game[], Error>({
    queryKey: [GAME_QUERY_KEY],
    queryFn: async () => {
      console.log('Fetching games...');
      const response = await fetch(`${API_BASE}/game/all`);
      console.log('API response status:', response.status);
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Failed to fetch games');
      }
      const data = await response.json();
      console.log('Games loaded:', data.length);
      return data;
    },
  });
}

