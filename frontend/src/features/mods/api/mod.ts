import { useQuery } from '@tanstack/react-query';
import { API_BASE } from '../../../utils/api';

export function useMod(modId: string) {
  return useQuery({
    queryKey: ['mod', modId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/mod/${modId}`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!modId,
  });
}