const SITE_URL = "https://spaszah.site";

interface PageOptions {
  page: "home" | "blog" | "post";
  /** Relative path from the page to the site root. Keeps the site working under any base path. */
  root: string;
  slug?: string;
  title?: string;
  description?: string;
}

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Turns the HTML template into a page: injects assets and, for blog pages, page-specific metadata. */
export function renderPage(template: string, { page, root, slug, title, description }: PageOptions) {
  let html = template
    .replace("</head>", () => `  <link rel="stylesheet" href="${root}styles.css">\n</head>`)
    .replace("</body>", () => `  <script src="${root}myMegaBundle.js"></script>\n</body>`);
  if (page === "home") return html;

  const fullTitle = escapeHtml(`${title} | Spas Zahariev`);
  const url = `${SITE_URL}/blog/${slug ? `${slug}/` : ""}`;
  const setMeta = (attribute: string, value: string) => {
    html = html.replace(
      new RegExp(`(<meta ${attribute} content=")[^"]*`),
      (_, start) => start + value,
    );
  };

  html = html
    .replace(/<title>.*<\/title>/, () => `<title>${fullTitle}</title>`)
    .replace(/(rel="canonical" href=")[^"]*/, (_, start) => start + url)
    .replace('href="images/', () => `href="${root}images/`)
    .replace(
      '<div id="root">',
      () => `<div id="root" data-page="${page}" data-root="${root}" data-slug="${slug ?? ""}">`,
    );
  setMeta('name="description"', escapeHtml(description ?? ""));
  for (const network of ["og", "twitter"]) {
    setMeta(`property="${network}:title"`, fullTitle);
    setMeta(`property="${network}:description"`, escapeHtml(description ?? ""));
    setMeta(`property="${network}:url"`, url);
    setMeta(`property="${network}:image"`, `${SITE_URL}/images/me/just-head.png`);
  }
  if (page === "post") setMeta('property="og:type"', "article");
  return html;
}
