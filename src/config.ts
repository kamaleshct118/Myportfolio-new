// Centralized API base URL and media URL resolution for the frontend.
// Only public URLs belong here — never place API keys or secrets in VITE_* vars.
const RAW_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  'https://qweedsdcbb-myportfolio-backend.hf.space';

export const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '');

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  // Keep frontend-hosted static assets (e.g. /assets/certifications/*.png) relative to Vercel
  if (url.startsWith('/assets/')) {
    return url;
  }
  return `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}
