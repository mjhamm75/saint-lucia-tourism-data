# Session cookie through a Next.js proxy, not JWT

The browser only talks to the Next.js app, which forwards `/api/*` to Spring Boot using `rewrites`. Because the browser sees a single origin, we use Spring Security's ordinary session cookie and CSRF protection, with no CORS setup. We chose this over JWT because tokens kept in browser storage are easier to steal and harder to revoke, and the proxy removes the cross-origin problem that usually drives people to JWT.
