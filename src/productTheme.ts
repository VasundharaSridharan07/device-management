export type ProductThemeName = 'connect' | 'modus-modern';

const CONNECT_SEGMENT = /(?:^|\/)connect(?:\/|$)/;

export function productThemeForPath(pathname: string): ProductThemeName {
  const path = pathname.replace(/\/+$/, '') || '/';
  return CONNECT_SEGMENT.test(path) ? 'connect' : 'modus-modern';
}
