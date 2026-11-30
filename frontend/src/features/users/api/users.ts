import { useQuery } from '@tanstack/react-query';
import { API_BASE } from '../../../utils/api';

export function useProfile(username: string) {
  return useQuery({
    queryKey: ['profile', username],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/user/${username}`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return response.json();
    },
  });
}