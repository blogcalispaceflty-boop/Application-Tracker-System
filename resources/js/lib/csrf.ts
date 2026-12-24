/**
 * Build the right CSRF header for Laravel `fetch()` calls.
 *
 * Laravel expects `X-CSRF-TOKEN` to hold the raw (unencrypted) session token
 * from a `<meta name="csrf-token">` tag, and `X-XSRF-TOKEN` to hold the
 * URL-decoded encrypted `XSRF-TOKEN` cookie. Sending the encrypted cookie in
 * `X-CSRF-TOKEN` causes a 419 mismatch because Laravel checks `X-CSRF-TOKEN`
 * first.
 */
export function getCsrfHeaders(): Record<string, string> {
    if (typeof document === 'undefined') {
        return {};
    }

    const meta = document.querySelector<HTMLMetaElement>(
        'meta[name="csrf-token"]',
    );
    if (meta?.content) {
        return { 'X-CSRF-TOKEN': meta.content };
    }

    const cookieMatch = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    if (cookieMatch) {
        return { 'X-XSRF-TOKEN': decodeURIComponent(cookieMatch[1]) };
    }

    return {};
}

