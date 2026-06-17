import { createHash } from 'node:crypto'
import type { ClipboardItemMetadata, ClipboardItemType } from './types'

const CODE_PATTERNS = [
  /\b(import|export|from|require)\b.*['"`]/,
  /\b(function|class|interface|type|enum)\b\s+\w/,
  /\b(const|let|var)\s+\w+\s*=/,
  /\b(def|fn|pub|struct|impl|package)\b\s+\w/,
  /\b(public|private|protected)\s+(static\s+)?(void|int|string|bool)/,
  /^\s*#include\s+[<"]/m,
  /^\s*<\?php/m,
  /^\s*SELECT\s+.+\s+FROM\s+/im,
  /^\s*(if|for|while|switch)\s*\(/m,
  /=>|::|\(\)\s*\{|;\s*$/m,
]

const LANGUAGE_PATTERNS: Array<[RegExp, string]> = [
  [/\bimport\s+.+from\s+['"][^'"]+['"]/, 'typescript'],
  [/:\s*(string|number|boolean|void|any)\b/, 'typescript'],
  [/^#!\/usr\/bin\/env python/m, 'python'],
  [/\bdef\s+\w+\s*\(/, 'python'],
  [/^package\s+\w+/m, 'go'],
  [/\bfunc\s+\w+\s*\(/, 'go'],
  [/^use\s+[\w:]+;/m, 'rust'],
  [/\bfn\s+\w+\s*\(/, 'rust'],
  [/<\?php/, 'php'],
  [/\bpublic\s+class\s+\w+/, 'java'],
  [/#include\s+[<"]/, 'cpp'],
  [/\bconsole\.log\s*\(/, 'javascript'],
  [/\bSELECT\b.+\bFROM\b/i, 'sql'],
  [/^---\s*$/m, 'yaml'],
  [/^\s*\w[\w-]*:\s*.+$/m, 'yaml'],
  [/^\s*\{[\s\S]*"[\w-]+"\s*:/m, 'json'],
]

export function hashBuffer(buffer: Buffer): string {
  return createHash('sha256').update(buffer).digest('hex').slice(0, 16)
}

export function detectContentType(text: string): Exclude<ClipboardItemType, 'image'> {
  const trimmed = text.trim()
  if (!trimmed) {
    return 'text'
  }

  const lines = trimmed.split('\n')
  const multiLine = lines.length >= 2
  const hasBrackets = /[{}()[\];]/.test(trimmed)
  const matchCount = CODE_PATTERNS.filter((pattern) => pattern.test(trimmed)).length

  if (matchCount >= 2 || (multiLine && hasBrackets) || (matchCount >= 1 && hasBrackets)) {
    return 'code'
  }

  return 'text'
}

export function detectLanguage(text: string): string | undefined {
  for (const [pattern, language] of LANGUAGE_PATTERNS) {
    if (pattern.test(text)) {
      return language
    }
  }
  return undefined
}

export function buildTextMetadata(text: string, type: Exclude<ClipboardItemType, 'image'>): ClipboardItemMetadata {
  const metadata: ClipboardItemMetadata = {
    preview: text.slice(0, 120),
  }

  if (type === 'code') {
    metadata.language = detectLanguage(text)
  }

  return metadata
}

export function buildImageMetadata(base64: string): ClipboardItemMetadata {
  return {
    mimeType: 'image/png',
    preview: `image:${base64.slice(0, 24)}...`,
  }
}
