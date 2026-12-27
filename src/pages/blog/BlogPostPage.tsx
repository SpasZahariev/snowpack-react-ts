import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft } from 'lucide-react';
import { Chip } from '../../components/ui';
import { BlogPost } from '../../content/blog/parsePost';
import BlogLayout from './BlogLayout';
import PostMeta from './PostMeta';

interface Props {
  root: string;
  post?: BlogPost;
}

function BlogPostPage({ root, post }: Props) {
  return (
    <BlogLayout root={root}>
      <a
        href={`${root}blog/`}
        className="inline-flex items-center gap-2 mb-8 text-sm text-subtext0 hover:text-pink transition-colors duration-200"
      >
        <ArrowLeft size={16} />
        All posts
      </a>

      {post ? (
        <article>
          <h1 className="mt-0 mb-3 text-3xl font-bold text-pink text-balance">
            {post.title}
          </h1>
          <PostMeta post={post} />
          <div className="mt-4 mb-8">
            {post.tags.map((tag) => (
              <Chip key={tag} label={tag} />
            ))}
          </div>
          <div className="post-body">
            <Markdown remarkPlugins={[remarkGfm]}>{post.body}</Markdown>
          </div>
        </article>
      ) : (
        <h1 className="text-2xl font-bold text-pink">Post not found</h1>
      )}
    </BlogLayout>
  );
}

export default BlogPostPage;
