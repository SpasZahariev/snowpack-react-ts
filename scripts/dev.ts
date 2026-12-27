#!/usr/bin/env bun

import { serve, build } from "bun";
import { readFileSync, existsSync, watch, mkdirSync, rmSync } from "fs";
import { join } from "path";

const PORT = 3000;
const PUBLIC_DIR = join(process.cwd(), "public");
const ENTRY_POINT = join(process.cwd(), "src", "index.tsx");
const DEV_BUILD_DIR = join(process.cwd(), ".dev-build");
const CSS_INPUT = join(process.cwd(), "src", "styles", "globals.css");
const CSS_OUTPUT = join(DEV_BUILD_DIR, "styles.css");
// Run Tailwind CLI with Node when available: under Bun, loading @tailwindcss/oxide probes
// @tailwindcss/oxide-darwin-universal first; that package is not published, and Bun may log a 404
// while resolving the failed require. Node only throws MODULE_NOT_FOUND and continues to arm64/x64.
const TAILWIND_CLI = join(
  process.cwd(),
  "node_modules",
  "@tailwindcss",
  "cli",
  "dist",
  "index.mjs",
);

// Ensure dev build directory exists
if (!existsSync(DEV_BUILD_DIR)) {
  mkdirSync(DEV_BUILD_DIR, { recursive: true });
}

// Build Tailwind CSS
async function buildCSS() {
  console.log("Building Tailwind CSS...");
  const node = Bun.which("node");
  const cssResult = Bun.spawnSync({
    cmd: node
      ? [node, TAILWIND_CLI, "-i", CSS_INPUT, "-o", CSS_OUTPUT]
      : ["bun", "run", "tailwindcss", "-i", CSS_INPUT, "-o", CSS_OUTPUT],
    stdout: "inherit",
    stderr: "inherit",
  });
  
  if (cssResult.exitCode !== 0) {
    console.error("Tailwind CSS build failed");
    return false;
  }
  console.log("Tailwind CSS built successfully");
  return true;
}

// Initial CSS build
await buildCSS();

// Build function for dev mode (no minification)
async function buildDev() {
  console.log("Building for development...");
  const result = await build({
    entrypoints: [ENTRY_POINT],
    outdir: DEV_BUILD_DIR,
    naming: { entry: "myMegaBundle.js", chunk: "chunks/[name]-[hash].js" },
    minify: false,
    splitting: true,
    target: "browser",
    format: "esm",
    sourcemap: "inline",
  });

  if (!result.success) {
    console.error("Build failed:");
    result.logs.forEach((log) => console.error(log));
    return false;
  }

  console.log("Build complete");
  return true;
}

// Prerender in a new process: this one would keep serving the components it first imported
async function buildPages() {
  const { exitCode } = Bun.spawnSync({
    cmd: [process.execPath, join(import.meta.dir, "pages.tsx"), DEV_BUILD_DIR],
    stdout: "inherit",
    stderr: "inherit",
  });
  if (exitCode !== 0) console.error("Prerendering failed");
}

// Initial build
await buildDev();
await buildPages();

// Track SSE clients for hot reload
const sseClients: Set<ReadableStreamDefaultController> = new Set();

// Function to notify all connected clients to reload
function notifyReload() {
  console.log(`📡 Notifying ${sseClients.size} connected client(s) to reload...`);
  const message = `data: reload\n\n`;
  sseClients.forEach((controller) => {
    try {
      controller.enqueue(new TextEncoder().encode(message));
    } catch (e) {
      // Client disconnected, remove it
      sseClients.delete(controller);
    }
  });
}

// Debounce helper to prevent multiple rapid rebuilds
let rebuildTimeout: Timer | null = null;
function debounceRebuild(callback: () => Promise<void>, delay = 100) {
  if (rebuildTimeout) clearTimeout(rebuildTimeout);
  rebuildTimeout = setTimeout(callback, delay);
}

// Watch for changes and rebuild using fs.watch (native OS events, much more reliable)
watch(join(process.cwd(), "src"), { recursive: true }, (eventType, filename) => {
  if (filename && !filename.includes('.dev-build')) {
    console.log(`File changed: ${filename}`);
    debounceRebuild(async () => {
      // Rebuild both JS and CSS since Tailwind scans JS files for classes
      await Promise.all([buildDev(), buildCSS(), buildPages()]);
      notifyReload();
      console.log("✅ Rebuild complete, browser notified");
    });
  }
});

// Watch for public directory changes (images, PDFs, etc.)
watch(PUBLIC_DIR, { recursive: true }, (eventType, filename) => {
  if (filename) {
    console.log(`Public file changed: ${filename}`);
    debounceRebuild(async () => {
      await buildPages();
      notifyReload();
      console.log("✅ Browser notified of public file change");
    });
  }
});

