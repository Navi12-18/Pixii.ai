/**
 * Plain-text cleanup for UI. Not a full markdown parser — removes common
 * tokens so model output reads cleanly in report cards.
 */
export function stripMarkdownForDisplay(text: string): string {
  let s = text;

  // fenced code blocks
  s = s.replace(/```[\s\S]*?```/g, (block) => block.replace(/```\w*\n?/g, "").replace(/```/g, "").trim());

  // ATX headings
  s = s.replace(/^#{1,6}\s+/gm, "");

  // links [label](url) -> label
  s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  // images ![alt](url) -> alt
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");

  // bold / italic (repeat to catch nested-ish patterns)
  for (let i = 0; i < 3; i++) {
    s = s.replace(/\*\*([^*]+)\*\*/g, "$1");
    s = s.replace(/__([^_]+)__/g, "$1");
    s = s.replace(/\*([^*]+)\*/g, "$1");
    s = s.replace(/_([^_]+)_/g, "$1");
  }

  // inline code
  s = s.replace(/`([^`]+)`/g, "$1");

  // horizontal rules
  s = s.replace(/^[-*_]{3,}\s*$/gm, "");

  // leftover heading markers at line starts
  s = s.replace(/^#{1,6}\s*/gm, "");

  return s.replace(/\n{3,}/g, "\n\n").trim();
}
