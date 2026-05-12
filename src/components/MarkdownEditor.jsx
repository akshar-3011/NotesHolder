import { useEffect, useRef } from "react";
import { markdown } from "@codemirror/lang-markdown";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorView, keymap } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { EditorState } from "@codemirror/state";

export default function MarkdownEditor({ initialValue, onChange, editorCommandRef }) {
  const containerRef = useRef(null);
  const viewRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const fillParentTheme = EditorView.theme({
      "&": { height: "100%" },
      ".cm-scroller": { overflow: "auto" }
    });

    const extensions = [
      markdown(),
      oneDark,
      fillParentTheme,
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap]),
      EditorView.lineWrapping,
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          onChange(update.state.doc.toString());
        }
      }),
    ];

    const state = EditorState.create({
      doc: initialValue,
      extensions,
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });

    viewRef.current = view;

    if (editorCommandRef) {
      editorCommandRef.current = view;
    }

    return () => {
      view.destroy();
      viewRef.current = null;
      if (editorCommandRef) {
        editorCommandRef.current = null;
      }
    };
  }, []); // Run only once on mount

  return <div ref={containerRef} className="h-full" />;
}