// Create dev server
const server = serve({
  port: PORT,
  idleTimeout: 255, // Max value (255 seconds) to prevent SSE connection timeouts
  async fetch(req) {
    const url = new URL(req.url);

    // GitHub Pages redirects directories to a trailing slash; relative links rely on it
    if (/^\/blog(\/[\w-]+)?$/.test(url.pathname)) {
      return Response.redirect(`${url.pathname}/`, 301);
    }

    // Serve the prerendered pages
    const pagePath = join(DEV_BUILD_DIR, url.pathname, "index.html");
    if (url.pathname === "/" || (/^\/blog\/(?:[\w-]+\/)?$/.test(url.pathname) && existsSync(pagePath))) {
      let html = readFileSync(pagePath, "utf-8");
      // Inject hot reload script
      const hotReloadScript = `
  <script>
    if (typeof EventSource !== 'undefined') {
      const eventSource = new EventSource('/__hot-reload');
      eventSource.onmessage = function(event) {
        if (event.data === 'reload') {
          console.log('🔄 Hot reload: Reloading page...');
          window.location.reload();
        }
      };
      eventSource.onerror = function(event) {
        console.error('Hot reload connection error');
      };
    }
  </script>
</body>`;
      html = html.replace("</body>", hotReloadScript);
      return new Response(html, {
        headers: { "Content-Type": "text/html" },
      });
    }

    // SSE endpoint for hot reload
    if (url.pathname === "/__hot-reload") {
      const stream = new ReadableStream({
        start(controller) {
          sseClients.add(controller);
          console.log(`🔌 Hot reload client connected (${sseClients.size} total)`);
          // Send initial connection message
          controller.enqueue(new TextEncoder().encode("data: connected\n\n"));
          
          // Clean up on client disconnect
          req.signal.addEventListener("abort", () => {
            sseClients.delete(controller);
            console.log(`🔌 Hot reload client disconnected (${sseClients.size} remaining)`);
            controller.close();
          });
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive",
        },
      });
    }

    // Serve CSS
    if (url.pathname === "/styles.css") {
      if (existsSync(CSS_OUTPUT)) {
        const file = Bun.file(CSS_OUTPUT);
        return new Response(file, {
          headers: { "Content-Type": "text/css" },
        });
      }
    }

    // Serve the bundle and its chunks
    if (/^\/(myMegaBundle|chunks\/[\w-]+)\.js$/.test(url.pathname)) {
      const bundlePath = join(DEV_BUILD_DIR, url.pathname);
      if (existsSync(bundlePath)) {
        return new Response(Bun.file(bundlePath), {
          headers: { "Content-Type": "application/javascript" },
        });
      }
    }

    // Serve static files from public directory
    if (url.pathname.startsWith("/images/")) {
      const filePath = join(PUBLIC_DIR, url.pathname);
      if (existsSync(filePath)) {
        const file = Bun.file(filePath);
        return new Response(file);
      }
    }

    // Serve PDF
    if (url.pathname === "/resume.pdf") {
      const pdfPath = join(PUBLIC_DIR, "resume.pdf");
      if (existsSync(pdfPath)) {
        const file = Bun.file(pdfPath);
        return new Response(file, {
          headers: { "Content-Type": "application/pdf" },
        });
      }
    }

    // Serve fonts
    if (url.pathname.match(/\.(woff2|ttf|svg)$/)) {
      const filePath = join(PUBLIC_DIR, url.pathname.substring(1));
      if (existsSync(filePath)) {
        const file = Bun.file(filePath);
        return new Response(file);
      }
    }

    // Serve the 2021 legacy portfolio as static files
    if (url.pathname.startsWith("/2021")) {
      const subPath = url.pathname === "/2021" || url.pathname === "/2021/"
        ? "/index.html"
        : url.pathname.replace("/2021", "");
      const filePath = join(PUBLIC_DIR, "2021", subPath);
      if (existsSync(filePath)) {
        return new Response(Bun.file(filePath));
      }
    }

    return new Response(null, { status: 404 });
  },
});

console.log(`🚀 Dev server running at http://localhost:${PORT}`);
console.log(`📝 Entry point: ${ENTRY_POINT}`);
console.log(`\nPress Ctrl+C to stop the server\n`);

process.on("SIGINT", () => {
  console.log("\n👋 Shutting down dev server...");
  server.stop();
  // Clean up dev build directory
  if (existsSync(DEV_BUILD_DIR)) {
    rmSync(DEV_BUILD_DIR, { recursive: true, force: true });
  }
  process.exit(0);
});
