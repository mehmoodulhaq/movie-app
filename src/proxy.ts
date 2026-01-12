import { NextRequest, NextResponse } from 'next/server';

const authPaths = ['/signin', '/signup'];
const DEFAULT_AUTHENTICATED_PATH = '/movie';

function hasToken(request: NextRequest): boolean {
  return !!request.cookies.get('token')?.value || !!request.cookies.get('refreshToken')?.value;
}

export async function proxy(request: NextRequest) {
  const { pathname, origin } = request.nextUrl;

  // Skip static assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/public') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  const tokenExists = hasToken(request);

  // Logged-in user trying to access auth pages
  if (tokenExists && authPaths.includes(pathname)) {
    // Check where they came from
    const referrer = request.headers.get('referer');

    if (referrer && referrer.startsWith(origin)) {
      const referrerUrl = new URL(referrer);
      const referrerPath = referrerUrl.pathname;

      // Only redirect back if it's not another auth page or root
      if (!authPaths.includes(referrerPath) && referrerPath !== '/') {
        return NextResponse.redirect(new URL(referrerPath, request.url));
      }
    }

    // Fallback to default
    return NextResponse.redirect(new URL(DEFAULT_AUTHENTICATED_PATH, request.url));
  }

  // Unauthenticated user trying to access protected pages
  if (!tokenExists && !authPaths.includes(pathname) && pathname !== '/') {
    const url = new URL('/signin', request.url);
    url.searchParams.set('redirect', pathname);
    return NextResponse.redirect(url);
  }

  // Root path handling
  if (pathname === '/') {
    if (tokenExists) {
      return NextResponse.redirect(new URL(DEFAULT_AUTHENTICATED_PATH, request.url));
    } else {
      return NextResponse.redirect(new URL('/signin', request.url));
    }
  }

  return NextResponse.next();
}

// ✅ DON'T FORGET THE CONFIG!
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};