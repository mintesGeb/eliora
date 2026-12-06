/**
 * Which asset keys are saved on this device, and where. Filled by the offline store
 * (src/state/offline.tsx) at startup; read by asset() so saved files play without a connection.
 * Kept free of React so the content modules can import it.
 */
const local = new Map<string, string>();
export const localUri = (key: string): string | undefined => local.get(key);
export const setLocal = (key: string, uri: string) => { local.set(key, uri); };
export const clearLocal = (key: string) => { local.delete(key); };
