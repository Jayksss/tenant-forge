/**
 * API Route용 동일 출처 검사.
 * Server Action은 Next.js가 Origin 검증을 수행하므로 주로 REST API에 사용.
 */
export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    // GET·일부 클라이언트는 Origin 없음 — mutation은 Origin 필수로 별도 처리
    return true;
  }

  const host = request.headers.get("host");
  if (!host) return false;

  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export function requireSameOriginForMutation(request: Request): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }
  return verifySameOrigin(request);
}
