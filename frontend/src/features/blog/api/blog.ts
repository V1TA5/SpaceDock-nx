import { useQuery } from '@tanstack/react-query';
import { API_BASE } from '../../../utils/api';

export function useBlog() {
  return useQuery({
    queryKey: ['blog'],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/blog`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return response.json();
    },
  });
}

export function useBlogPost(id: string) {
  return useQuery({
    queryKey: ['blogPost', id],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/blog/${id}`);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!id,
  });
}