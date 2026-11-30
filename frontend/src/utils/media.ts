
const CDN_DOMAIN =
  import.meta.env.VITE_CDN_DOMAIN || 'localhost:5080';

const CDN_BASE_URL = `http://${CDN_DOMAIN}`;

const DEFAULT_IMAGE = '/static/default_game.png';

export function getMediaUrl(path?: string | null): string {
  if (!path || !path.trim()) {
    return `${CDN_BASE_URL}${DEFAULT_IMAGE}`;
  }

  const normalized = path.trim().replace(/\\/g, '/');

  // Preserve absolute URLs
  if (/^https?:\/\//i.test(normalized)) {
    const url = new URL(normalized);

    // Ensure static prefix exists
    if (!url.pathname.startsWith('/static/')) {
      url.pathname = `/static/${url.pathname.replace(/^\/+/, '')}`;
    }

    return url.toString();
  }

  // Remove leading slashes and duplicate static prefixes
  const cleanPath = normalized
    .replace(/^\/+/, '')
    .replace(/^(static\/)+/, '');

  return `${CDN_BASE_URL}/static/${cleanPath}`;
}

export function handleMediaError(
  event: React.SyntheticEvent<HTMLImageElement>
): void {
  const image = event.currentTarget;

  image.onerror = null;
  image.src = DEFAULT_IMAGE;
}
