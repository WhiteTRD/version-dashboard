'use client';

import { useEffect, useRef } from 'react';

type TradeArtifactEditorProps = {
  value: string;
  onChange: (nextValue: string) => void;
};

export function TradeArtifactEditor({ value, onChange }: TradeArtifactEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const nextValue = value || '<p></p>';

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== nextValue) {
      editorRef.current.innerHTML = nextValue;
    }
  }, [nextValue]);

  return (
    <div
      ref={editorRef}
      contentEditable
      role="textbox"
      aria-multiline="true"
      suppressContentEditableWarning
      className="min-h-24 rounded-2xl border border-border/70 bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-3 focus:ring-ring/20"
      onInput={(event) => {
        onChange(event.currentTarget.innerHTML);
      }}
      onBlur={(event) => {
        onChange(event.currentTarget.innerHTML || '<p></p>');
      }}
    />
  );
}
