## 2025-02-28 - Streamdown Components in Virtuoso
**Learning:** Defining Streamdown components prop inline inside Virtuoso's itemContent render prop causes massive React remount overhead because it recreates new component references on every scroll event.
**Action:** Extract custom component mappings to the file scope outside the functional component when rendering Streamdown inside virtualization lists to maintain stable component identity.
