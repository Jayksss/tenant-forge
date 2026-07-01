export function jsonFieldToString(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return JSON.stringify(value);
}

export function toJsonField(value: string): object {
  return JSON.parse(value) as object;
}
