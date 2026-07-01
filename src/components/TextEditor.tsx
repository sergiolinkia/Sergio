import React, { useState, useEffect } from 'react';
import { Copy, Download, Sparkles, Check, Type, Eye, Edit2 } from 'lucide-react';
import { FontFamily, FontSize } from '../types';

interface TextEditorProps {
  content: string;
  onContentChange: (text: string) => void;
  fontFamily: FontFamily;
  onFontFamilyChange: (font: FontFamily) => void;
  fontSize: FontSize;
  onFontSizeChange: (size: FontSize) => void;
}

export default function TextEditor({
  content,
  onContentChange,
  fontFamily,
  onFontFamilyChange,
  fontSize,
  onFontSizeChange,
}: TextEditorProps) {
  const [copied, setCopied] = useState(false);
  const [showInspiration, setShowInspiration] = useState(false);
  const [activePrompt, setActivePrompt] = useState<string | null>(null);

  const inspirations = [
    {
      category: 'Reflect',
      text: 'What is one micro-achievement from today that brought you a sense of quiet satisfaction?',
    },
    {
      category: 'Brainstorm',
      text: 'Draft 5 ridiculous, impossible solutions to a minor problem you are currently facing.',
    },
    {
      category: 'Plan',
      text: 'List your top 3 needle-moving priorities for tomorrow, and the single step needed for each.',
    },
    {
      category: 'Freewrite',
      text: 'Describe the texture, sound, and smell of the room you are sitting in right now.',
    },
  ];

  // Helper stats
  const wordCount = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;
  const charCount = content.length;
  const readTime = Math.ceil(wordCount / 200); // 200 words per min avg

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `blank-canvas-note-${Date.now()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const applyInspiration = (text: string) => {
    const separator = content === '' ? '' : '\n\n---\n\n';
    onContentChange(content + separator + `_Prompt: ${text}_\n\n`);
    setShowInspiration(false);
  };

  // Font classes mapping
  const getFontFamilyClass = () => {
    switch (fontFamily) {
      case 'serif':
        return 'font-serif';
      case 'mono':
        return 'font-mono';
      case 'sans':
      default:
        return 'font-sans';
    }
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm':
        return 'text-sm leading-relaxed';
      case 'lg':
        return 'text-lg leading-relaxed md:text-xl';
      case 'xl':
        return 'text-xl leading-relaxed md:text-2xl';
      case '2xl':
        return 'text-2xl leading-relaxed md:text-3xl';
      case 'base':
      default:
        return 'text-base leading-relaxed md:text-lg';
    }
  };

  return (
    <div id="text-workspace" className="flex flex-col h-full relative">
      {/* Editor controls header */}
      <div id="editor-actions-bar" className="flex flex-wrap items-center justify-between gap-3 p-3 bg-stone-50/80 dark:bg-stone-900/80 backdrop-blur-md border-b border-stone-200/50 dark:border-stone-800/50 rounded-t-2xl z-20">
        
        {/* Font selections */}
        <div id="font-family-controls" className="flex items-center gap-1.5">
          <Type className="w-3.5 h-3.5 text-stone-400 dark:text-stone-500" />
          <div className="flex bg-stone-100 dark:bg-stone-800 p-0.5 rounded-lg text-xs">
            {(['sans', 'serif', 'mono'] as FontFamily[]).map((f) => (
              <button
                key={f}
                id={`font-family-btn-${f}`}
                onClick={() => onFontFamilyChange(f)}
                className={`px-2.5 py-1 rounded-md capitalize font-medium cursor-pointer transition-all ${
                  fontFamily === f
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-2xs border border-stone-200/80 dark:border-stone-600'
                    : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Font size selectors */}
        <div id="font-size-controls" className="flex items-center gap-1.5">
          <span className="text-xs text-stone-400 dark:text-stone-500">Size:</span>
          <div className="flex bg-stone-100 dark:bg-stone-800 p-0.5 rounded-lg text-xs">
            {(['sm', 'base', 'lg', 'xl'] as FontSize[]).map((sz) => (
              <button
                key={sz}
                id={`font-size-btn-${sz}`}
                onClick={() => onFontSizeChange(sz)}
                className={`px-2 py-1 rounded-md uppercase font-medium cursor-pointer transition-all ${
                  fontSize === sz
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-2xs border border-stone-200/80 dark:border-stone-600'
                    : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-300'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Note Operations */}
        <div id="note-operations-group" className="flex items-center gap-2">
          {/* Inspiration Generator */}
          <button
            id="btn-inspiration"
            onClick={() => setShowInspiration(!showInspiration)}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border border-stone-200/50 dark:border-stone-800/80 bg-white dark:bg-stone-800 shadow-2xs hover:bg-amber-50 dark:hover:bg-amber-950/25 transition-all cursor-pointer ${
              showInspiration ? 'border-amber-300/80 ring-2 ring-amber-100 dark:ring-amber-950/40 text-amber-700 dark:text-amber-400' : 'text-stone-700 dark:text-stone-200'
            }`}
            title="Writer's block inspiration prompts"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">Inspire Me</span>
          </button>

          {/* Copy */}
          <button
            id="btn-copy-text"
            onClick={handleCopy}
            disabled={!content}
            className={`p-1.5 rounded-lg border border-stone-200/50 dark:border-stone-800/80 bg-white dark:bg-stone-800 shadow-2xs hover:bg-stone-50 dark:hover:bg-stone-700/80 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`}
            title="Copy Note to Clipboard"
          >
            {copied ? (
              <Check className="w-4 h-4 text-emerald-500" />
            ) : (
              <Copy className="w-4 h-4 text-stone-700 dark:text-stone-200" />
            )}
          </button>

          {/* Download Markdown */}
          <button
            id="btn-download-text"
            onClick={handleDownload}
            disabled={!content}
            className={`p-1.5 rounded-lg border border-stone-200/50 dark:border-stone-800/80 bg-white dark:bg-stone-800 shadow-2xs hover:bg-stone-50 dark:hover:bg-stone-700/80 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`}
            title="Download draft as .md file"
          >
            <Download className="w-4 h-4 text-stone-700 dark:text-stone-200" />
          </button>
        </div>
      </div>

      {/* Main text area space */}
      <div id="textarea-container" className="flex-1 relative p-6 overflow-hidden">
        
        {/* Inspiration prompt panel popup */}
        {showInspiration && (
          <div 
            id="inspiration-panel" 
            className="absolute left-6 right-6 top-6 bg-stone-50/95 dark:bg-stone-900/95 backdrop-blur-md p-4 rounded-xl border border-stone-200/80 dark:border-stone-800/80 shadow-md z-30 max-w-lg"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono text-stone-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Choose a writing starting point
              </span>
              <button 
                id="close-inspiration-panel"
                onClick={() => setShowInspiration(false)}
                className="text-stone-400 hover:text-stone-600 text-xs"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {inspirations.map((item, idx) => (
                <button
                  key={idx}
                  id={`inspiration-prompt-${idx}`}
                  onClick={() => applyInspiration(item.text)}
                  className="p-2.5 text-left rounded-lg bg-white dark:bg-stone-800 border border-stone-200/60 dark:border-stone-700/80 hover:border-amber-400 dark:hover:border-amber-400 hover:bg-amber-50/10 transition-all text-xs cursor-pointer group"
                >
                  <span className="block font-mono font-bold text-[10px] text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">
                    {item.category}
                  </span>
                  <span className="text-stone-600 dark:text-stone-300 group-hover:text-stone-900 dark:group-hover:text-stone-100 line-clamp-2">
                    {item.text}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <textarea
          id="editor-textarea"
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder="Start writing down anything that occupies your mind. No filters, no judgments. Just clear thinking..."
          className={`w-full h-full bg-transparent resize-none focus:outline-hidden border-none text-stone-800 dark:text-stone-200 placeholder-stone-400/70 overflow-y-auto select-text ${getFontFamilyClass()} ${getFontSizeClass()}`}
        />
      </div>

      {/* Status metrics footer */}
      <div id="editor-metrics-footer" className="flex items-center justify-between px-6 py-3 border-t border-stone-200/30 dark:border-stone-800/30 bg-stone-50/30 dark:bg-stone-900/10 text-[11px] font-mono text-stone-400 select-none">
        <div className="flex items-center gap-4">
          <span id="metric-words">Words: <strong className="text-stone-600 dark:text-stone-300 font-medium">{wordCount}</strong></span>
          <span id="metric-chars">Characters: <strong className="text-stone-600 dark:text-stone-300 font-medium">{charCount}</strong></span>
        </div>
        <div className="flex items-center gap-1.5">
          <span id="metric-readtime">{readTime} min read</span>
        </div>
      </div>
    </div>
  );
}
