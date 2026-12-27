import { PostSummary, formatPostDate } from '../../content/blog/parsePost';

function PostMeta({ post }: { post: PostSummary }) {
  return (
    <p className="m-0 text-sm text-subtext1">
      <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      {' · '}
      {post.readingMinutes} min read
    </p>
  );
}

export default PostMeta;
