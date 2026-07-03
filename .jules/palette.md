## 2025-02-20 - Search Overlay Accessibility
**Learning:** The custom search overlay in the reader lacked proper ARIA labels for icon-only buttons (Next, Prev, Close) and explicit focus states for keyboard users.
**Action:** Always verify that interactive icon elements have `aria-label`, `title`, and clear `focus-visible` styling using existing Tailwind ring utilities (`focus-visible:ring-2 focus-visible:ring-primary`) when creating or modifying custom floating UI components.
