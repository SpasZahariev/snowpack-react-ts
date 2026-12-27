import { BookOpen } from 'lucide-react';
import { PostSummary } from '../../content/blog/parsePost';
import BlogLayout from './BlogLayout';
import PostList from './PostList';

interface Props {
  root: string;
  posts: PostSummary[];
}

function BlogIndex({ root, posts }: Props) {
  return (
    <BlogLayout root={root}>
      <h1 className="text-text text-3xl font-bold mb-3 flex items-center gap-3">
        <BookOpen size={28} className="text-pink" aria-hidden />
        Blog
      </h1>
      <p className="text-subtext0 leading-relaxed mb-8">
        Notes on programming, cleaned up from the ones I keep for myself.
      </p>
      <PostList root={root} posts={posts} headingLevel="h2" />
    </BlogLayout>
  );
}

export default BlogIndex;
