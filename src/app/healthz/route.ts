/** Liveness probe for Docker / Kubernetes. Reveals nothing about the system. */
export function GET(): Response {
  return Response.json({ status: 'ok' }, { headers: { 'cache-control': 'no-store' } });
}
