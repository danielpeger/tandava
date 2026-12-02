import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import fs from "node:fs";
import path from "path";
import { sentryVitePlugin } from "@sentry/vite-plugin";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function letterFavicon(letter: string, label: string): string {
  const safeLetter = escapeHtml(letter);
  const safeLabel = escapeHtml(label);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="${safeLabel}">
  <rect width="64" height="64" rx="14" fill="#0F0A14"/>
  <text x="32" y="44" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="36" font-weight="700" fill="#E5B84A">${safeLetter}</text>
</svg>
`;
}

/** Swap the Tandava wordmark, tab title, and icon when VITE_APP_NAME is a studio. */
function deploymentBrand(mode: string): Plugin {
  const brand = (loadEnv(mode, process.cwd(), "VITE_").VITE_APP_NAME || "Tandava").trim() || "Tandava";
  const custom = brand.toLowerCase() !== "tandava";
  const initial = [...brand][0]?.toLocaleUpperCase() || "T";
  let outDir = "dist";

  const brandedManifest = () => {
    const raw = fs.readFileSync(path.resolve("public/manifest.json"), "utf8");
    const manifest = JSON.parse(raw) as { name: string; short_name: string; icons: unknown };
    manifest.name = brand;
    manifest.short_name = brand;
    manifest.icons = [
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ];
    return JSON.stringify(manifest, null, 2) + "\n";
  };

  return {
    name: "deployment-brand",
    configResolved(config) {
      outDir = config.build.outDir;
    },
    transformIndexHtml(html) {
      if (!custom) return html;
      return html
        .replaceAll("Tandava | Studio software for yoga and pilates studios", escapeHtml(brand))
        .replaceAll('content="Tandava"', `content="${escapeHtml(brand)}"`)
        .replaceAll(">Tandava<", `>${escapeHtml(brand)}<`)
        .replaceAll('    <link rel="icon" type="image/x-icon" href="/favicon.ico" />\n', "")
        .replaceAll('    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />\n', "");
    },
    configureServer(server) {
      if (!custom) return;
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split("?")[0];
        if (url === "/favicon.svg") {
          res.setHeader("Content-Type", "image/svg+xml");
          res.end(letterFavicon(initial, brand));
          return;
        }
        if (url === "/manifest.json") {
          res.setHeader("Content-Type", "application/manifest+json");
          res.end(brandedManifest());
          return;
        }
        next();
      });
    },
    closeBundle() {
      if (!custom) return;
      const dir = path.resolve(outDir);
      if (!fs.existsSync(dir)) return;
      fs.writeFileSync(path.join(dir, "favicon.svg"), letterFavicon(initial, brand));
      const manifestPath = path.join(dir, "manifest.json");
      if (fs.existsSync(manifestPath)) fs.writeFileSync(manifestPath, brandedManifest());
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Opt in only on the public marketing deployment. Normal installs omit all game assets.
  const blogGames = process.env.VITE_BLOG_GAMES === "true";
  // Analytics super properties and the Vercel Web Analytics switch. Vite reads
  // VITE_* from process.env after this config runs, so setting them here bakes
  // them into import.meta.env (src/config/analytics.ts reads the same names).
  process.env.VITE_APP_VERSION ||= process.env.npm_package_version ?? "";
  if (process.env.VERCEL === "1" && !process.env.VITE_VERCEL_ANALYTICS?.trim()) {
    process.env.VITE_VERCEL_ANALYTICS = "true";
  }
  return {
    // Keep the browser gate identical to the Node prerenderer, including when
    // a developer has an old VITE_BLOG_GAMES value in a local .env file.
    define: {
      "import.meta.env.VITE_BLOG_GAMES": JSON.stringify(blogGames ? "true" : "false"),
    },
    server: {
      host: "::",
      port: 8080,
    },
    build: {
      sourcemap: true,
      rollupOptions: {
        input: blogGames
          ? {
              main: path.resolve(__dirname, "index.html"),
              studioSprout: path.resolve(
                __dirname,
                "editorial/page/studio-sprout/index.html",
              ),
            }
          : undefined,
        output: {
          manualChunks(id) {
            if (!id.includes("node_modules")) return;

            if (id.includes("recharts")) return "charts-vendor";
            if (id.includes("@supabase")) return "supabase-vendor";
            if (id.includes("@sentry")) return "sentry-vendor";
            if (id.includes("@radix-ui")) return "radix-vendor";
            if (
              id.includes("react-router") ||
              id.includes("@tanstack/react-query") ||
              id.includes("i18next")
            ) {
              return "app-vendor";
            }
            if (
              id.includes("react") ||
              id.includes("react-dom") ||
              id.includes("scheduler")
            ) {
              return "react-vendor";
            }
          },
        },
      },
    },
    plugins: [
      react(),
      deploymentBrand(mode),
      blogGames && {
        name: "blog-game-entry",
        configureServer(server) {
          server.middlewares.use((req, _res, next) => {
            if (/^\/page\/studio-sprout\/?(?:\?.*)?$/.test(req.url ?? "")) {
              req.url = "/editorial/page/studio-sprout/index.html";
            }
            next();
          });
        },
        generateBundle: {
          order: "post",
          handler(_options, bundle) {
            const original = "editorial/page/studio-sprout/index.html";
            const entry = bundle[original];
            if (!entry)
              throw new Error("Missing standalone blog game HTML entry");
            delete bundle[original];
            entry.fileName = "page/studio-sprout/index.html";
            bundle[entry.fileName] = entry;
          },
        },
      },
      // Upload source maps to Sentry on production builds (when configured)
      mode === "production" &&
        process.env.SENTRY_AUTH_TOKEN &&
        sentryVitePlugin({
          org: process.env.SENTRY_ORG,
          project: process.env.SENTRY_PROJECT,
          authToken: process.env.SENTRY_AUTH_TOKEN,
        }),
    ].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
