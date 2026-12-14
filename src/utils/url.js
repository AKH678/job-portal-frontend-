/**
 * Returns the URL only if it is http(s). Applicant-supplied links are shown to employers,
 * so anything else (javascript:, data:, ...) is never rendered as a clickable link.
 */
export function safeHttpUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}
