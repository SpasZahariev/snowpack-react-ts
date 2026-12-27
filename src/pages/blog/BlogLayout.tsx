import { ReactNode } from 'react';
import NavBar from '../../components/navbar/navbar';

interface Props {
  /** Relative path from the current page to the site root, e.g. "../" */
  root: string;
  children: ReactNode;
}

function BlogLayout({ root, children }: Props) {
  return (
    <div>
      <NavBar root={root} />
      <main className="mx-auto max-w-3xl px-6 pt-24 pb-16 min-h-screen">
        {children}
      </main>
    </div>
  );
}

export default BlogLayout;
