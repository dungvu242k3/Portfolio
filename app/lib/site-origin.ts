/** Only an explicitly configured production origin may appear in public SEO URLs. */
export function getSiteOrigin(value?: string, environment?: string): string | undefined {
  if (!value || environment === 'preview' || environment === 'development') return undefined;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || ![url.origin, `${url.origin}/`].includes(value.trim())
      || !url.hostname.includes('.') || /^\d+(?:\.\d+){3}$/.test(url.hostname)
      || /(?:^|\.)(?:localhost|test|example|invalid|local)$/.test(url.hostname)) return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}
