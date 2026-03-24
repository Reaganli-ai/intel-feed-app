export type MockArticle = {
  topic_id: string;
  title: string;
  summary: string;
  source_url: string;
  published_at: string;
};

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function pseudoRandom(seed: number) {
  let x = seed % 2147483647;
  if (x <= 0) x += 2147483646;
  return () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
}

export function generateMockArticlesForTopic(
  topicId: string,
  topicLabel: string,
): MockArticle[] {
  const seed = hashString(topicId + topicLabel + Date.now().toString());
  const rnd = pseudoRandom(seed);
  const n = 3 + Math.floor(rnd() * 3);
  const out: MockArticle[] = [];
  for (let i = 0; i < n; i++) {
    const hours = Math.floor(rnd() * 20) + 1;
    const title =
      topicLabel +
      (rnd() > 0.5
        ? ": regulatory and funding moves"
        : ": key developments in the last 24h") +
      " · " +
      (i + 1);
    const summary =
      `Signals tied to "${topicLabel}" over the past day suggest markets and policy are still moving quickly.` +
      (rnd() > 0.5
        ? " Several research notes highlight supply-chain and compliance risk as worth watching."
        : " Operators say the next two quarters could be critical for shipping product and revenue.");
    const url =
      "https://example.com/intel-feed?q=" + encodeURIComponent(`${topicLabel}-${i}`);
    out.push({
      topic_id: topicId,
      title,
      summary,
      source_url: url,
      published_at: new Date(Date.now() - hours * 3600 * 1000).toISOString(),
    });
  }
  return out;
}
