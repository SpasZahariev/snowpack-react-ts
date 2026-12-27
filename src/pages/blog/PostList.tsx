import { Chip } from '../../components/ui';
import { PostSummary } from '../../content/blog/parsePost';
import PostMeta from './PostMeta';

interface Props {
  root: string;
  posts: PostSummary[];
  /** Matches the outline of the page the list is on */
  headingLevel: 'h2' | 'h3';
}

function PostList({ root, posts, headingLevel: Heading }: Props) {
  return (
    <ul className="m-0 list-none p-0">
      {posts.map((post) => (
        <li key={post.slug} className="border-t border-surface0">
          <a
            href={`${root}blog/${post.slug}/`}
            className="group block py-5 no-underline"
          >
            <PostMeta post={post} />
            <Heading className="mt-1 mb-2 text-xl font-semibold text-text group-hover:text-pink transition-colors duration-300">
              {post.title}
            </Heading>
            <p className="mt-0 mb-3 max-w-3xl text-[1rem] leading-relaxed text-subtext0">
              {post.description}
            </p>
            {post.tags.map((tag) => (
              <Chip key={tag} label={tag} />
            ))}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default PostList;
