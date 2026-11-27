import { ContentState } from '../components/states/ContentState';

export function NotFound() {
  return (
    <ContentState
      state="empty"
      contentName="page"
      emptyText="The page you're looking for doesn't exist or has been moved."
    />
  );
}