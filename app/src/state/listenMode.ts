import { useKidMode } from './kidMode';
import { useLibrary } from './library';

/**
 * Listen mode: stories and songs play with a calm, still screen instead of pictures, so children
 * listen and imagine rather than watch. Parents switch it in the player; in Kid mode it follows
 * the parent's Kid mode setting and the child can't change it.
 */
export function useListenMode() {
  const lib = useLibrary();
  const kid = useKidMode();
  if (kid.enabled) return { on: kid.settings.listenOnly, canChange: false, toggle: () => {}, set: (_on: boolean) => {} };
  return { on: lib.listenOnly, canChange: true, toggle: () => lib.setListenOnly(!lib.listenOnly), set: (on: boolean) => { if (on !== lib.listenOnly) lib.setListenOnly(on); } };
}
