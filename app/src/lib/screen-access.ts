const safeAssetSegment = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export const isScreenAccessAllowed = (method: string, pathname: string) => {
  if (method !== 'GET' && method !== 'HEAD') {
    return false;
  }

  if (pathname === '/') {
    return true;
  }

  if (!pathname.startsWith('/_next/static/')) {
    return false;
  }

  const assetPath = pathname.slice('/_next/static/'.length);
  const segments = assetPath.split('/');

  return segments.every((segment) => safeAssetSegment.test(segment));
};
