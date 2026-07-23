export type OptionLetter = 'A' | 'B' | 'C' | 'D';

export interface Hotspot {
  option: OptionLetter;
  x: number; // percentage 0-100 relative to question card
  y: number; // percentage 0-100 relative to question card
  width: number; // percentage 0-100
  height: number; // percentage 0-100
}

export interface CropBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Question {
  id: string;
  pdfName: string;
  yearTag: string; // e.g. "2024 LGS • Soru 7"
  pageNumber: number;
  questionNumber: number;
  imageDataUrl: string; // base64 or object URL of cropped question image
  topic: string; // e.g. "Üslü İfadeler"
  correctAnswer: OptionLetter | null;
  videoUrl?: string; // base64 or blob URL of MP4 solution video
  videoFileName?: string;
  hotspots: Hotspot[];
  cropBox?: CropBox;
  createdAt: number;
}

export interface ProjectMetadata {
  id: string;
  title: string;
  subject: string;
  grade: string;
  scormVersion: '1.2' | '2004';
  theme: 'light' | 'dark';
  passThreshold: number; // percentage, e.g. 50
  maxAttempts: number; // 1, 2, 3 or 99 (unlimited)
}

export interface PdfPageImage {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
}

export interface PdfDocumentInfo {
  id: string;
  name: string;
  yearTagPrefix: string; // e.g. "2024 LGS" or "2023 LGS Örnek Sorular"
  pageCount: number;
  pages: PdfPageImage[];
}

export interface StudentAnswer {
  questionId: string;
  selectedOption: OptionLetter | null;
  isCorrect: boolean;
  timeSpentSeconds: number;
}
