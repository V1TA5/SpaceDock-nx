import { useQuery } from '@tanstack/react-query';
import { API_BASE } from '../../../utils/api';

export function useModsList(gameId: string, category: string, sort: string) {
  return useQuery({
    queryKey: ['modsList', gameId, category, sort],
    queryFn: async () => {
      const response = await fetch(
        `${API_BASE}/game/${gameId}/${category || 'general'}/browse/${sort || 'downloads'}`
      );
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!gameId,
  });
}