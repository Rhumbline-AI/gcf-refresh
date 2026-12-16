import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'

type LexicalData = Parameters<typeof convertLexicalToPlaintext>[0]['data']

export function richTextToPlainText(data: unknown): string {
  if (!data || typeof data !== 'object' || !('root' in data)) return ''
  return convertLexicalToPlaintext({ data: data as LexicalData })
    .replace(/\s+/g, ' ')
    .trim()
}

/** Trims to the last whole word under `max` characters, for meta descriptions and summaries. */
export function truncateText(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:–—-]+$/, '')}…`
}
