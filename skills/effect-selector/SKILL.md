---
name: effect-selector
description: Reuse the user's OpenFilm Visual Effect Selector presets and personal aesthetic library. Use whenever the user sends shorthand effect codes like "字幕S02，转场T03，镜头C01，力度2" or asks to apply saved presets without regenerating animation code.
---

# OpenFilm Effect Selector Preset Workflow

When the user specifies effect codes (such as `字幕S02，转场T03，镜头C01，力度2。`), do **NOT** rewrite animation code from scratch. Instead:

1. Read `profile/aesthetic-library.json` to load the user's saved parameter presets, favorite effects, and style preferences.
2. Parse the command with `engine/command-parser.js` (`parseEffectCommand(command, profile.savedPresets)`), which resolves every code (`S01`–`S05`, `C01`–`C05`, `T01`–`T05`, `V01`–`V05`, `I01`–`I05`, `A01`–`A05`, and any future registered presets up to 200+) against `effects-registry/index.js`.
3. Apply the resolved effects directly to the target OpenFilm project via `engine/openfilm-compiler.js` (`applyEffectsToOpenFilmProject`), which reuses `engine/effect-runtime.js` for deterministic `window.film` pages and generates valid OpenFilm Protocol 0.1 `film.html` `@keyframes`, `data-link` dissolves, and `overrides`.
4. Verify rendered frames with `npx -y openfilm@latest film look`.

## Quick CLI Invocation

```bash
node -e '
import("./engine/command-parser.js").then(async ({ parseEffectCommand }) => {
  const fs = await import("node:fs");
  const { applyEffectsToOpenFilmProject } = await import("./engine/openfilm-compiler.js");
  const profile = JSON.parse(fs.readFileSync("./profile/aesthetic-library.json", "utf8"));
  const parsed = parseEffectCommand(process.argv[1], profile.savedPresets);
  const res = applyEffectsToOpenFilmProject({ projectDir: "./project", engineDir: "./engine", effects: parsed.items });
  console.log(res.manifest.notes.join("\n"));
});
' "字幕S02，转场T03，镜头C01，力度2。"
```
