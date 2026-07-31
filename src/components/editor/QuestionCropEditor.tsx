'use client';

import React, { useState, useRef } from 'react';
import { Crop, Plus, ChevronLeft, ChevronRight, Tag, Loader2, Sparkles } from 'lucide-react';
import { PdfDocumentInfo, Question } from '@/types/project';
import { cropQuestionImage } from '@/lib/pdfProcessor';
import { analyzeQuestionTopic } from '@/lib/topicAnalyzer';

interface QuestionCropEditorProps {
  documents: PdfDocumentInfo[];
  topics?: string[];
  onUpdateDocPrefix: (docId: string, prefix: string) => void;
  onQuestionAdded: (question: Question) => void;
}

export default function QuestionCropEditor({
  documents,
  topics = [],
  onUpdateDocPrefix,
  onQuestionAdded,
}: QuestionCropEditorProps) {
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id || '');
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [selectedTopic, setSelectedTopic] = useState<string>(topics[0] || 'Genel Konu');

  const activeDoc = documents.find((d) => d.id === selectedDocId) || documents[0];
  const activePage = activeDoc?.pages[currentPageIndex];

  // Drag selection box state (pixel relative to displayed canvas)
  const [cropBox, setCropBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const startPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [questionNum, setQuestionNum] = useState<number>(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Handle Dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    startPos.current = { x, y };
    setIsDragging(true);
    setCropBox({ x, y, w: 0, h: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    const x = Math.min(startPos.current.x, currentX);
    const y = Math.min(startPos.current.y, currentY);
    const w = Math.abs(currentX - startPos.current.x);
    const h = Math.abs(currentY - startPos.current.y);

    setCropBox({ x, y, w, h });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Generate Question Card
  const handleCreateQuestion = async () => {
    if (!activePage || !cropBox || !imgRef.current || !activeDoc) return;

    const displayedW = imgRef.current.clientWidth;
    const displayedH = imgRef.current.clientHeight;

    const scaleX = activePage.width / displayedW;
    const scaleY = activePage.height / displayedH;

    const realCrop = {
      x: Math.round(cropBox.x * scaleX),
      y: Math.round(cropBox.y * scaleY),
      width: Math.round(cropBox.w * scaleX),
      height: Math.round(cropBox.h * scaleY),
    };

    try {
      setIsAnalyzing(true);
      const croppedDataUrl = await cropQuestionImage(activePage.dataUrl, realCrop);

      // Guess the topic using AI (OCR + Keyword match)
      const guessedTopic = await analyzeQuestionTopic(croppedDataUrl, topics);
      const finalTopic = guessedTopic || selectedTopic || topics[0] || 'Genel Konu';

      if (guessedTopic && guessedTopic !== selectedTopic) {
        setSelectedTopic(guessedTopic); // update dropdown for next time
      }

      // Construct year tag: "2024 LGS • Soru 1"
      const prefix = (activeDoc.yearTagPrefix || activeDoc.name.replace(/\.pdf$/i, '')).trim();
      const yearTag = `${prefix} • Soru ${questionNum}`;

      const newQuestion: Question = {
        id: `q_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        pdfName: activeDoc.name,
        yearTag,
        pageNumber: activePage.pageNumber,
        questionNumber: questionNum,
        imageDataUrl: croppedDataUrl,
        topic: finalTopic,
        correctAnswer: null,
        hotspots: [],
        createdAt: Date.now(),
      };

      onQuestionAdded(newQuestion);
      setQuestionNum((prev) => prev + 1);
      setCropBox(null);
    } catch (err) {
      console.error('Kırpma hatası:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (!documents.length || !activeDoc) {
    return null;
  }

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      {/* Top Header & Document Tag Config Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Crop className="w-5 h-5 text-blue-600" /> Soru Bölme & Kırpma Editörü
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            PDF için etiketi bir kere belirleyin, o PDF'ten seçeceğiniz her soruya otomatik yapıştırılacaktır.
          </p>
        </div>

        {/* Kitapçık Etiketi ve Sayfa Seçici Bar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Document Picker */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1.5">
            <span className="text-xs font-bold text-slate-500 px-2">PDF:</span>
            <select
              value={selectedDocId}
              onChange={(e) => {
                setSelectedDocId(e.target.value);
                setCurrentPageIndex(0);
              }}
              className="text-xs font-bold bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {documents.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} ({doc.pageCount} Sayfa)
                </option>
              ))}
            </select>
          </div>

          {/* Document Year/Label Tag Input */}
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-xl p-1.5">
            <Tag className="w-4 h-4 text-blue-600 ml-1" />
            <span className="text-xs font-bold text-blue-900">Kitapçık Etiketi:</span>
            <input
              type="text"
              value={activeDoc.yearTagPrefix || ''}
              onChange={(e) => onUpdateDocPrefix(activeDoc.id, e.target.value)}
              placeholder="Örn: 2024 LGS"
              className="text-xs font-extrabold bg-white border border-blue-300 text-blue-900 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 w-36 shadow-sm"
            />
          </div>

          {/* Page Navigation */}
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-xl p-1">
            <button
              disabled={currentPageIndex === 0}
              onClick={() => setCurrentPageIndex((prev) => prev - 1)}
              className="p-1 text-slate-600 hover:text-blue-600 disabled:opacity-30"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-700 px-2">
              Sayfa {currentPageIndex + 1} / {activeDoc.pageCount}
            </span>
            <button
              disabled={currentPageIndex >= activeDoc.pageCount - 1}
              onClick={() => setCurrentPageIndex((prev) => prev + 1)}
              className="p-1 text-slate-600 hover:text-blue-600 disabled:opacity-30"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* PDF Visual Canvas View */}
      <div className="relative flex justify-center bg-slate-900 rounded-xl p-4 overflow-auto max-h-[750px] min-h-[400px]">
        {activePage && (
          <div
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className="relative select-none cursor-crosshair inline-block shadow-2xl rounded"
          >
            <img
              ref={imgRef}
              src={activePage.dataUrl}
              alt={`Sayfa ${activePage.pageNumber}`}
              className="max-w-full h-auto block rounded"
              draggable={false}
            />

            {/* Selection Bounding Box */}
            {cropBox && cropBox.w > 0 && cropBox.h > 0 && (
              <div
                className="absolute border-2 border-blue-500 bg-blue-500/15 pointer-events-none rounded shadow-lg"
                style={{
                  left: `${cropBox.x}px`,
                  top: `${cropBox.y}px`,
                  width: `${cropBox.w}px`,
                  height: `${cropBox.h}px`,
                }}
              >
                <div className="absolute -top-7 left-0 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow whitespace-nowrap">
                  {activeDoc.yearTagPrefix || 'Etiket'} • Soru {questionNum}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Bar */}
      {cropBox && cropBox.w > 10 && cropBox.h > 10 && (
        <div className="flex flex-wrap items-center justify-between gap-4 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-blue-900">Soru No:</span>
              <input
                type="number"
                min={1}
                value={questionNum}
                onChange={(e) => setQuestionNum(parseInt(e.target.value) || 1)}
                className="w-16 text-xs font-bold text-center border border-blue-300 rounded-lg p-1.5 bg-white text-slate-800"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-blue-900">Konu:</span>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="text-xs font-bold bg-white border border-blue-300 rounded-lg px-2.5 py-1.5 text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[200px]"
              >
                {topics.length > 0 ? (
                  topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))
                ) : (
                  <option value="Genel Konu">Genel Konu</option>
                )}
              </select>
            </div>

            <span className="text-xs font-extrabold text-blue-800 bg-blue-200/60 px-3 py-1 rounded-lg">
              Etiket: {activeDoc.yearTagPrefix || 'Etiket'} • Soru {questionNum}
            </span>
          </div>

                <button
                  onClick={handleCreateQuestion}
                  disabled={isAnalyzing}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-2.5 px-4 rounded-xl transition-all shadow-sm shadow-blue-600/20"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Konu Analiz Ediliyor...
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      Kırp & Soru Olarak Ekle
                    </>
                  )}
                </button>
        </div>
      )}
    </div>
  );
}
