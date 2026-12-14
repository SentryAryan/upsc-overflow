import React from 'react'

function SettingsPage() {
  // ARY-181: /settings is currently a stub (returns only <div>page</div>).
  // Restyled honestly in the shared chrome as a dashed stub card — no settings
  // UI invented. The full Settings design lives in
  // design-system/screens/future-concepts/ (future-settings), not built here.
  return (
    <div className="container flex flex-col items-center justify-center pt-12 md:pt-0 px-4 min-h-[60vh] w-full mx-auto">
      <div className="w-full max-w-3xl px-4">
        <div className="grid place-items-center border border-dashed border-border bg-card text-muted-foreground rounded-lg shadow-[var(--shadow-mode)] p-6 min-h-[220px]">
          <div className="text-center">
            <div className="font-display text-5xl text-foreground">page</div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] mt-2">
              app/settings/page.tsx → return (&lt;div&gt;page&lt;/div&gt;)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage
