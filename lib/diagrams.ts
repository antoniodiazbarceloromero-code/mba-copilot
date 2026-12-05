/**
 * Diagrams the AI draws from the student's documents. The model writes them as `mermaid`
 * code blocks; the page takes them out of the answer and draws them in a side panel.
 */

/** Added to the student's instructions on each question (their saved Settings stay as they are). */
export const DIAGRAM_INSTRUCTION = `

Diagrams: when the student asks for a diagram, or a process, framework or relationship in the
excerpts is much clearer as a picture, add at most one diagram in a \`\`\`mermaid code block, using
a flowchart or a mindmap. Draw only what the excerpts say. Keep it under 12 nodes, put every
label in double quotes, and do not add links, images or styling. Still answer in words.`;

const DIAGRAM_BLOCK = /```mermaid[^\n]*\n([\s\S]*?)```/g;

/** An answer without its diagram blocks, and the diagrams' code. Unfinished blocks stay in the text. */
export function splitDiagrams(answer: string): { text: string; diagrams: string[] } {
  const diagrams: string[] = [];
  const text = answer.replace(DIAGRAM_BLOCK, (_block, code: string) => {
    if (code.trim()) diagrams.push(code.trim());
    return '';
  });
  return { text: text.replace(/\n{3,}/g, '\n\n').trim(), diagrams };
}

/**
 * Whether a diagram is safe to draw. Uploaded documents can steer what the model writes, so
 * anything that could make the browser contact another site, or change how diagrams are
 * drawn, is refused.
 */
export function isSafeDiagram(code: string): boolean {
  return !/:\/\/|url\s*\(|<\s*img|\bimg\s*:|%%\s*\{|^\s*---|@import/i.test(code);
}
