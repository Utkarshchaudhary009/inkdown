## 2025-02-23 - [Virtuoso Streamdown List Rendering Optimization]
**Learning:** Defining inline functional components in the `components` map passed to `<Streamdown>` inside `<Virtuoso>`'s `itemContent` causes massive DOM remount overhead because it recreates component identities on every re-render.
**Action:** Always define component mappings (like custom renderers) at the file scope (completely outside the component function body) to maintain stable component identities.
