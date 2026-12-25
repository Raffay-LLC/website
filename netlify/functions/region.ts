/**
 * GET /api/region returns the visitor's country code, which Netlify derives
 * from the request. The page uses it to show the cookie banner only where
 * consent is required. Nothing is stored.
 */
export const config = { path: '/api/region' }

export default function handler(_req: Request, context: { geo?: { country?: { code?: string } } }): Response {
  return Response.json(
    { country: context.geo?.country?.code ?? null },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
