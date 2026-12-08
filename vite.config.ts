import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // OPENAI_API_KEY has no VITE_ prefix, so it stays on the Node side and is
  // added to proxied requests here. It never reaches the browser bundle.
  const openAiKey = env.OPENAI_API_KEY?.trim() ?? '';
  const llmTarget = openAiKey
    ? env.LLM_TARGET_URL || 'https://api.openai.com'
    : env.FREELLMAPI_URL || 'http://localhost:3001';

  return {
    // Relative base keeps the build portable: Vercel, Netlify, GitHub Pages,
    // or even opening `dist/index.html` from disk all work.
    base: './',
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    plugins: [
      {
        name: 'llm-proxy-log',
        configureServer() {
          // Never log the key itself, only whether it is set.
          console.log(`[llm proxy] /llm -> ${llmTarget} (OpenAI key: ${openAiKey ? 'set' : 'not set'})`);
        },
      },
    ],
    server: {
      port: 5173,
      open: false,
      proxy: {
        // Optional AI track: lets the browser reach a local OpenAI-compatible
        // gateway (FreeLLMAPI) without CORS. The base game never calls it.
        // Set FREELLMAPI_URL in `.env.local` to point at your gateway, or set
        // OPENAI_API_KEY to talk to OpenAI (key added server-side below).
        '/llm': {
          target: llmTarget,
          changeOrigin: true,
          ...(openAiKey ? { headers: { Authorization: `Bearer ${openAiKey}` } } : {}),
          rewrite: (path) => path.replace(/^\/llm/, ''),
        },
      },
    },
    build: {
      target: 'es2022',
      assetsInlineLimit: 0,
    },
  };
});
