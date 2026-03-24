export type ArticleWithTopic = {
  id: string;
  topic_id: string | null;
  title: string;
  summary: string;
  source_url: string;
  published_at: string | null;
  topics: { label: string } | null;
};

export type TopicRow = {
  id: string;
  label: string;
};
