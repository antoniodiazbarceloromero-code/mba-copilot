'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { isSafeDiagram } from '@/lib/diagrams';

export interface DiagramItem {
  key: string;
  question: string;
  code: string;
}

function Diagram({ code }: { code: string }) {
  const id = `diagram-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const safe = isSafeDiagram(code);

  useEffect(() => {
    if (!safe) return;
    let cancelled = false;
    // The drawing library is large, so it loads only once there is a diagram to draw.
    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'neutral',
          suppressErrorRendering: true,
        });
        const result = await mermaid.render(id, code);
        if (!cancelled) setSvg(result.svg);
      })
      .catch((err) => {
        console.error('Diagram could not be drawn:', err);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [code, id, safe]);

  if (!safe || failed) {
    return (
      <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        This diagram couldn&apos;t be drawn. Ask again for a simpler one.
      </p>
    );
  }
  if (svg === null) return <p className="text-xs text-slate-500">Drawing...</p>;
  // Mermaid cleans the SVG it returns when securityLevel is 'strict'.
  return <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: svg }} />;
}

export default function DiagramPanel({
  items,
  onClose,
}: {
  items: DiagramItem[];
  onClose: () => void;
}) {
  return (
    <aside
      aria-label="Diagrams"
      className="fixed inset-y-0 right-0 z-40 w-full sm:w-96 lg:static lg:z-auto flex-shrink-0 flex flex-col bg-white border-l border-slate-200"
    >
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <h2 className="font-semibold text-slate-800">Diagrams</h2>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded" title="Close diagrams">
          <X className="w-4 h-4 text-slate-500" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">
            No diagrams yet. Ask something like &ldquo;Draw a diagram of the main framework in my
            slides.&rdquo;
          </p>
        ) : (
          <>
            <p className="text-xs text-slate-500">
              Drawn by the AI from your documents, newest first. Check them against your files.
            </p>
            {items.map((item) => (
              <figure key={item.key} className="border border-slate-200 rounded-lg p-3">
                <figcaption className="text-xs font-semibold text-slate-700 mb-2">
                  {item.question}
                </figcaption>
                <Diagram code={item.code} />
              </figure>
            ))}
          </>
        )}
      </div>
    </aside>
  );
}
