import { StrictMode, ReactNode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import NavBar from './components/navbar/navbar';

const hydrate = (container: Element, page: ReactNode) =>
  hydrateRoot(container, <StrictMode>{page}</StrictMode>);

const blogNav = document.getElementById('blog-nav');
if (blogNav) {
  // Posts are static HTML, so blog pages do not load the markdown renderer.
  hydrate(blogNav, <NavBar root={blogNav.dataset.root} />);
} else {
  const container = document.getElementById('root');
  // Written by scripts/pages.tsx, so the browser hydrates with the same props.
  const posts = document.getElementById('latest-posts')?.textContent;
  if (!container || !posts) throw new Error('Page was not prerendered');

  import('./pages/app/App').then(({ default: App }) =>
    hydrate(container, <App posts={JSON.parse(posts)} />),
  );
}
