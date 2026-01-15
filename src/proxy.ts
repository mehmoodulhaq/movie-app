import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale } from './config';

const intlMiddleware = createIntlMiddleware({
    locales,
    defaultLocale,
    localePrefix: 'always'
});

const authPaths = ['/signin', '/signup'];
const DEFAULT_AUTHENTICATED_PATH = '/movie';

function hasToken(request: NextRequest): boolean {
    return !!request.cookies.get('token')?.value || !!request.cookies.get('refreshToken')?.value;
}

/**
 * Core proxy function handles authentication and localization routing.
 * Acts as the entry point for all incoming requests.
 * 
 * @param {NextRequest} request - The incoming request
 * @returns {Promise<NextResponse>} The response with potential redirects or localized content
 */
export default async function proxy(request: NextRequest) {
    const { pathname, origin } = request.nextUrl;

    // 1. Check if the path is an asset or internal Next.js path
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/public') ||
        pathname === '/favicon.ico' ||
        pathname.includes('.') // common assets
    ) {
        return NextResponse.next();
    }

    // 2. Handle root path
    if (pathname === '/') {
        const tokenExists = hasToken(request);
        const targetPath = tokenExists ? DEFAULT_AUTHENTICATED_PATH : '/signin';
        return NextResponse.redirect(new URL(`/${defaultLocale}${targetPath}`, request.url));
    }

    // 3. Run intl middleware
    const response = intlMiddleware(request);

    /**
     * Helper function to perform a manual redirect while preserving headers 
     * (e.g., set-cookie) from the intlMiddleware response.
     * 
     * Necessary to prevent losing locale or session state when the proxy 
     * redirects users between auth and protected routes.
     * 
     * @param url - The relative or absolute URL to redirect to.
     * @returns A NextResponse.redirect object containing merged headers.
     */
    const createRedirect = (url: URL | string) => {
        const redirectRes = NextResponse.redirect(url);
        // Copy all headers except those that might interfere with the redirect
        response.headers.forEach((value, key) => {
            if (key.toLowerCase() !== 'location') {
                redirectRes.headers.set(key, value);
            }
        });
        return redirectRes;
    };

    const tokenExists = hasToken(request);

    // Extract locale and base path
    // Pathname examples: /en/signin, /es/movie, /en/movie/create
    const parts = pathname.split('/');
    const currentLocale = parts[1];
    const isSupportedLocale = locales.includes(currentLocale as any);

    if (isSupportedLocale) {
        const basePath = '/' + parts.slice(2).join('/');

        // Logged-in user trying to access auth pages
        if (tokenExists && authPaths.includes(basePath)) {
            return createRedirect(new URL(`/${currentLocale}${DEFAULT_AUTHENTICATED_PATH}`, request.url));
        }

        // Unauthenticated user trying to access protected pages
        if (!tokenExists && !authPaths.includes(basePath) && basePath !== '/') {
            const url = new URL(`/${currentLocale}/signin`, request.url);
            url.searchParams.set('redirect', pathname);
            return createRedirect(url);
        }
    }

    return response;
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)']
};
