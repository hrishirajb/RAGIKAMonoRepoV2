// Split text into roughly 100-word chunks. Returns array of strings.
export function chunkText(text, wordsPerChunk = 100) {
  if (!text || typeof text !== 'string') return [];
  const words = text.split(/\s+/).filter(Boolean);
  const chunks = [];
  for (let i = 0; i < words.length; i += wordsPerChunk) {
    const chunk = words.slice(i, i + wordsPerChunk).join(' ');
    chunks.push(chunk);
  }
  return chunks;
}