/**
 * Wikipedia summary word lookup.
 * Uses the Wikipedia REST API: /page/summary/{title}
 */

async function getWordAtPosition(title, position) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "neon-health-agent/1.0" },
  });
  if (!res.ok) throw new Error(`Wikipedia API error: ${res.status} for title "${title}"`);
  const data = await res.json();
  const text = data.extract;
  if (!text) throw new Error(`No extract found for title "${title}"`);
  const words = text.split(/\s+/).filter(Boolean);
  const word = words[position - 1];
  if (!word) throw new Error(`Position ${position} out of range — article has ${words.length} words`);
  return word;
}

module.exports = { getWordAtPosition };
