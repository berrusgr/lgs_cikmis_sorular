'use client';

import React, { useState } from 'react';
import { Download, Loader2, CheckCircle2, FileArchive } from 'lucide-react';
import { ProjectMetadata, Question } from '@/types/project';
import { generateScorm12Package } from '@/lib/scormGenerator';

interface ScormExportButtonProps {
  project: ProjectMetadata;
  questions: Question[];
  label?: string;
}

export default function ScormExportButton({ project, questions, label }: ScormExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleExport = async () => {
    if (!questions.length) return;
    setIsExporting(true);
    setIsSuccess(false);

    try {
      const zipBlob = await generateScorm12Package(project, questions);
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');

      const cleanTitle = (project.title || 'meb-scorm-paketi')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-');

      link.href = url;
      link.download = `eba-scorm-1.2-${cleanTitle}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 4000);
    } catch (err) {
      console.error('SCORM Üretme Hatası:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleExport}
        disabled={isExporting || questions.length === 0}
        className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 disabled:opacity-40 text-white font-extrabold text-xs px-6 py-3 rounded-xl shadow-lg transition-all flex items-center gap-2"
      >
        {isExporting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> SCORM Paketçisi Hazırlanıyor...
          </>
        ) : isSuccess ? (
          <>
            <CheckCircle2 className="w-4 h-4 text-white" /> EBA SCORM ZIP İndirildi!
          </>
        ) : (
          <>
            <FileArchive className="w-4 h-4" /> {label || "EBA'ya Yüklenebilir SCORM 1.2 Oluştur (.zip)"}
          </>
        )}
      </button>
    </div>
  );
}
