/**
 * Turn a title into a URL/id-safe slug.
 */

/**
 * Lower-case, replace non-alphanumerics with hyphens, trim stray hyphens.
 * @param {string} text - Text to slugify.
 * @returns {string} A slug, or "pack" if the input has no usable characters.
 */
export function slugify(text) {
  const slug = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'pack';
}
