import { ReactNode } from 'react';
import Footer from '../../components/Footer/Footer';
import NavBar from '../../components/navbar/navbar';

interface Props {
  /** Relative path from the current page to the site root, e.g. "../" */
  root: string;
  children: ReactNode;
}

function BlogLayout({ root, children }: Props) {
  return (
    <div>
      {/* The only interactive part of a blog page: src/index.tsx hydrates just this. */}
      <div id="blog-nav" data-root={root}>
        <NavBar root={root} />
      </div>
      <main
        id="main"
        className="mx-auto max-w-3xl px-6 pt-24 pb-16 min-h-screen"
      >
        {children}
      </main>
      <Footer root={root} />
    </div>
  );
}

export default BlogLayout;
