export function wordCount(text: string): number {
  if (!text) return 0
  // Strip HTML tags for counting
  const plain = text.replace(/<[^>]*>/g, '').replace(/\s+/g, '')
  return plain.length
}
