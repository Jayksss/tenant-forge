export function parseDbId(id: string): bigint | null {
  const s = id.trim();
  if (!/^\d+$/.test(s)) return null;
  return BigInt(s);
}

export function formatDbId(id: bigint): string {
  return id.toString();
}

export function parseOptionalDbId(id?: string | null): bigint | null {
  if (id == null || id === "") return null;
  return parseDbId(id);
}
