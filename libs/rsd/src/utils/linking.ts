// Web default. Native bundlers resolve linking.native.ts instead.
export const isNative = false;
export function openURL(url: string): void {
  if (typeof window !== 'undefined') window.location.assign(url);
}
