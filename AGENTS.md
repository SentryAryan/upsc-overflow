# Agent rules

## UI controls: use shadcn/ui, not native browser controls

Use the shadcn/ui components in `components/ui/` (Select, Checkbox, Dialog,
Button, Input, Switch, RadioGroup, Textarea, Label, etc.) instead of:

- native `<select>` elements,
- native `<input type="checkbox">` / `<input type="radio">`,
- browser `alert()` / `confirm()` dialogs,
- hand-styled native `<button>` elements where a shadcn `Button` variant fits.

Native controls ignore the design system (they do not follow light/dark
theme tokens) and give an inconsistent look and feel. Confirmations must use
the shadcn `Dialog` in `components/ui/dialog.tsx`, never `window.confirm`.

Documented exceptions (note them in the change description when you rely on
one):

- file inputs and other elements rendered inside ai-elements primitives
  (e.g. `PromptInput` attachments in `components/ai-elements/`),
- elements rendered inside shadcn/ui primitives themselves
  (`components/ui/*`),
- hidden/third-party widgets that expose no shadcn equivalent
  (e.g. TinyMCE editor, Clerk widgets).

Verification grep (run before finishing any UI change):

```sh
grep -rn '<select\|type="checkbox"\|type="radio"\|window.confirm\|[^a-zA-Z]alert(' \
  app components lib --include='*.tsx' --include='*.ts' \
  | grep -v 'components/ui/' | grep -v 'components/ai-elements/'
```

Any hit outside the documented exceptions must be replaced or justified in
the task report. See also the conventions section of `GEMINI.md`.
