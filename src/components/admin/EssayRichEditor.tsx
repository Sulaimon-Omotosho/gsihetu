"use client";

import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";
import {
  BackgroundColor,
  Color,
  FontFamily,
  FontSize,
  TextStyle,
} from "@tiptap/extension-text-style";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Highlighter,
  Italic,
  List,
  ListOrdered,
  Quote,
  RotateCcw,
  Underline as UnderlineIcon,
} from "lucide-react";

interface EssayRichEditorProps {
  value: string;
  onChange: (html: string) => void;
  onClearDraft?: () => void;
}

const FONTS = [
  { label: "Editorial Serif", value: "Georgia, 'Times New Roman', serif" },
  { label: "Clean Sans", value: "system-ui, -apple-system, sans-serif" },
  { label: "Mono Ledger", value: "ui-monospace, SFMono-Regular, monospace" },
];

const SIZES = ["14px", "16px", "18px", "20px", "24px", "30px"];

const COLORS = [
  "#18181b",
  "#7c2d12",
  "#991b1b",
  "#1e3a8a",
  "#14532d",
  "#713f12",
];

export default function EssayRichEditor({
  value,
  onChange,
  onClearDraft,
}: EssayRichEditorProps) {
  const [textColor, setTextColor] = useState("#18181b");
  const [highlightColor, setHighlightColor] = useState("#fef08a");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      BackgroundColor,
      FontFamily,
      FontSize,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "min-h-[280px] w-full px-4 py-3.5 text-base leading-relaxed text-ink focus:outline-none prose prose-sm max-w-none",
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getHTML());
    },
  });

  // Sync when a saved draft is restored or cleared from outside
  useEffect(() => {
    if (!editor) return;
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  if (!editor) return null;

  const activeFont =
    (editor.getAttributes("textStyle").fontFamily as string | undefined) ?? "";
  const activeSize =
    (editor.getAttributes("textStyle").fontSize as string | undefined) ??
    "16px";

  return (
    <div className="overflow-hidden rounded-xl border border-rule/90 bg-paper shadow-2xs transition-all duration-200 focus-within:border-accent/60 focus-within:bg-paper-subtle/20 focus-within:ring-2 focus-within:ring-accent/20">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-rule/80 bg-paper-subtle/45 px-3 py-2">
        <select
          aria-label="Font family"
          value={activeFont}
          onChange={(e) => {
            const v = e.target.value;
            if (!v) editor.chain().focus().unsetFontFamily().run();
            else editor.chain().focus().setFontFamily(v).run();
          }}
          className="h-8 rounded-lg border border-rule/80 bg-paper px-2 text-xs text-ink focus:border-accent/60 focus:outline-none"
        >
          <option value="">Default Font</option>
          {FONTS.map((f) => (
            <option key={f.label} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Font size"
          value={activeSize}
          onChange={(e) =>
            editor.chain().focus().setFontSize(e.target.value).run()
          }
          className="h-8 rounded-lg border border-rule/80 bg-paper px-2 font-mono text-xs text-ink focus:border-accent/60 focus:outline-none"
        >
          {SIZES.map((sz) => (
            <option key={sz} value={sz}>
              {sz}
            </option>
          ))}
        </select>

        <div className="mx-0.5 h-5 w-px bg-rule/80" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
            editor.isActive("bold")
              ? "bg-ink text-paper"
              : "text-ink-muted hover:bg-paper hover:text-ink"
          }`}
          aria-label="Bold"
        >
          <Bold className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
            editor.isActive("italic")
              ? "bg-ink text-paper"
              : "text-ink-muted hover:bg-paper hover:text-ink"
          }`}
          aria-label="Italic"
        >
          <Italic className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
            editor.isActive("underline")
              ? "bg-ink text-paper"
              : "text-ink-muted hover:bg-paper hover:text-ink"
          }`}
          aria-label="Underline"
        >
          <UnderlineIcon className="h-3.5 w-3.5" />
        </button>

        <div className="mx-0.5 h-5 w-px bg-rule/80" />

        {/* Text color picker + quick swatches */}
        <label
          title="Text color"
          className="flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-rule/80 bg-paper px-2"
        >
          <input
            type="color"
            value={textColor}
            onChange={(e) => {
              setTextColor(e.target.value);
              editor.chain().focus().setColor(e.target.value).run();
            }}
            className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
          />
          <span className="font-mono text-[10px] uppercase text-ink-muted">
            Color
          </span>
        </label>

        <div className="hidden items-center gap-1 sm:flex">
          {COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => {
                setTextColor(hex);
                editor.chain().focus().setColor(hex).run();
              }}
              aria-label={`Set text color ${hex}`}
              className="h-4 w-4 cursor-pointer rounded-full border border-rule transition-transform hover:scale-110"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>

        {/* Highlight */}
        <label
          title="Highlight color"
          className="flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-rule/80 bg-paper px-2"
        >
          <Highlighter className="h-3.5 w-3.5 text-ink-muted" />
          <input
            type="color"
            value={highlightColor}
            onChange={(e) => {
              setHighlightColor(e.target.value);
              editor.chain().focus().setBackgroundColor(e.target.value).run();
            }}
            className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
          />
        </label>

        <div className="mx-0.5 h-5 w-px bg-rule/80" />

        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-paper hover:text-ink"
          aria-label="Align left"
        >
          <AlignLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-paper hover:text-ink"
          aria-label="Align center"
        >
          <AlignCenter className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-paper hover:text-ink"
          aria-label="Align right"
        >
          <AlignRight className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-paper hover:text-ink"
          aria-label="Bullet list"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-paper hover:text-ink"
          aria-label="Numbered list"
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted hover:bg-paper hover:text-ink"
          aria-label="Blockquote"
        >
          <Quote className="h-3.5 w-3.5" />
        </button>

        {onClearDraft && (
          <button
            type="button"
            onClick={onClearDraft}
            className="ml-auto inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-rule/80 bg-paper px-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" />
            Clear Draft
          </button>
        )}
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}
