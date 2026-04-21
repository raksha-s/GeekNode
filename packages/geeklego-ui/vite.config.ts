/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import autoprefixer from 'autoprefixer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon

// ─── Token validator ──────────────────────────────────────────────────────────
// Checks that every var(--name) reference has a --name: declaration in the file.
function validateCssTokens(css: string): { definedCount: number; broken: Array<{ name: string; line: number }> } {
  const defined = new Set<string>();
  const defineRegex = /--([\w-]+)\s*:/g;
  let match: RegExpExecArray | null;
  while ((match = defineRegex.exec(css)) !== null) defined.add(match[1]);

  const broken: Array<{ name: string; line: number }> = [];
  const reported = new Set<string>();
  css.split('\n').forEach((line, i) => {
    const varRegex = /var\(--([\w-]+)\)/g;
    let m: RegExpExecArray | null;
    while ((m = varRegex.exec(line)) !== null) {
      const name = m[1];
      if (!defined.has(name) && !reported.has(name)) {
        broken.push({ name, line: i + 1 });
        reported.add(name);
      }
    }
  });
  return { definedCount: defined.size, broken };
}

// ─── CSS → Tokens parser ──────────────────────────────────────────────────────
// Reverse of cssGenerator.ts — reads geeklego.css back into GeeklegoTokens JSON.
function parseTokensFromCss(css: string) {
  const COMPONENT_MARKER = '/* \u2500\u2500\u2500 GENERATED COMPONENT TOKENS';
  const markerIdx = css.indexOf(COMPONENT_MARKER);
  const baseCss = markerIdx !== -1 ? css.slice(0, markerIdx) : css;

  // Extract the content between the opening { and matching closing } for a selector
  function extractBlock(src: string, selector: string): string {
    const idx = src.indexOf(selector);
    if (idx === -1) return '';
    const openBrace = src.indexOf('{', idx);
    if (openBrace === -1) return '';
    let depth = 1;
    let i = openBrace + 1;
    while (i < src.length && depth > 0) {
      if (src[i] === '{') depth++;
      else if (src[i] === '}') depth--;
      i++;
    }
    return src.slice(openBrace + 1, i - 1);
  }

  // Parse all --name: value; declarations from a block (handles multi-line values)
  function parseVars(block: string): Map<string, string> {
    const map = new Map<string, string>();
    const regex = /--([\w-]+)\s*:\s*([^;]+);/g;
    let match;
    while ((match = regex.exec(block)) !== null) {
      map.set(match[1], match[2].replace(/\n\s*/g, ' ').trim());
    }
    return map;
  }

  function parsePrimitives(vars: Map<string, string>) {
    const colors: Record<string, Record<string, string>> = {};
    const fontFamily: Record<string, string> = {};
    const fontSize: Record<string, string> = {};
    const fontWeight: Record<string, number> = {};
    const lineHeight: Record<string, string> = {};
    const letterSpacing: Record<string, string> = {};
    const spacing: Record<string, string> = {};
    const radius: Record<string, string> = {};
    const borderWidth: Record<string, string> = {};
    const opacity: Record<string, number> = {};
    const zIndex: Record<string, number> = {};
    const duration: Record<string, string> = {};
    const easing: Record<string, string> = {};
    const sizeComponent: Record<string, string> = {};
    const sizeIcon: Record<string, string> = {};
    const sizeAvatar: Record<string, string> = {};
    const shadowColors: Record<string, string> = {};

    for (const [name, value] of vars) {
      if (name.startsWith('font-family-'))       fontFamily[name.slice(12)] = value;
      else if (name.startsWith('font-size-'))    fontSize[name.slice(10)] = value;
      else if (name.startsWith('font-weight-'))  fontWeight[name.slice(12)] = parseFloat(value) || 0;
      else if (name.startsWith('line-height-'))  lineHeight[name.slice(12)] = value;
      else if (name.startsWith('letter-spacing-')) letterSpacing[name.slice(15)] = value;
      else if (name.startsWith('shadow-color-')) shadowColors[name.slice(13)] = value;
      else if (name.startsWith('size-component-')) sizeComponent[name.slice(15)] = value;
      else if (name.startsWith('size-icon-'))    sizeIcon[name.slice(10)] = value;
      else if (name.startsWith('size-avatar-'))  sizeAvatar[name.slice(12)] = value;
      else if (name.startsWith('border-width-')) borderWidth[name.slice(13)] = value;
      else if (name.startsWith('spacing-'))      spacing[name.slice(8)] = value;
      else if (name.startsWith('radius-'))       radius[name.slice(7)] = value;
      else if (name.startsWith('opacity-'))      opacity[name.slice(8)] = parseFloat(value);
      else if (name.startsWith('z-index-'))      zIndex[name.slice(8)] = parseInt(value);
      else if (name.startsWith('duration-'))     duration[name.slice(9)] = value;
      else if (name.startsWith('ease-'))         easing[name.slice(5)] = value;
      else if (name.startsWith('color-')) {
        const rest = name.slice(6);
        const lastDash = rest.lastIndexOf('-');
        if (lastDash > 0) {
          const family = rest.slice(0, lastDash);
          const shade = rest.slice(lastDash + 1);
          if (!colors[family]) colors[family] = {};
          colors[family][shade] = value;
        }
      }
    }
    const breakpoints: Record<string, string> = {};
    for (const [name, value] of vars) {
      if (name.startsWith('breakpoint-')) breakpoints[name.slice(11)] = value;
    }
    return { colors, fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, spacing, radius, borderWidth, opacity, zIndex, duration, easing, sizeComponent, sizeIcon, sizeAvatar, shadowColors, breakpoints };
  }

  function parseSemantic(vars: Map<string, string>) {
    const bg: Record<string, string> = {};
    const surface: Record<string, string> = {};
    const text: Record<string, string> = {};
    const border: Record<string, string> = {};
    const action: Record<string, string> = {};
    const status: Record<string, string> = {};
    const state: Record<string, string> = {};
    const dataSeries: Record<string, string> = {};
    const shadows: Record<string, string> = {};
    const elevationOpacity: Record<string, number> = {};
    const spacingComponent: Record<string, string> = {};
    const spacingLayout: Record<string, string> = {};
    const sizeComponent: Record<string, string> = {};
    const radiusComponent: Record<string, string> = {};
    const motion: Record<string, string> = {};
    const layer: Record<string, string> = {};
    const borders: Record<string, string> = {};

    for (const [name, value] of vars) {
      if (name.startsWith('color-bg-'))            bg[name.slice(9)] = value;
      else if (name.startsWith('color-surface-'))       surface[name.slice(14)] = value;
      else if (name.startsWith('color-text-'))          text[name.slice(11)] = value;
      else if (name.startsWith('color-border-'))        border[name.slice(13)] = value;
      else if (name.startsWith('color-action-'))        action[name.slice(13)] = value;
      else if (name.startsWith('color-status-'))        status[name.slice(13)] = value;
      else if (name.startsWith('color-state-'))         state[name.slice(12)] = value;
      else if (name.startsWith('color-data-series-')) dataSeries[name.slice(18)] = value;
      else if (name.startsWith('shadow-'))          shadows[name.slice(7)] = value;
      else if (name.startsWith('elevation-') && name.endsWith('-opacity'))
        elevationOpacity[name.slice(10, -8)] = parseFloat(value);
      else if (name.startsWith('spacing-component-')) spacingComponent[name.slice(18)] = value;
      else if (name.startsWith('spacing-layout-'))    spacingLayout[name.slice(15)] = value;
      else if (name.startsWith('size-component-'))    sizeComponent[name.slice(15)] = value;
      else if (name.startsWith('radius-component-'))  radiusComponent[name.slice(17)] = value;
      else if (name.startsWith('layer-'))             layer[name.slice(6)] = value;
      else if (name.startsWith('border-'))            borders[name.slice(7)] = value;
      else if (name.startsWith('duration-') || name.startsWith('ease-'))
        motion[name] = value;
    }
    return { bg, surface, text, border, action, status, state, dataSeries, shadows, elevationOpacity, spacingComponent, spacingLayout, sizeComponent, radiusComponent, motion, layer, borders };
  }

  function parseTypography(src: string) {
    const classes: any[] = [];
    const classRegex = /\.(text-[\w-]+)\s*\{([^}]+)\}/g;
    let match;
    while ((match = classRegex.exec(src)) !== null) {
      const name = match[1];
      const body = match[2];
      const get = (prop: string) => {
        const m = new RegExp(`${prop}\\s*:\\s*([^;\\n]+)`).exec(body);
        return m ? m[1].trim() : '';
      };
      const fontSize = get('font-size');
      const fontFamily = get('font-family');
      if (!fontSize && !fontFamily) continue; // skip utility classes (e.g. .text-primary)
      if (name.endsWith('-responsive')) continue; // skip system-generated responsive variants
      const textTransform = get('text-transform');
      classes.push({
        name,
        fontFamily: fontFamily || 'var(--font-family-sans)',
        fontSize,
        fontWeight: get('font-weight'),
        lineHeight: get('line-height'),
        letterSpacing: get('letter-spacing'),
        ...(textTransform ? { textTransform } : {}),
      });
    }
    return classes;
  }

  // Parse @media (max-width: *) blocks for responsive layout spacing overrides
  function parseResponsiveOverrides(src: string) {
    const overrides: Array<{ maxWidth: string; spacingLayout?: Record<string, string> }> = [];
    const RESPONSIVE_MARKER = 'RESPONSIVE TOKEN OVERRIDES';
    const markerPos = src.indexOf(RESPONSIVE_MARKER);
    if (markerPos === -1) return overrides;
    const responsiveSection = src.slice(markerPos);
    const mediaRegex = /@media\s*\(max-width:\s*([^)]+)\)\s*\{/g;
    let mediaMatch;
    while ((mediaMatch = mediaRegex.exec(responsiveSection)) !== null) {
      const maxWidth = mediaMatch[1].trim();
      const startIdx = mediaMatch.index + mediaMatch[0].length;
      let depth = 1;
      let i = startIdx;
      while (i < responsiveSection.length && depth > 0) {
        if (responsiveSection[i] === '{') depth++;
        else if (responsiveSection[i] === '}') depth--;
        i++;
      }
      const mediaBody = responsiveSection.slice(startIdx, i - 1);
      const spacingLayout: Record<string, string> = {};
      const varRegex = /--spacing-layout-([\w-]+)\s*:\s*([^;]+);/g;
      let varMatch;
      while ((varMatch = varRegex.exec(mediaBody)) !== null) {
        spacingLayout[varMatch[1]] = varMatch[2].trim();
      }
      if (Object.keys(spacingLayout).length > 0) {
        overrides.push({ maxWidth, spacingLayout });
      }
    }
    return overrides;
  }

  const themeVars = parseVars(extractBlock(baseCss, '@theme'));
  const rootVars  = parseVars(extractBlock(baseCss, ':root,'));
  const darkVars  = parseVars(extractBlock(baseCss, '[data-theme="dark"]'));

  // ── Cross-browser: read canonical color-mix() shadows from @supports block ──
  // The @supports block contains the original color-mix() shadow values.
  // The base :root block has rgba() fallbacks. We want the color-mix() originals
  // so the round-trip preserves the dynamic values.
  const SUPPORTS_MARKER = '@supports (color: color-mix(in srgb, red 50%, blue))';
  const supportsIdx = baseCss.indexOf(SUPPORTS_MARKER);
  if (supportsIdx !== -1) {
    const supportsBlock = extractBlock(baseCss, SUPPORTS_MARKER);
    // Extract :root shadows from inside @supports
    const supportsRootBlock = extractBlock(supportsBlock, ':root,');
    if (supportsRootBlock) {
      const supportsRootVars = parseVars(supportsRootBlock);
      for (const [name, value] of supportsRootVars) {
        if (name.startsWith('shadow-')) {
          rootVars.set(name, value);
        }
      }
    }
    // Extract dark mode shadows from inside @supports
    const supportsDarkBlock = extractBlock(supportsBlock, '[data-theme="dark"]');
    if (supportsDarkBlock) {
      const supportsDarkVars = parseVars(supportsDarkBlock);
      for (const [name, value] of supportsDarkVars) {
        if (name.startsWith('shadow-')) {
          darkVars.set(name, value);
        }
      }
    }
  }

  return {
    primitives: parsePrimitives(themeVars),
    semantics: {
      light: parseSemantic(rootVars),
      dark:  parseSemantic(darkVars),
    },
    typographyClasses: parseTypography(baseCss),
    responsiveOverrides: parseResponsiveOverrides(baseCss),
  };
}

