import { NextRequest, NextResponse } from 'next/server';

import { isScreenAccessAllowed } from '@/lib/screen-access';

export const proxy = (request: NextRequest): NextResponse => {
  if (isScreenAccessAllowed(request.method, request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  return new NextResponse(null, {
    headers: {
      'cache-control': 'no-store',
    },
    status: 403,
  });
};
