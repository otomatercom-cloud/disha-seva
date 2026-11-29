/** Staff-edited links: allow only site paths and http(s)/mailto/tel; anything else falls back. */
export function safeHref(value: string | undefined, fallback: string): string {
  const v = (value ?? "").trim();
  if (/^\/(?!\/)[^\s]*$/.test(v) || /^(https?:\/\/|mailto:|tel:)\S+$/i.test(v)) return v;
  return fallback;
}
export const isExternal = (h: string) => /^(https?:|mailto:|tel:)/i.test(h);
