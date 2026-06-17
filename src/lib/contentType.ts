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

export type EditableClipType = 'text' | 'code'

export function detectContentType(text: string): EditableClipType {
  const trimmed = text.trim()
  if (!trimmed) return 'text'

  const lines = trimmed.split('\n')
  const multiLine = lines.length >= 2
  const hasBrackets = /[{}()[\];]/.test(trimmed)
  const matchCount = CODE_PATTERNS.filter((pattern) => pattern.test(trimmed)).length

  if (matchCount >= 2 || (multiLine && hasBrackets) || (matchCount >= 1 && hasBrackets)) {
    return 'code'
  }

  return 'text'
}
