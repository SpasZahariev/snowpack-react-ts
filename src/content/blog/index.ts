import { parsePost, BlogPost } from './parsePost';
import bigqueryMlTransform from './bigquery-ml-transform.md';
import hybridSearchForRag from './hybrid-search-for-rag.md';
import kubernetesServiceDebugging from './kubernetes-service-debugging.md';
import probabilisticDataStructures from './probabilistic-data-structures.md';
import tfDataInputPipelines from './tf-data-input-pipelines.md';

/** Slug → markdown source. Import each new post here; the slug becomes its URL. */
const SOURCES: Record<string, string> = {
  'bigquery-ml-transform': bigqueryMlTransform,
  'hybrid-search-for-rag': hybridSearchForRag,
  'kubernetes-service-debugging': kubernetesServiceDebugging,
  'probabilistic-data-structures': probabilisticDataStructures,
  'tf-data-input-pipelines': tfDataInputPipelines,
};

/** Newest first. */
export const POSTS: BlogPost[] = Object.entries(SOURCES)
  .map(([slug, source]) => parsePost(slug, source))
  .sort((a, b) => b.date.localeCompare(a.date));
