/**
 * URL slug for a tag: lowercase, runs of characters that are not letters or digits
 * (in any script) become "-", no leading or trailing "-". Returns "" for a tag with no
 * letters or digits; callers must not link such a tag.
 */
export function tagSlug(tag: string): string {
  return tag.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
}
