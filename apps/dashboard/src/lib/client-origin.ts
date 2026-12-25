/**
 * Quién está detrás de una llamada que el dashboard reenvía a Laravel.
 *
 * Laravel ve como origen al servidor del dashboard, no al navegador. Para que el
 * registro de actividad guarde la IP y el navegador reales, se reenvían aquí.
 * Laravel solo acepta `X-Forwarded-For` desde la red interna (trustProxies).
 */
export function clientOriginHeaders(request: Request): Record<string, string> {
  const headers: Record<string, string> = {};
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip");
  const userAgent = request.headers.get("user-agent");

  if (ip) headers["x-forwarded-for"] = ip;
  if (userAgent) headers["user-agent"] = userAgent;

  return headers;
}
