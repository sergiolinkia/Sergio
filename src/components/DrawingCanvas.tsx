import React, { useRef, useEffect, useState } from 'react';
import { Undo2, Trash2, Download, Circle, Eraser, Sparkles } from 'lucide-react';

interface DrawingCanvasProps {
  color: string;
  width: number;
  onColorChange: (color: string) => void;
  onWidthChange: (width: number) => void;
  isDark: boolean;
}

export default function DrawingCanvas({
  color,
  width,
  onColorChange,
  onWidthChange,
  isDark,
}: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [undoPointer, setUndoPointer] = useState(-1);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Core drawing state
  const lastX = useRef(0);
  const lastY = useRef(0);

  // Palette swatches
  const palette = [
    { name: 'Charcoal', value: isDark ? '#F3F4F6' : '#1F2937' },
    { name: 'Classic Slate', value: '#6B7280' },
    { name: 'Cobalt Blue', value: '#3B82F6' },
    { name: 'Crimson Red', value: '#EF4444' },
    { name: 'Emerald', value: '#10B981' },
    { name: 'Amber', value: '#F59E0B' },
    { name: 'Royal Indigo', value: '#6366F1' },
  ];

  const widths = [2, 5, 10, 20, 30];

  // Show status notification
  const showNotification = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => {
      setStatusMsg((prev) => (prev === msg ? null : prev));
    }, 2500);
  };

  // Resize handler with backup of canvas pixel content
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: containerWidth, height: containerHeight } = entry.contentRect;
        
        // Take temporary snapshot of the canvas if it contains anything
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        if (tempCtx) {
          tempCtx.drawImage(canvas, 0, 0);
        }

        // Set high-DPI scaling
        const dpr = window.devicePixelRatio || 1;
        canvas.style.width = `${containerWidth}px`;
        canvas.style.height = `${containerHeight}px`;
        canvas.width = containerWidth * dpr;
        canvas.height = containerHeight * dpr;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(dpr, dpr);
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          
          // Restore drawing
          ctx.drawImage(tempCanvas, 0, 0, containerWidth, containerHeight);
        }
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  // Initialize canvas settings (and run first time)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }

    // Try loading saved canvas state from localStorage
    const savedCanvas = localStorage.getItem('blank_canvas_drawing');
    if (savedCanvas) {
      const img = new Image();
      img.onload = () => {
        const dpr = window.devicePixelRatio || 1;
        const width = canvas.width / dpr;
        const height = canvas.height / dpr;
        ctx?.drawImage(img, 0, 0, width, height);
        // Initialize history
        setHistory([savedCanvas]);
        setUndoPointer(0);
      };
      img.src = savedCanvas;
    }
  }, []);

  // Sync canvas lines on config change
  const setupContext = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
  };

  // Push snapshot to undo stack
  const saveState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL();

    // Trim stack if we had undone states
    const newHistory = history.slice(0, undoPointer + 1);
    newHistory.push(dataUrl);

    // Keep history at reasonable size (max 20)
    if (newHistory.length > 20) {
      newHistory.shift();
    }

    setHistory(newHistory);
    setUndoPointer(newHistory.length - 1);
    
    // Auto-save sketch
    localStorage.setItem('blank_canvas_drawing', dataUrl);
  };

  // Draw handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setupContext(ctx);

    // Get coordinates
    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    lastX.current = x;
    lastY.current = y;
    setIsDrawing(true);

    // Draw single dot on click/tap
    ctx.beginPath();
    ctx.arc(x, y, width / 2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.closePath();
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return;
      // Prevent scrolling while drawing on mobile
      if (e.cancelable) e.preventDefault();
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(lastX.current, lastY.current);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.closePath();

    lastX.current = x;
    lastY.current = y;
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveState();
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    localStorage.removeItem('blank_canvas_drawing');
    
    // Reset undo/redo state
    setHistory([]);
    setUndoPointer(-1);
    showNotification('Canvas cleared');
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || undoPointer < 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newPointer = undoPointer - 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (newPointer >= 0) {
      const img = new Image();
      img.onload = () => {
        const dpr = window.devicePixelRatio || 1;
        const width = canvas.width / dpr;
        const height = canvas.height / dpr;
        ctx.drawImage(img, 0, 0, width, height);
        setUndoPointer(newPointer);
        localStorage.setItem('blank_canvas_drawing', history[newPointer]);
      };
      img.src = history[newPointer];
    } else {
      setUndoPointer(-1);
      localStorage.removeItem('blank_canvas_drawing');
    }
    showNotification('Undo applied');
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Create temporary styled background wrapper
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) return;

    // Draw background color (ivory white or slate grey to make sketch downloadable with solid back)
    tempCtx.fillStyle = isDark ? '#121211' : '#FBFBFA';
    tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
    
    // Draw sketch on top
    tempCtx.drawImage(canvas, 0, 0);

    const link = document.createElement('a');
    link.download = `blank-canvas-sketch-${Date.now()}.png`;
    link.href = tempCanvas.toDataURL('image/png');
    link.click();
    showNotification('Sketch exported');
  };

  return (
    <div id="drawing-workspace" className="flex flex-col h-full relative">
      {/* Canvas Toolbars */}
      <div id="canvas-actions-bar" className="flex flex-wrap items-center justify-between gap-3 p-3 bg-stone-50/80 dark:bg-stone-900/80 backdrop-blur-md border-b border-stone-200/50 dark:border-stone-800/50 rounded-t-2xl z-20">
        
        {/* Colors & Brush tools */}
        <div id="brush-colors-group" className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-stone-100 dark:bg-stone-800/80 rounded-lg">
            {palette.map((item) => (
              <button
                key={item.name}
                id={`brush-color-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => onColorChange(item.value)}
                title={item.name}
                className={`relative w-6 h-6 rounded-full cursor-pointer transition-transform hover:scale-110 flex items-center justify-center`}
                style={{ backgroundColor: item.value }}
              >
                {color === item.value && (
                  <span className="absolute w-2 h-2 rounded-full bg-stone-400 mix-blend-difference" />
                )}
              </button>
            ))}
            
            {/* Eraser Button */}
            <button
              id="brush-eraser"
              onClick={() => onColorChange(isDark ? '#121211' : '#FBFBFA')}
              title="Eraser"
              className={`w-6 h-6 rounded-full flex items-center justify-center cursor-pointer transition-all hover:scale-110 ${
                color === (isDark ? '#121211' : '#FBFBFA') 
                  ? 'bg-stone-300 dark:bg-stone-600 border border-stone-400' 
                  : 'hover:bg-stone-200 dark:hover:bg-stone-700'
              }`}
            >
              <Eraser className="w-3.5 h-3.5 text-stone-600 dark:text-stone-300" />
            </button>
          </div>
        </div>

        {/* Brush Sizes */}
        <div id="brush-sizes-group" className="flex items-center gap-2">
          <span className="text-xs text-stone-500 font-mono">Stroke:</span>
          <div className="flex items-center gap-1.5 p-1 bg-stone-100 dark:bg-stone-800/80 rounded-lg">
            {widths.map((sz) => (
              <button
                key={sz}
                id={`brush-size-${sz}`}
                onClick={() => onWidthChange(sz)}
                className={`w-6 h-6 rounded-md flex items-center justify-center transition-all ${
                  width === sz 
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs border border-stone-200/80 dark:border-stone-600' 
                    : 'text-stone-400 hover:text-stone-600 dark:hover:text-stone-300'
                }`}
                title={`Width ${sz}px`}
              >
                <Circle 
                  className="fill-current text-stone-700 dark:text-stone-300"
                  style={{ width: `${Math.max(4, sz / 2)}px`, height: `${Math.max(4, sz / 2)}px` }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Action Controls */}
        <div id="canvas-operations-group" className="flex items-center gap-2">
          <button
            id="btn-undo"
            onClick={handleUndo}
            disabled={undoPointer < 0}
            className={`p-1.5 rounded-lg border border-stone-200/50 dark:border-stone-800/80 bg-white dark:bg-stone-800 shadow-2xs hover:bg-stone-50 dark:hover:bg-stone-700/80 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`}
            title="Undo stroke"
          >
            <Undo2 className="w-4 h-4 text-stone-700 dark:text-stone-200" />
          </button>

          <button
            id="btn-clear"
            onClick={clearCanvas}
            className="p-1.5 rounded-lg border border-stone-200/50 dark:border-stone-800/80 bg-white dark:bg-stone-800 shadow-2xs hover:bg-red-50 dark:hover:bg-red-950/25 hover:border-red-200/80 hover:text-red-500 transition-colors cursor-pointer"
            title="Clear entire canvas"
          >
            <Trash2 className="w-4 h-4 text-stone-700 dark:text-stone-200 hover:text-red-500 dark:hover:text-red-400" />
          </button>

          <button
            id="btn-download"
            onClick={downloadCanvas}
            className="p-1.5 rounded-lg border border-stone-200/50 dark:border-stone-800/80 bg-white dark:bg-stone-800 shadow-2xs hover:bg-stone-50 dark:hover:bg-stone-700/80 transition-colors cursor-pointer"
            title="Save as PNG image"
          >
            <Download className="w-4 h-4 text-stone-700 dark:text-stone-200" />
          </button>
        </div>
      </div>

      {/* Actual Drawing Stage Container */}
      <div 
        ref={containerRef} 
        id="drawing-surface-container" 
        className="flex-1 relative cursor-crosshair overflow-hidden touch-none"
      >
        <canvas
          ref={canvasRef}
          id="drawing-interactive-canvas"
          className="absolute inset-0 block"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />
        
        {/* Draw Instructions overlay */}
        {history.length === 0 && (
          <div id="canvas-hint" className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-6 select-none animate-pulse">
            <Sparkles className="w-8 h-8 text-stone-300 dark:text-stone-700 mb-2" />
            <p className="text-sm font-sans font-medium text-stone-400 dark:text-stone-600">
              Interactive Sketchpad
            </p>
            <p className="text-xs text-stone-400/80 dark:text-stone-600/80 max-w-[240px] mt-1">
              Draw smoothly using your cursor or touchscreen
            </p>
          </div>
        )}
      </div>

      {/* Floating Canvas Status notification */}
      {statusMsg && (
        <div 
          id="canvas-status-notification"
          className="absolute bottom-4 right-4 bg-stone-900/95 dark:bg-stone-100/95 text-stone-100 dark:text-stone-900 px-3 py-1.5 rounded-lg text-xs font-mono shadow-md z-30 animate-fade-in pointer-events-none"
        >
          {statusMsg}
        </div>
      )}
    </div>
  );
}
