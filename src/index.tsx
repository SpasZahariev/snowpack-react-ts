import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './pages/app/App';
import BlogIndex from './pages/blog/BlogIndex';
import BlogPostPage from './pages/blog/BlogPostPage';
import { POSTS } from './content/blog';
import './styles/globals.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');

// Set by scripts/pages.ts on generated blog pages; absent on the home page.
const { page, slug, root: siteRoot = '' } = container.dataset;

function renderCurrentPage() {
  if (page === 'blog') return <BlogIndex root={siteRoot} posts={POSTS} />;
  if (page === 'post') {
    return (
      <BlogPostPage
        root={siteRoot}
        post={POSTS.find((post) => post.slug === slug)}
      />
    );
  }
  return <App />;
}

const root = createRoot(container);
root.render(<StrictMode>{renderCurrentPage()}</StrictMode>);
