import { NextRequest, NextResponse } from 'next/server';
export function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname;
  if (/^\/(fr|ar)(\/|$)/.test(p)) return;
  const pref = req.cookies.get('tv_lang')?.value === 'ar' ? 'ar' : 'fr';
  const url = req.nextUrl.clone(); url.pathname = '/' + pref + (p === '/' ? '' : p);
  return NextResponse.redirect(url);
}
export const config = { matcher: ['/((?!_next|api|admin|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)'] };
