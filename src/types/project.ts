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
  topics: string[]; // List of subject topics defined by user (e.g. ["Çarpanlar ve Katlar", "Üslü İfadeler"])
  scormVersion: '1.2' | '2004';
  theme: 'light' | 'dark';
  passThreshold: number; // percentage, e.g. 50
  maxAttempts: number; // 1, 2, 3 or 99 (unlimited)
}

export const DEFAULT_SUBJECT_PRESETS: Record<string, string[]> = {
  Matematik: [
    'Çarpanlar ve Katlar',
    'Üslü İfadeler',
    'Kareköklü İfadeler',
    'Veri İşleme',
    'Olasılık',
    'Cebirsel İfadeler ve Özdeşlikler',
    'Doğrusal Denklemler',
    'Eşitsizlikler',
    'Üçgenler',
    'Eşlik ve Benzerlik',
    'Dönüşüm Geometrisi',
    'Geometrik Cisimler',
  ],
  Türkçe: [
    'Fiilimsiler (Eylemsiler)',
    'Sözcükte Anlam',
    'Cümlede Anlam',
    'Paragrafta Anlam',
    'Cümlenin Ögeleri',
    'Fiilde Çatı',
    'Cümle Türleri',
    'Yazım Kuralları',
    'Noktalama İşaretleri',
    'Metin Türleri ve Söz Sanatları',
    'Anlatım Bozuklukları',
  ],
  'Fen Bilimleri': [
    'Mevsimler ve İklim',
    'DNA ve Genetik Kod',
    'Basınç',
    'Madde ve Endüstri',
    'Basit Makineler',
    'Enerji Dönüşümleri ve Çevre Bilimi',
    'Elektrik Yükleri ve Elektrik Enerjisi',
  ],
  'T.C. İnkılap Tarihi': [
    'Bir Kahraman Doğuyor',
    'Milli Uyanış: Bağımsızlık Yolında Atılan Adımlar',
    'Milli Bir Destan: Ya İstiklal Ya Ölüm!',
    'Atatürkçülük ve Çağdaşlaşan Türkiye',
    'Demokratikleşme Çabaları',
    'Atatürk Dönemi Türk Dış Politikası',
    'Atatürk\'ün Ölümü ve Sonrası',
  ],
  İngilizce: [
    'Friendship',
    'Teen Life',
    'In The Kitchen',
    'On The Phone',
    'The Internet',
    'Adventures',
    'Tourism',
    'Chores',
    'Science',
    'Natural Forces',
  ],
  'Din Kültürü': [
    'Kader İnancı',
    'Zekat ve Sadaka',
    'Din ve Hayat',
    'Hz. Muhammed\'in Örnekliği',
    'Kur\'an-ı Kerim ve Özellikleri',
  ],
};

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
