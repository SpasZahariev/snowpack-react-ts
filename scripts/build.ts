#!/usr/bin/env bun

import { existsSync, mkdirSync, readdirSync, cpSync, rmSync } from "fs";
import { join } from "path";
import { writePages } from "./pages";

const BUILD_DIR = join(process.cwd(), "build");

/** Wipe build output but keep submodule metadata and CNAME for GitHub Pages custom domain. */
function cleanBuildDirPreservingGit(dir: string) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    if (name.name === ".git" || name.name === "CNAME") continue;
    rmSync(join(dir, name.name), { recursive: true, force: true });
  }
}
const PUBLIC_DIR = join(process.cwd(), "public");
const OPTIMISED_IMAGES_DIR = join(process.cwd(), "optimised-images", "lossful", "images");
const ENTRY_POINT = join(process.cwd(), "src", "index.tsx");
const CSS_INPUT = join(process.cwd(), "src", "styles", "globals.css");
const CSS_OUTPUT = join(BUILD_DIR, "styles.css");
// Run Tailwind CLI with Node when available: see scripts/dev.ts.
const TAILWIND_CLI = join(
  process.cwd(),
  "node_modules",
  "@tailwindcss",
  "cli",
  "dist",
  "index.mjs",
);

// Clean build directory (preserve .git when build/ is a submodule)
if (!existsSync(BUILD_DIR)) {
  mkdirSync(BUILD_DIR, { recursive: true });
} else {
  cleanBuildDirPreservingGit(BUILD_DIR);
}

// Build Tailwind CSS
console.log("Building Tailwind CSS...");
const node = Bun.which("node");
const cssResult = Bun.spawnSync({
  cmd: node
    ? [node, TAILWIND_CLI, "-i", CSS_INPUT, "-o", CSS_OUTPUT, "--minify"]
    : ["bun", "run", "tailwindcss", "-i", CSS_INPUT, "-o", CSS_OUTPUT, "--minify"],
  stdout: "inherit",
  stderr: "inherit",
});

if (cssResult.exitCode !== 0) {
  console.error("Tailwind CSS build failed");
  process.exit(1);
}
console.log("Tailwind CSS built successfully");

console.log("Building bundle with Bun...");

// The entry keeps a fixed name; pages and heavy libraries are split into hashed chunks.
const buildResult = await Bun.build({
  entrypoints: [ENTRY_POINT],
  outdir: BUILD_DIR,
  naming: { entry: "myMegaBundle.js", chunk: "chunks/[name]-[hash].js" },
  minify: true,
  splitting: true,
  target: "browser",
  format: "esm",
  sourcemap: "none",
  define: { "process.env.NODE_ENV": '"production"' },
});

if (!buildResult.success) {
  console.error("Build failed:");
  buildResult.logs.forEach((log) => console.error(log));
  process.exit(1);
}

console.log("Bundle created successfully");

// Copy images (optimised lossful assets used by most projects)
const imagesDest = join(BUILD_DIR, "images");
if (existsSync(OPTIMISED_IMAGES_DIR)) {
  console.log(`Copying images from ${OPTIMISED_IMAGES_DIR} to ${imagesDest}...`);
  cpSync(OPTIMISED_IMAGES_DIR, imagesDest, { recursive: true });
  console.log("Images copied successfully");
} else {
  console.warn(`Warning: Images directory not found at ${OPTIMISED_IMAGES_DIR}`);
}

// Merge in public/images (profile photo, RAG screenshots, etc. — not always under optimised-images)
const publicImagesDir = join(PUBLIC_DIR, "images");
if (existsSync(publicImagesDir)) {
  mkdirSync(imagesDest, { recursive: true });
  console.log(`Merging public/images into ${imagesDest}...`);
  cpSync(publicImagesDir, imagesDest, { recursive: true });
  console.log("Public images merged successfully");
}

// Copy PDF
const pdfSource = join(PUBLIC_DIR, "resume.pdf");
if (existsSync(pdfSource)) {
  console.log(`Copying PDF from ${pdfSource}...`);
  cpSync(pdfSource, join(BUILD_DIR, "resume.pdf"));
  console.log("PDF copied successfully");
} else {
  console.warn(`Warning: PDF not found at ${pdfSource}`);
}

// Copy favicon and logo from public
const faviconSvg = join(PUBLIC_DIR, "favicon.svg");
if (existsSync(faviconSvg)) {
  cpSync(faviconSvg, join(BUILD_DIR, "favicon.svg"));
}
const logoSource = join(PUBLIC_DIR, "spas-logo.svg");
if (existsSync(logoSource)) {
  cpSync(logoSource, join(BUILD_DIR, "spas-logo.svg"));
}

const robotsSource = join(PUBLIC_DIR, "robots.txt");
if (existsSync(robotsSource)) {
  cpSync(robotsSource, join(BUILD_DIR, "robots.txt"));
}

cpSync(join(PUBLIC_DIR, "fonts"), join(BUILD_DIR, "fonts"), { recursive: true });

// Fonts of the 2021 portfolio
const fontFiles = ["Camcorder-Regular.woff2", "cozette_bitmap.ttf", "kongtext.ttf"];
for (const font of fontFiles) {
  const fontPath = join(PUBLIC_DIR, font);
  if (existsSync(fontPath)) {
    cpSync(fontPath, join(BUILD_DIR, font));
  }
}

// Copy 2021 legacy portfolio
const legacySource = join(PUBLIC_DIR, "2021");
if (existsSync(legacySource)) {
  console.log("Copying 2021 legacy portfolio...");
  cpSync(legacySource, join(BUILD_DIR, "2021"), { recursive: true });
  console.log("2021 portfolio copied successfully");
}

writePages(BUILD_DIR);

console.log("HTML generated successfully");
console.log(`\nBuild complete! Output directory: ${BUILD_DIR}`);
