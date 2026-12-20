/**
 * Strict server-side SVG sanitizer to prevent Stored XSS.
 * Removes script/foreignObject/iframe/object/embed tags, inline event handlers (on*),
 * and dangerous javascript:/data:text/html URIs.
 */
export function sanitizeSvg(rawSvg: string): string {
  if (!rawSvg || typeof rawSvg !== 'string') return '';

  let clean = rawSvg.trim();

  // Remove XML processing instructions and DOCTYPE (XXE / entity expansion protection)
  clean = clean.replace(/<\?xml[\s\S]*?\?>/gi, '');
  clean = clean.replace(/<!DOCTYPE[\s\S]*?>/gi, '');

  // Strip dangerous elements completely (including contents)
  const dangerousTags = ['script', 'foreignObject', 'iframe', 'object', 'embed', 'audio', 'video', 'link', 'meta', 'style'];
  for (const tag of dangerousTags) {
    const pairRegex = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
    const selfClosingRegex = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    clean = clean.replace(pairRegex, '').replace(selfClosingRegex, '');
  }

  // Strip all inline event handlers: onload=, onclick=, onerror=, etc.
  clean = clean.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Strip javascript:, vbscript:, and dangerous data: URIs in href/xlink:href/src
  clean = clean.replace(
    /\s+(?:xlink:)?(?:href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi,
    '',
  );

  // Ensure root is actually an <svg> element
  if (!/<svg\b[\s\S]*<\/svg>/i.test(clean)) {
    throw new Error('Invalid SVG content');
  }

  return clean;
}
