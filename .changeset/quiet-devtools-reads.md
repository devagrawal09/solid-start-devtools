---
'@solidjs/start-devtools': patch
---

The devtools' own reads of the app no longer report `STRICT_READ_UNTRACKED` warnings about node fields such as `_flags`, `_time` and `_subs`. With a store in the app, a devtools read inside a strict-read scope of the app, such as an effect callback, made the runtime report each field read as the app's. The graph walk, the tree walk and the dev-hook listeners now read the app untracked.
