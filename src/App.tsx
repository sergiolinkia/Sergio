import React, { useState, useEffect } from 'react';
import { 
  SquarePen, 
  Palette, 
  Moon, 
  Sun, 
  Sparkles, 
  Undo, 
  FileText, 
  Layers, 
  Info,
  ExternalLink,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import { CanvasMode, FontFamily, FontSize, ThemeMode, PresetTemplate } from './types';
import TextEditor from './components/TextEditor';
import DrawingCanvas from './components/DrawingCanvas';

const PRESETS: PresetTemplate[] = [
  {
    id: 'empty-note',
    name: 'Empty Slate',
    icon: '📝',
    description: 'A completely clear page for open writing.',
    type: 'text',
    content: ''
  },
  {
    id: 'daily-gratitude',
    name: 'Daily Reflection',
    icon: '🌸',
    description: 'Three simple bullet points for morning or evening reflection.',
    type: 'text',
    content: '# Daily Reflection\n\nDate: ' + new Date().toLocaleDateString() + '\n\n1. What is one thing that went well today?\n- \n\n2. What is a challenge you navigated?\n- \n\n3. What are you looking forward to tomorrow?\n- \n'
  },
  {
    id: 'brain-dump',
    name: 'Brain Dump',
    icon: '⚡',
    description: 'Unstructured stream of consciousness layout.',
    type: 'text',
    content: '# Unfiltered Brain Dump\n\n- Write down every single thing on your mind right now without checking punctuation or structure:\n\n- [ ] Urgent task to schedule\n- [ ] Unresolved thought\n- [ ] Action item\n\n'
  },
  {
    id: 'meeting-points',
    name: 'Quick Memo',
    icon: '📌',
    description: 'Outline structure for professional or personal tasks.',
    type: 'text',
    content: '# Quick Memo / Agenda\n\n**Topic:** \n**Attendees:** \n\n## Action Items\n- [ ] Task A\n- [ ] Task B\n\n## Core Notes\n- \n- \n'
  },
  {
    id: 'drawing-blank',
    name: 'Sketch Canvas',
    icon: '🎨',
    description: 'A clean whiteboard for ideas, wireframes, and diagrams.',
    type: 'draw'
  }
];

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('blank_canvas_theme');
    return (saved as ThemeMode) || 'light';
  });

  // Mode state: text or drawing
  const [mode, setMode] = useState<CanvasMode>(() => {
    const saved = localStorage.getItem('blank_canvas_mode');
    return (saved as CanvasMode) || 'text';
  });

  // Text content state
  const [textContent, setTextContent] = useState(() => {
    const saved = localStorage.getItem('blank_canvas_text');
    return saved !== null ? saved : '# Welcome to your Blank Canvas\n\nThis is a distraction-free space for quiet, high-focus thinking and writing.\n\n### Features:\n- 📝 Switch between **Text Writing** and **Sketching** mode\n- 🌙 High-contrast Warm Light & Slate Dark themes\n- 💾 Automatic offline saving (all stays safe in your browser)\n- ✨ AI Inspiration prompts if you experience writer\'s block\n- 📤 Download drafts as `.md` or export drawings as `.png` images\n\n_Start by clearing this text, selecting a preset below, or clicking "Inspire Me" inside the text editor tools above._';
  });

  const [fontFamily, setFontFamily] = useState<FontFamily>('sans');
  const [fontSize, setFontSize] = useState<FontSize>('base');

  // Drawing config states
  const [brushColor, setBrushColor] = useState('#1F2937');
  const [brushWidth, setBrushWidth] = useState(5);

  const [showAbout, setShowAbout] = useState(false);

  // Apply dark class to body on change
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('blank_canvas_theme', theme);
  }, [theme]);

  // Sync mode and brush color defaults based on theme
  useEffect(() => {
    localStorage.setItem('blank_canvas_mode', mode);
    // Auto sync dark brush color if charcoal matches light theme charcoal
    if (mode === 'draw') {
      if (theme === 'dark' && brushColor === '#1F2937') {
        setBrushColor('#F3F4F6');
      } else if (theme === 'light' && brushColor === '#F3F4F6') {
        setBrushColor('#1F2937');
      }
    }
  }, [mode, theme]);

  // Auto-save text
  useEffect(() => {
    localStorage.setItem('blank_canvas_text', textContent);
  }, [textContent]);

  const handleApplyPreset = (preset: PresetTemplate) => {
    setMode(preset.type);
    if (preset.type === 'text') {
      setTextContent(preset.content || '');
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <div 
      id="app-root" 
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        theme === 'dark' ? 'grid-bg-dark text-stone-100' : 'grid-bg-light text-stone-900'
      }`}
    >
      {/* Upper Navigation Header */}
      <header 
        id="app-header" 
        className="w-full max-w-7xl mx-auto px-4 pt-5 pb-3 flex items-center justify-between gap-4 z-10"
      >
        <div id="brand-logo-title" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-stone-950 dark:bg-white text-white dark:text-stone-950 flex items-center justify-center font-bold font-sans shadow-md">
            ∅
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight font-sans">Blank Canvas</h1>
            <p className="text-[10px] text-stone-400 dark:text-stone-500 font-mono uppercase tracking-wider">distraction-free</p>
          </div>
        </div>

        {/* Central Switcher */}
        <div id="canvas-mode-switcher" className="flex bg-stone-100 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800/80 p-1 rounded-xl shadow-xs">
          <button
            id="switch-mode-text"
            onClick={() => setMode('text')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
              mode === 'text'
                ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-stone-100 shadow-sm border border-stone-200/40 dark:border-stone-700/60'
                : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-400'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Writing Pad</span>
          </button>
          
          <button
            id="switch-mode-draw"
            onClick={() => setMode('draw')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
              mode === 'draw'
                ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-stone-100 shadow-sm border border-stone-200/40 dark:border-stone-700/60'
                : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-400'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Sketchbook</span>
          </button>
        </div>

        {/* Right side controls */}
        <div id="header-utility-controls" className="flex items-center gap-2">
          <button
            id="btn-toggle-info"
            onClick={() => setShowAbout(!showAbout)}
            className="p-2 rounded-lg border border-stone-200/40 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800/80 text-stone-500 dark:text-stone-400 cursor-pointer shadow-3xs"
            title="How to Use & Credits"
          >
            <Info className="w-4 h-4" />
          </button>

          <button
            id="btn-toggle-theme"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-stone-200/40 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800/80 text-stone-500 dark:text-stone-400 cursor-pointer shadow-3xs"
            title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main id="app-workspace-main" className="flex-1 w-full max-w-5xl mx-auto px-4 py-2 flex flex-col min-h-0">
        
        {/* Info Box Popup */}
        {showAbout && (
          <div 
            id="about-card-info" 
            className="mb-4 bg-stone-50 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 p-5 rounded-2xl shadow-sm relative animate-fade-in"
          >
            <button 
              id="close-about-btn"
              onClick={() => setShowAbout(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer text-sm"
            >
              ✕
            </button>
            <h3 className="text-sm font-bold tracking-tight mb-2 flex items-center gap-1.5">
              💡 About Blank Canvas
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed mb-3">
              This applet provides an interactive, locally-persistent digital scratchpad. All state is automatically preserved locally in your browser's memory, offering an instant offline-first setup for creative thinking, drafting, drawing, and brainstorming.
            </p>
            <div className="flex flex-wrap gap-4 text-[11px] font-mono text-stone-400">
              <span>🔒 100% Client-Side Privacy</span>
              <span>⚡ No loading states</span>
              <span>💾 Automatic Auto-Save</span>
            </div>
          </div>
        )}

        {/* The Workspace Window */}
        <div 
          id="workspace-paper-frame" 
          className="flex-1 min-h-[480px] bg-white dark:bg-stone-950 border border-stone-200/80 dark:border-stone-900/90 rounded-2xl shadow-md flex flex-col overflow-hidden relative"
        >
          {mode === 'text' ? (
            <TextEditor
              content={textContent}
              onContentChange={setTextContent}
              fontFamily={fontFamily}
              onFontFamilyChange={setFontFamily}
              fontSize={fontSize}
              onFontSizeChange={setFontSize}
            />
          ) : (
            <DrawingCanvas
              color={brushColor}
              width={brushWidth}
              onColorChange={setBrushColor}
              onWidthChange={setBrushWidth}
              isDark={theme === 'dark'}
            />
          )}
        </div>

        {/* Presets and Starters Dock */}
        <div id="presets-dock-container" className="mt-5 mb-8">
          <div className="flex items-center gap-1.5 mb-2.5 px-1">
            <Layers className="w-3.5 h-3.5 text-stone-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">Quick-Start Templates</h2>
          </div>
          
          <div id="presets-list-grid" className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                id={`preset-card-${preset.id}`}
                onClick={() => handleApplyPreset(preset)}
                className="group p-3 text-left bg-white/70 dark:bg-stone-950/40 hover:bg-white dark:hover:bg-stone-950 border border-stone-200/50 dark:border-stone-900/60 hover:border-stone-300 dark:hover:border-stone-800 rounded-xl transition-all shadow-3xs hover:shadow-2xs cursor-pointer"
              >
                <div className="text-lg mb-1 group-hover:scale-110 transition-transform duration-200 w-fit">
                  {preset.icon}
                </div>
                <h4 className="text-xs font-semibold text-stone-800 dark:text-stone-200 group-hover:text-stone-950 dark:group-hover:text-white transition-colors">
                  {preset.name}
                </h4>
                <p className="text-[10px] text-stone-400 dark:text-stone-500 mt-1 line-clamp-2 leading-normal">
                  {preset.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Humble Footer */}
      <footer id="app-footer-credit" className="w-full text-center py-4 text-[10px] font-mono text-stone-400/80 dark:text-stone-600 border-t border-stone-200/20 dark:border-stone-900/25">
        Blank Canvas • Created for effortless, high-focus drafting.
      </footer>
    </div>
  );
}
