import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const locales = ['en', 'es', 'zh', 'ja'];
const defaultLocale = 'en';

const SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'DENY'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()'],
];

function buildContentSecurityPolicy(nonce: string): string {
  // Relaxed for modern Web3, Framer Motion, React Three Fiber, and Vercel Live
  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    "'unsafe-eval'",
    "https://vercel.live",
    "https://*.vercel-scripts.com"
  ].join(' ');

  const connectSrc = [
    "'self'",
    "https://*",
    "wss://*",
    "ws://*",
    "http://localhost:*",
    "http://127.0.0.1:*"
  ].join(' ');

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "frame-src 'self' https://vercel.live",
    "form-action 'self'",
    "img-src 'self' data: blob: https://*",
    "font-src 'self' data: https://*",
    "style-src 'self' 'unsafe-inline' https://*",
    `script-src ${scriptSrc}`,
    `connect-src ${connectSrc}`,
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
    "media-src 'self' blob: data: https://*",
    "manifest-src 'self'",
    "upgrade-insecure-requests",
  ].join('; ');
}

function withSecurityHeaders(response: NextResponse, nonce: string): NextResponse {
  for (const [name, value] of SECURITY_HEADERS) {
    response.headers.set(name, value);
  }
  response.headers.set('x-nonce', nonce);

  const cspHeader = process.env.CSP_REPORT_ONLY === 'true'
    ? 'Content-Security-Policy-Report-Only'
    : 'Content-Security-Policy';
  response.headers.set(cspHeader, buildContentSecurityPolicy(nonce));

  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const nonce = crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  const nextInit = { request: { headers: requestHeaders } };

  // Skip API routes, Next.js internals, and static/public assets.
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname === '/favicon.ico' ||
    pathname === '/icon.svg' ||
    pathname.startsWith('/apple-icon') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    /\.\w{2,5}$/.test(pathname)
  ) {
    return withSecurityHeaders(NextResponse.next(nextInit), nonce);
  }

  // Check if pathname already has a valid locale prefix.
  const pathnameLocale = locales.find(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameLocale) {
    if (pathname === `/${pathnameLocale}` || pathname === `/${pathnameLocale}/`) {
      const url = request.nextUrl.clone();
      url.pathname = `/${pathnameLocale}/simulate`;
      return withSecurityHeaders(NextResponse.redirect(url), nonce);
    }
    return withSecurityHeaders(NextResponse.next(nextInit), nonce);
  }

  // Check cookie first (set when user manually switches locale).
  const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value;
  const savedLocale = cookieLocale && locales.includes(cookieLocale) ? cookieLocale : null;

  // Fall back to Accept-Language header detection.
  const acceptLang = request.headers.get('accept-language') ?? '';
  const preferred = acceptLang
    .split(',')
    .map((part) => part.split(';')[0].trim().substring(0, 2).toLowerCase())
    .find((lang) => locales.includes(lang));

  const locale = savedLocale ?? preferred ?? defaultLocale;

  // Redirect to locale-prefixed path or default simulate route.
  const url = request.nextUrl.clone();
  if (pathname === '/' || pathname === '') {
    url.pathname = `/${locale}/simulate`;
  } else {
    url.pathname = `/${locale}${pathname}`;
  }
  return withSecurityHeaders(NextResponse.redirect(url), nonce);
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon\\.ico|icon\\.svg|apple-icon|robots\\.txt|sitemap\\.xml).*)',
  ],
};