function tokenSavePlugin() {
  const COMPONENT_TOKENS_MARKER = '/* \u2500\u2500\u2500 GENERATED COMPONENT TOKENS'

  // Serialise all file writes through a single promise chain to prevent
  // read-modify-write races when two saves arrive concurrently.
  let writeQueue: Promise<void> = Promise.resolve();

  function extractComponentTokens(filePath: string): string {
    if (!fs.existsSync(filePath)) return '';
    const content = fs.readFileSync(filePath, 'utf-8');
    const markerIndex = content.indexOf(COMPONENT_TOKENS_MARKER);
    return markerIndex !== -1 ? content.slice(markerIndex) : '';
  }

  function appendComponentTokens(css: string, tokens: string): string {
    if (!tokens) return css;
    return css.trimEnd() + '\n\n' + tokens;
  }

  // Timestamp of last app-initiated save — used to suppress the file-watcher echo
  let lastAppSaveTime = 0;

  return {
    name: 'token-save',
    configureServer(server: any) {
      const cssPath = path.resolve(__dirname, 'design-system/geeklego.css');

      // ── File watcher: notify the browser when geeklego.css changes externally ──
      server.watcher.add(cssPath);
      server.watcher.on('change', (file: string) => {
        if (path.resolve(file) !== cssPath) return;
        // Suppress echo when the app itself just saved the file
        if (Date.now() - lastAppSaveTime < 800) return;
        server.ws.send({ type: 'custom', event: 'geeklego:tokens-updated', data: {} });
      });

      // ── GET /api/load-tokens — parse geeklego.css → GeeklegoTokens JSON ──────
      server.middlewares.use('/api/load-tokens', (req: any, res: any) => {
        if (req.method !== 'GET') { res.statusCode = 405; res.end(); return; }
        try {
          const css = fs.readFileSync(cssPath, 'utf-8');
          const tokens = parseTokensFromCss(css);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, tokens }));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ success: false, error: String(err) }));
        }
      });

      server.middlewares.use('/api/save-tokens', (req: any, res: any) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        let body = '';
        req.on('data', (chunk: Buffer) => {
          body += chunk.toString();
        });
        req.on('end', () => {
          writeQueue = writeQueue.then(() => {
            try {
              const backupPath = path.resolve(__dirname, 'design-system/geeklego.default.css');
              if (!fs.existsSync(backupPath) && fs.existsSync(cssPath)) {
                fs.copyFileSync(cssPath, backupPath);
              }
              const componentTokens = extractComponentTokens(cssPath);
              lastAppSaveTime = Date.now();
              fs.writeFileSync(cssPath, appendComponentTokens(body, componentTokens), 'utf-8');
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true }));
            } catch (err) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: String(err) }));
            }
          });
        });
      });
      server.middlewares.use('/api/component-tokens', (req: any, res: any) => {
        if (req.method !== 'GET') {
          res.statusCode = 405;
          res.end();
          return;
        }
        const componentCss = extractComponentTokens(cssPath);
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ success: true, css: componentCss }));
      });
      server.middlewares.use('/api/save-component-tokens', (req: any, res: any) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        let body = '';
        req.on('data', (chunk: Buffer) => {
          body += chunk.toString();
        });
        req.on('end', () => {
          writeQueue = writeQueue.then(() => {
            try {
              if (!fs.existsSync(cssPath)) {
                res.statusCode = 404;
                res.end(JSON.stringify({ error: 'CSS file not found' }));
                return;
              }
              const content = fs.readFileSync(cssPath, 'utf-8');
              const markerIndex = content.indexOf(COMPONENT_TOKENS_MARKER);
              const baseContent = markerIndex !== -1 ? content.slice(0, markerIndex).trimEnd() : content.trimEnd();
              const newContent = body ? baseContent + '\n\n' + body : baseContent;
              lastAppSaveTime = Date.now();
              fs.writeFileSync(cssPath, newContent + '\n', 'utf-8');
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true }));
            } catch (err) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: String(err) }));
            }
          });
        });
      });
      // ── GET /api/validate-tokens — check for broken var() references ──────────
      server.middlewares.use('/api/validate-tokens', (req: any, res: any) => {
        if (req.method !== 'GET') { res.statusCode = 405; res.end(); return; }
        try {
          const css = fs.readFileSync(cssPath, 'utf-8');
          const result = validateCssTokens(css);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, ...result }));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ success: false, error: String(err) }));
        }
      });
      server.middlewares.use('/api/restore-default', (req: any, res: any) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end();
          return;
        }
        const backupPath = path.resolve(__dirname, 'design-system/geeklego.default.css');
        if (fs.existsSync(backupPath)) {
          const componentTokens = extractComponentTokens(cssPath);
          const restoredContent = fs.readFileSync(backupPath, 'utf-8');
          lastAppSaveTime = Date.now();
          fs.writeFileSync(cssPath, appendComponentTokens(restoredContent, componentTokens), 'utf-8');
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true }));
        } else {
          res.statusCode = 404;
          res.end(JSON.stringify({
            error: 'No backup found'
          }));
        }
      });
    }
  };
}
export default defineConfig({
  root: path.resolve(__dirname, 'app'),
  plugins: [react(), tailwindcss(), tokenSavePlugin()],
  css: {
    postcss: {
      plugins: [autoprefixer()]
    }
  },
  server: {
    port: 5173
  },
  test: {
    projects: [{
      extends: true,
      plugins: [
      // The plugin will run tests for the stories defined in your Storybook config
      // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
      storybookTest({
        configDir: path.join(dirname, '.storybook')
      })],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{
            browser: 'chromium'
          }]
        },
        setupFiles: [path.join(dirname, '.storybook/vitest.setup.ts')]
      }
    }]
  }
});