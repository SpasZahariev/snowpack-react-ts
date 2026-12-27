import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { loadPosts } from "../src/content/blog";
import App from "../src/pages/app/App";
import BlogIndex from "../src/pages/blog/BlogIndex";
import BlogPostPage from "../src/pages/blog/BlogPostPage";
import type { BlogPost } from "../src/content/blog/parsePost";

const SITE_URL = "https://spaszah.site";
const HOME_POST_COUNT = 3;

// Asset names do not change between builds, so this stops new pages from using cached old assets.
const VERSION = Date.now().toString(36);
const DEFAULT_IMAGE = "images/og-card.png";

export type Page =
  | { kind: "home"; posts: BlogPost[] }
  | { kind: "blog"; posts: BlogPost[] }
  | { kind: "post"; post: BlogPost; next?: BlogPost };

// Relative, so the site works under any base path.
const ROOTS = { home: "", blog: "../", post: "../../" };

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// `<` is escaped so that content cannot close the script tag.
const toScriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/** Static markup for the blog, hydratable markup for the home page. src/index.tsx must render the same trees. */
function renderContent(page: Page) {
  const root = ROOTS[page.kind];
  if (page.kind === "post") {
    return renderToString(<BlogPostPage root={root} post={page.post} next={page.next} />);
  }
  if (page.kind === "blog") return renderToString(<BlogIndex root={root} posts={page.posts} />);

  const latest = page.posts.slice(0, HOME_POST_COUNT).map(({ body, ...summary }) => summary);
  return {
    app: renderToString(<StrictMode><App posts={latest} /></StrictMode>),
    latest,
  };
}

/** Turns the HTML template into a prerendered page with its own metadata. */
export function renderPage(template: string, page: Page) {
  const root = ROOTS[page.kind];
  const content = renderContent(page);
  const body =
    typeof content === "string"
      ? `<div id="root">${content}</div>`
      : `<div id="root">${content.app}</div>\n  <script type="application/json" id="latest-posts">${toScriptJson(content.latest)}</script>`;
  let html = template
    .replace("</head>", () => `  <link rel="stylesheet" href="${root}styles.css?v=${VERSION}">\n</head>`)
    .replace('<div id="root"></div>', () => body)
    .replace(
      "</body>",
      () => `  <script type="module" src="${root}myMegaBundle.js?v=${VERSION}"></script>\n</body>`,
    );
  if (page.kind === "home") return html;

  const { title, description } =
    page.kind === "post"
      ? page.post
      : { title: "Blog", description: "Programming notes and learnings by Spas Zahariev" };
  const fullTitle = escapeHtml(`${title} | Spas Zahariev`);
  const url = `${SITE_URL}/blog/${page.kind === "post" ? `${page.post.slug}/` : ""}`;
  const setMeta = (attribute: string, value: string) => {
    html = html.replace(
      new RegExp(`(<meta ${attribute} content=")[^"]*`),
      (_, start) => start + value,
    );
  };

  html = html
    .replace(/<title>.*<\/title>/, () => `<title>${fullTitle}</title>`)
    .replace(/(rel="canonical" href=")[^"]*/, (_, start) => start + url)
    .replace(/href="(images|fonts)\//g, (_, dir) => `href="${root}${dir}/`);
  setMeta('name="description"', escapeHtml(description));
  setMeta('property="og:title"', fullTitle);
  setMeta('property="og:description"', escapeHtml(description));
  setMeta('property="og:url"', url);
  if (page.kind === "post") {
    const card = `images/blog/cards/${page.post.slug}.png`;
    const image = `${SITE_URL}/${existsSync(join("public", card)) ? card : DEFAULT_IMAGE}`;
    setMeta('property="og:type"', "article");
    setMeta('property="og:image"', image);
    const article = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: title,
      description,
      datePublished: page.post.date,
      url,
      image,
      author: { "@type": "Person", name: "Spas Zahariev", url: SITE_URL },
    };
    html = html.replace(
      /(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/,
      (_, open, close) => open + toScriptJson(article) + close,
    );
  }
  return html;
}

function renderSitemap(posts: BlogPost[]) {
  const urls = ["", "blog/", ...posts.map(({ slug }) => `blog/${slug}/`)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url><loc>${SITE_URL}/${path}</loc></url>`).join("\n")}
</urlset>
`;
}

/** Writes every page of the site, and the sitemap, into `outDir`. */
export function writePages(outDir: string) {
  const template = readFileSync(join(process.cwd(), "public", "index.html"), "utf-8");
  const posts = loadPosts();
  const writePage = (path: string, page: Page) => {
    mkdirSync(join(outDir, path), { recursive: true });
    writeFileSync(join(outDir, path, "index.html"), renderPage(template, page), "utf-8");
  };

  writePage("", { kind: "home", posts });
  writePage("blog", { kind: "blog", posts });
  posts.forEach((post, index) => {
    // The oldest post leads back to the newest
    const next = posts[(index + 1) % posts.length];
    writePage(join("blog", post.slug), { kind: "post", post, next });
  });
  writeFileSync(join(outDir, "sitemap.xml"), renderSitemap(posts), "utf-8");
}

// scripts/dev.ts runs this file in a new process on each rebuild, so edited components are not cached.
if (import.meta.main) writePages(process.argv[2]);
