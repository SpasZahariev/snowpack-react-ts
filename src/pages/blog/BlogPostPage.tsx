import Markdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Chip } from '../../components/ui';
import { BlogPost, PostSummary } from '../../content/blog/parsePost';
import { LINKS } from '../../content/profile';
import BlogLayout from './BlogLayout';
import PostMeta from './PostMeta';

interface Props {
  root: string;
  post: BlogPost;
  /** Another post to read after this one */
  next?: PostSummary;
}

function BlogPostPage({ root, post, next }: Props) {
  return (
    <BlogLayout root={root}>
      <a
        href={`${root}blog/`}
        className="inline-flex items-center gap-2 mb-8 text-sm text-subtext0 hover:text-pink transition-colors duration-200"
      >
        <ArrowLeft size={16} aria-hidden />
        All posts
      </a>

      <article>
        <h1 className="mt-0 mb-3 text-3xl font-bold text-text text-balance">
          {post.title}
        </h1>
        <PostMeta post={post} />
        <div className="mt-4 mb-8">
          {post.tags.map((tag) => (
            <Chip key={tag} label={tag} />
          ))}
        </div>
        <div className="post-body">
          <Markdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
            components={{
              // Focusable, so long lines can be scrolled with the keyboard
              pre: ({ children }) => <pre tabIndex={0}>{children}</pre>,
            }}
          >
            {post.body}
          </Markdown>
        </div>
      </article>

      <aside
        aria-label="About the author"
        className="mt-14 flex items-center gap-4 rounded-xl border border-surface0 bg-mantle p-5"
      >
        <img
          src={`${root}images/me/head-320.webp`}
          alt=""
          width={64}
          height={64}
          loading="lazy"
          className="h-16 w-16 shrink-0 rounded-full border-2 border-mauve"
        />
        <p className="m-0 text-[1rem] leading-relaxed text-subtext1">
          Written by{' '}
          <a href={root} className="font-semibold text-pink hover:text-mauve">
            Spas Zahariev
          </a>
          , a Software Engineer Lead in Zurich. Spotted a mistake or have a
          question?{' '}
          <a href={LINKS.email} className="text-pink hover:text-mauve">
            Send me an email
          </a>
          .
        </p>
      </aside>

      {next && (
        <a
          href={`${root}blog/${next.slug}/`}
          className="group mt-4 flex items-center justify-between gap-4 rounded-xl border border-surface0 p-5 no-underline transition-colors duration-200 hover:border-pink"
        >
          <span>
            <span className="block text-sm text-subtext0">Read next</span>
            <span className="font-semibold text-text group-hover:text-pink">
              {next.title}
            </span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-pink" aria-hidden />
        </a>
      )}
    </BlogLayout>
  );
}

export default BlogPostPage;
