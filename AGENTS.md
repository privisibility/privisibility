# AGENTS.md

Privisibility is a WXT browser extension for Chrome and Firefox. Its content script masks PII on every page it runs on, using regex or literal rules that the user manages in a React popup. Pages are masked locally, and the extension promises not to collect any data.

## Privacy and capability boundaries

- Never send page content, rules, or any other user data off the device. Store data only in extension storage. The Firefox manifest says no data is collected, and that promise is the product.
- Ask before you add a manifest permission, a host permission, a remote request, or a third-party script. Each one widens what the extension can reach, changes store review, and can break the no-data-collection promise. Check the `manifest` block in the WXT config for the current set.
- Masking changes only what the page displays. Do not let it reach form controls, `contenteditable` regions, or script and style content. Rewriting those would corrupt what the user types or submits, or break the page.

## Masking contract

- Masking must be idempotent: masking text a second time must not change it. The content script watches its own DOM writes and masks them again. A rule whose replacement can match a pattern again will loop forever or keep growing the text. Check this whenever you add or change a default rule or the replacement logic.
- If a user rule has an invalid pattern, skip that rule silently and keep applying the others. Users can write any regex, so one bad rule must never stop the rest of the masking.
- When masking is turned off or the rules change, already-loaded pages must follow without a reload. The content script subscribes to storage changes. Keep that subscription and its cleanup when the script is invalidated.

## Persisted data and compatibility

- Treat the storage keys and the rule shape as a persisted user-data format. Renaming a key or changing a field without a migration silently wipes the rules of existing users. Search for `defineItem` and `MaskingRule` to find every site.
- A rule-file export from any earlier version must still import. When you change the rule type, update the import validator in the popup to match. When you remove or rename a field, accept the old shape on import.
- Changes to the default rules reach only users who have never saved rules, because the defaults are just the storage fallback. If an improved default must reach existing users, you need a migration, so say so.

## Tooling and conventions

- Use Bun as the package manager, because CI installs and builds with Bun. Add dependencies with exact versions (`bun add --exact`), to match the pinned versions in `package.json`.
- Add or update files under `components/ui/` with the shadcn CLI (`bunx shadcn add <component>`). Do not hand-write them. Biome deliberately skips that directory because the files are vendored. Put styling changes at the call site through `className` and `cn`.
- Use the WXT `browser` global, not `chrome.*`. The same source must build for both Chrome and Firefox.

## Verification

- Run `bun install` first. Its `postinstall` runs `wxt prepare`, which generates the `.wxt/` types. Without them, `tsconfig.json` cannot resolve its base config and `bun run compile` fails.
- For any code change, run `bun run lint` and `bun run compile`. To apply Biome's safe fixes, run `bunx biome check --write`.
- If you touch the WXT config, the manifest, dependencies, or anything browser-specific, also run `bun run build` and `bun run build:firefox`.
- The repository has no automated tests. For changes to masking or the popup, check by hand with `bun run dev` (or `bun run dev:firefox`). That opens a browser with the extension loaded, where you can try a page that contains matching text and an input field.
- In your handoff, name every check you could not run and say why.

## Release and Git

- The release workflow submits to the Chrome and Firefox stores on every push to `main`. Pushing to `main` means publishing, so do not push or commit without explicit authorization.
- For any change that will ship, bump `version` in `package.json`. The stores reject a version that was already uploaded, and the popup shows this version to users.
