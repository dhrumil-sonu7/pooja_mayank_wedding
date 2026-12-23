import guestsData from '../../guests.json';

/**
 * Normalizes any guest invite code to strict lowercase without surrounding whitespace.
 * @param {string} rawCode
 * @returns {string}
 */
export function normalizeCode(rawCode = '') {
  return String(rawCode).toLowerCase().trim();
}

/**
 * Looks up a guest record from guests.json using a strictly lowercase key.
 * @param {string} rawCode
 * @returns {{ code: string, names: string, greeting: string, isGeneral: boolean } | null}
 */
export function lookupGuest(rawCode) {
  const code = normalizeCode(rawCode);
  if (!code) return null;

  const entry = guestsData[code];
  if (!entry) return null;

  return {
    code,
    names: entry.names || code,
    greeting: entry.greeting || `Hi ${entry.names || code}, you are cordially invited!`,
    isGeneral: Boolean(entry.isGeneral),
  };
}

export { guestsData };
