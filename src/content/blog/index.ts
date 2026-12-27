import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { BlogPost, parsePost } from './parsePost';

const BLOG_DIR = join(process.cwd(), 'src', 'content', 'blog');

/** Reads every markdown file in this folder, newest first. Build-time only: the file name becomes the URL. */
export function loadPosts(): BlogPost[] {
  return readdirSync(BLOG_DIR)
    .filter((name) => name.endsWith('.md'))
    .map((name) =>
      parsePost(
        name.replace(/\.md$/, ''),
        readFileSync(join(BLOG_DIR, name), 'utf-8'),
      ),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}
