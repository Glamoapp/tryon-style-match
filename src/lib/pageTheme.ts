/** Preserve the original storefront and every mirror/try-on experience. */
export function pageTheme(pathname: string): "classic" | "beauty" {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (["/", "/home", "/shop"].includes(path)) return "classic";
  if (["/mirror", "/tryon"].some(prefix => path === prefix || path.startsWith(`${prefix}/`))) return "classic";
  return "beauty";
}