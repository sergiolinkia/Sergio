export type CanvasMode = 'text' | 'draw';

export type FontFamily = 'sans' | 'serif' | 'mono';

export type FontSize = 'sm' | 'base' | 'lg' | 'xl' | '2xl';

export type ThemeMode = 'light' | 'dark';

export interface TextCanvasState {
  content: string;
  fontFamily: FontFamily;
  fontSize: FontSize;
}

export interface DrawCanvasState {
  color: string;
  width: number;
}

export interface PresetTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  type: CanvasMode;
  content?: string; // for text presets
}
