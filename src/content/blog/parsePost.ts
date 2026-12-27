export interface BlogPost {
  slug: string;
  title: string;
  /** ISO calendar date, YYYY-MM-DD */
  date: string;
  description: string;
  tags: string[];
  body: string;
  readingMinutes: number;
}

const WORDS_PER_MINUTE = 220;
const REQUIRED_FIELDS = ['title', 'date', 'description'];

/** Parses a markdown file that starts with a `key: value` frontmatter block. */
export function parsePost(slug: string, source: string): BlogPost {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`Blog post "${slug}" has no frontmatter`);

  const fields: Record<string, string> = {};
  match[1].split(/\r?\n/).forEach((line) => {
    const separator = line.indexOf(':');
    if (separator === -1) return;
    fields[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
  });

  REQUIRED_FIELDS.forEach((field) => {
    if (!fields[field]) {
      throw new Error(`Blog post "${slug}" is missing "${field}"`);
    }
  });
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(fields.date) ||
    Number.isNaN(Date.parse(fields.date))
  ) {
    throw new Error(`Blog post "${slug}" has an invalid date: ${fields.date}`);
  }

  const body = match[2].trim();
  return {
    slug,
    title: fields.title,
    date: fields.date,
    description: fields.description,
    tags: (fields.tags || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    body,
    readingMinutes: Math.max(
      1,
      Math.round(body.split(/\s+/).length / WORDS_PER_MINUTE),
    ),
  };
}

export function formatPostDate(date: string): string {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
