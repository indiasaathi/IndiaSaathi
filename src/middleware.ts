import { defineMiddleware } from 'astro:middleware';
import { KEYSTATIC_CLOUD_PROJECT } from '../keystatic.project.mjs';

// On the live site the admin only works through Keystatic Cloud. Until a cloud project is
// configured, keep /keystatic closed there instead of falling back to local-file mode, which
// can't save anything on Vercel.
export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  const isAdminRoute = pathname.startsWith('/keystatic') || pathname.startsWith('/api/keystatic');

  if (isAdminRoute && import.meta.env.PROD && KEYSTATIC_CLOUD_PROJECT === '') {
    return new Response(
      '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">' +
        '<title>Admin not enabled</title>' +
        '<body style="font-family:system-ui,sans-serif;padding:3rem;color:#0d2b45">' +
        '<h1 style="font-size:1.3rem">Admin panel not enabled yet</h1>' +
        '<p>The India Saathi admin panel will be available here once it has been connected.</p>',
      {
        status: 503,
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' },
      },
    );
  }

  const response = await next();
  if (isAdminRoute) response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
});
