import { BookOpen } from 'lucide-react';
import { Chip } from '../../components/ui';
import { BlogPost } from '../../content/blog/parsePost';
import BlogLayout from './BlogLayout';
import PostMeta from './PostMeta';

interface Props {
  root: string;
  posts: BlogPost[];
}

function BlogIndex({ root, posts }: Props) {
  return (
    <BlogLayout root={root}>
      <h1 className="text-pink text-3xl font-bold mb-3 flex items-center gap-3">
        <BookOpen size={28} />
        Blog
      </h1>
      <p className="text-subtext0 leading-relaxed mb-8">
        Notes on programming, cleaned up from the ones I keep for myself.
      </p>

      {posts.length === 0 && (
        <p className="text-subtext1">No posts published yet.</p>
      )}

      <ul className="m-0 list-none p-0">
        {posts.map((post) => (
          <li
            key={post.slug}
            className="border-b border-surface0/50 last:border-0"
          >
            <a
              href={`${root}blog/${post.slug}/`}
              className="group block -mx-4 rounded-xl p-4 my-2 no-underline hover:bg-surface0/30 transition-colors duration-300"
            >
              <PostMeta post={post} />
              <h2 className="mt-1 mb-2 text-xl font-semibold text-mauve group-hover:text-pink transition-colors duration-300">
                {post.title}
              </h2>
              <p className="mt-0 mb-3 text-[1rem] leading-relaxed text-subtext0">
                {post.description}
              </p>
              {post.tags.map((tag) => (
                <Chip key={tag} label={tag} />
              ))}
            </a>
          </li>
        ))}
      </ul>
    </BlogLayout>
  );
}

export default BlogIndex;
