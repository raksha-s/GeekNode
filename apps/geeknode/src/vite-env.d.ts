/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Client-safe env vars only. Anthropic key is server-side (Edge) — never exposed here.
  readonly VITE_APP_NAME?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
