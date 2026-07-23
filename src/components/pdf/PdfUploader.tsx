'use client';

import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { processPdfFile } from '@/lib/pdfProcessor';
import { PdfDocumentInfo } from '@/types/project';

interface PdfUploaderProps {
  onPdfsLoaded: (docs: PdfDocumentInfo[]) => void;
}

export default function PdfUploader({ onPdfsLoaded }: PdfUploaderProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentFileName, setCurrentFileName] = useState('');
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [loadedDocs, setLoadedDocs] = useState<PdfDocumentInfo[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    const newDocs: PdfDocumentInfo[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type !== 'application/pdf') continue;

      setCurrentFileName(file.name);
      try {
        const docInfo = await processPdfFile(file, (curr, tot) => {
          setProgress({ current: curr, total: tot });
        });
        newDocs.push(docInfo);
      } catch (err) {
        console.error('PDF Okuma Hatası:', err);
      }
    }

    const updated = [...loadedDocs, ...newDocs];
    setLoadedDocs(updated);
    onPdfsLoaded(updated);
    setIsProcessing(false);
    setProgress(null);
    setCurrentFileName('');
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
      <div className="text-center max-w-xl mx-auto mb-6">
        <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-100 shadow-sm">
          <UploadCloud className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">MEB Soru Kitapçığı Yükleyin</h2>
        <p className="text-slate-600 text-sm mt-1">
          LGS, YKS veya MEB örnek soru PDF dosyalarını yükleyin. Sistem sayfaları otomatik olarak yüksek çözünürlüklü işleyecektir.
        </p>
      </div>

      {isProcessing ? (
        <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-6 text-center max-w-md mx-auto">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="font-semibold text-slate-800 text-sm">{currentFileName} İşleniyor...</p>
          {progress && (
            <div className="mt-3">
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-full transition-all duration-200"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
              <span className="text-xs text-slate-500 font-medium mt-1 inline-block">
                Sayfa {progress.current} / {progress.total}
              </span>
            </div>
          )}
        </div>
      ) : (
        <label className="group relative border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/30 transition-all rounded-xl p-8 text-center cursor-pointer block max-w-lg mx-auto">
          <input
            type="file"
            accept="application/pdf"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex flex-col items-center">
            <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full mb-3 shadow-sm inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Çoklu PDF Desteklenir
            </span>
            <p className="text-slate-800 font-semibold group-hover:text-blue-600 transition-colors">
              PDF Dosyalarını Seçin veya Sürükleyin
            </p>
            <p className="text-xs text-slate-500 mt-1">2022 LGS.pdf, 2023 LGS.pdf, 2024 LGS.pdf vb.</p>
          </div>
        </label>
      )}

      {loadedDocs.length > 0 && (
        <div className="mt-8 pt-6 border-t border-slate-100">
          <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Yüklenen Kitapçıklar ({loadedDocs.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {loadedDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl"
              >
                <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-slate-800 truncate">{doc.name}</p>
                  <p className="text-[11px] text-slate-500 font-medium">{doc.pageCount} Sayfa taptaze görüntülendi</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
