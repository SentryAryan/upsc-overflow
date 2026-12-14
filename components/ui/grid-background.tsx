"use client"


export function GridBackground() {
  // ARY-181: flat shared Editorial background in both scopes (no accent radial
  // glow, which recoloured Arena routes blue). Variant value lives in the
  // [data-design] tokens on ThemeWrapper; this layer just paints --background.
  return (
    <div
      className="fixed inset-0 z-[-10] pointer-events-none bg-background"
      aria-hidden="true"
    />
  )
}
