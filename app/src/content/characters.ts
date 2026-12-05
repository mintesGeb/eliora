/**
 * The one place character names live. Use these constants everywhere; never type the names elsewhere.
 * OPEN: MG to confirm the final kid names. The repo's stories use Zara and Eli;
 * the brief and YouTube chat use Nio and Ella. To swap, change KID_NAMES only.
 */
export const KID_NAMES = ['Nio', 'Ella'] as const;
export const GRANDPA = 'Grandpa Sol' as const;
export const LAMB = 'Pip' as const;

export const CHARACTERS = [...KID_NAMES, GRANDPA, LAMB] as const;
export type Character = (typeof CHARACTERS)[number];

/** "Nio, Ella, Grandpa Sol and Pip" */
export const charactersPhrase = () => `${CHARACTERS.slice(0, -1).join(', ')} and ${CHARACTERS[CHARACTERS.length - 1]}`;
