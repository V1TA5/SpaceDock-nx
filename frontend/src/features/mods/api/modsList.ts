import { useQuery } from '@tanstack/react-query';
import { API_BASE } from '../../../utils/api';

export function useModsList(gameId: string, category: string, sort: string) {
  return useQuery({
    queryKey: ['modsList', gameId, category, sort],
    queryFn: async ({ signal }) => {
      const response = await fetch(
        `${API_BASE}/game/${gameId}/${category || 'general'}/browse/${sort || 'all'}`,
        { signal }
      );
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      const data = await response.json();
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.result)) return data.result;
      if (Array.isArray(data?.mods)) return data.mods;
      return [];
    },
    enabled: !!gameId,
  });
}