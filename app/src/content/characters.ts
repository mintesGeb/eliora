/**
 * The one place character names live. Use these constants everywhere; never type the names elsewhere.
 * Decided by MG (2026-12-05): the main characters are Zara and Eli, with Grandpa Sol and Pip,
 * as in the stories since the beginning. Nio and Ella are occasional side characters only:
 * never main characters, never in the merch lineup.
 */
export const KID_NAMES = ['Zara', 'Eli'] as const;
export const GRANDPA = 'Grandpa Sol' as const;
export const LAMB = 'Pip' as const;

/** Main characters: the merch lineup and any "meet the family" copy. */
export const CHARACTERS = [...KID_NAMES, GRANDPA, LAMB] as const;
export type Character = (typeof CHARACTERS)[number];

/** Occasional side characters. Not used for merch or main-character copy. */
export const SIDE_CHARACTERS = ['Nio', 'Ella'] as const;

/** "Zara, Eli, Grandpa Sol and Pip" */
export const charactersPhrase = () => `${CHARACTERS.slice(0, -1).join(', ')} and ${CHARACTERS[CHARACTERS.length - 1]}`;
