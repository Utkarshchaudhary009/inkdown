## 2025-02-18 - SearchOverlay Icon Buttons Missing Accessibility Context
**Learning:** Found multiple icon-only buttons (`handlePrev`, `handleNext`, `Close`) in the `SearchOverlay` component lacking any accessibility markup or distinct keyboard focus indicators.
**Action:** Applied `aria-label` and `title` attributes for screen readers and tooltips, alongside standard Shadcn `focus-visible` classes to ensure visible focus states, improving accessibility without altering visual design.
