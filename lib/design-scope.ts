/** Mix design scopes (ARY-179): B Arena for practice, A Editorial everywhere else. */
export const ARENA_SEGMENTS = ["practice", "test", "aiTest", "allTests"] as const;

export function designForPathname(pathname: string | null | undefined): "arena" | "editorial" {
  const first = (pathname ?? "/").split("/").filter(Boolean)[0] ?? "";
  return (ARENA_SEGMENTS as readonly string[]).includes(first) ? "arena" : "editorial";
}
