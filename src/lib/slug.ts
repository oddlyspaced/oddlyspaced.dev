/** URL slug for a tag: lowercase, runs of non-alphanumerics become "-", no leading or trailing "-". */
export function tagSlug(tag: string): string {
  return tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
