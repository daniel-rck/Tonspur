/// <reference lib="webworker" />
import { registerAppShell } from "./base.ts";

// Precache, offline navigation and prompt-based updates (owned: base.ts).
// The app has no handlers of its own.
registerAppShell();
