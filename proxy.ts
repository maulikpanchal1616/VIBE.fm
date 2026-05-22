import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Edge Proxy for rate limiting and session routing (Next.js 16 compatible).
 */
export async function proxy(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';
  const path = request.nextUrl.pathname;

  // 1. Edge-Compatible Rate Limiting (Using Upstash Redis or memory registers if available)
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken && path.startsWith('/api/')) {
    try {
      const redisKey = `ratelimit:${ip}:${path.split('/')[2] || 'general'}`;
      const timeWindow = 60; // 60 seconds
      const maxRequests = path.includes('/auth/') ? 5 : 60; // tighter restrictions for auth redirects

      const redisRes = await fetch(`${upstashUrl}/pipeline`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${upstashToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify([
          ['INCR', redisKey],
          ['EXPIRE', redisKey, timeWindow]
        ])
      });

      if (redisRes.ok) {
        const pipelineData = await redisRes.json();
        const currentRequestCount = pipelineData[0]?.result || 1;

        if (currentRequestCount > maxRequests) {
          console.warn(`[Edge Rate Limit] IP: ${ip} throttled on route: ${path}`);
          return new NextResponse(
            JSON.stringify({ error: 'Too Many Requests', details: 'Edge rate limit exceeded. Please retry later.' }),
            {
              status: 429,
              headers: { 'Content-Type': 'application/json', 'Retry-After': '60' }
            }
          );
        }
      }
    } catch (err) {
      console.error('[Edge Rate Limit Error] Bypassing Upstash down-link: ', err);
    }
  }

  // 2. Client Routing & Session Validations
  // Redirect unauthenticated dashboard visitors back to landing pages
  if (path.startsWith('/dashboard')) {
    const sessionUserId = request.cookies.get('vibe_session_user_id')?.value;
    if (!sessionUserId) {
      console.warn(`[Proxy Redirect] Unauthenticated request for ${path}. Routing to landing page.`);
      
      const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
      return NextResponse.redirect(new URL('/', siteUrl));
    }
  }

  return NextResponse.next();
}

// Map edge routes to optimize execution contexts
export const config = {
  matcher: ['/dashboard/:path*', '/api/stats/:path*', '/api/auth/:path*']
};
