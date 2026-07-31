'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, Play, Sparkles, RefreshCw, Eye, Keyboard } from 'lucide-react';
import { Question, ProjectMetadata, OptionLetter } from '@/types/project';
import confetti from 'canvas-confetti';

interface ExamPlayerProps {
  project: ProjectMetadata;
  questions: Question[];
  onExitPreview?: () => void;
}

export default function ExamPlayer({ project, questions, onExitPreview }: ExamPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionLetter>>({});
  const [isFinished, setIsFinished] = useState(false);

  // Modal Popups
  const [viewQuestion, setViewQuestion] = useState<Question | null>(null);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

  const currentQuestion = questions[currentIndex];

  const handleSelectOption = (questionId: string, option: OptionLetter) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFinished || !currentQuestion) return;
      const key = e.key.toUpperCase();
      if (key === 'A' || key === '1') handleSelectOption(currentQuestion.id, 'A');
      else if (key === 'B' || key === '2') handleSelectOption(currentQuestion.id, 'B');
      else if (key === 'C' || key === '3') handleSelectOption(currentQuestion.id, 'C');
      else if (key === 'D' || key === '4') handleSelectOption(currentQuestion.id, 'D');
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, currentQuestion, isFinished]);

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleFinish = () => {
    setIsFinished(true);

    let correct = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) {
        correct++;
      }
    });

    const score = questions.length > 0 ? (correct / questions.length) * 100 : 0;
    if (score >= (project.passThreshold || 50)) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  if (!questions.length) {
    return (
      <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
        <p className="text-slate-500 font-semibold text-sm">Önizleme yapılacak soru bulunamadı.</p>
      </div>
    );
  }

  let correctCount = 0;
  let wrongCount = 0;
  let emptyCount = 0;

  questions.forEach((q) => {
    const ans = answers[q.id];
    if (!ans) {
      emptyCount++;
    } else if (ans === q.correctAnswer) {
      correctCount++;
    } else {
      wrongCount++;
    }
  });

  const totalScore = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const isPassed = totalScore >= (project.passThreshold || 50);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            {project.subject} • {project.grade}
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-1">{project.title}</h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-extrabold bg-slate-900 text-white px-3 py-1.5 rounded-xl shadow-sm">
            Soru {currentIndex + 1} / {questions.length}
          </span>
          {onExitPreview && (
            <button
              onClick={onExitPreview}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-colors"
            >
              Editöre Dön
            </button>
          )}
        </div>
      </div>

      {!isFinished ? (
        /* Active Question Display */
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-md relative overflow-hidden space-y-6">
          {/* Question Image Container */}
          <div className="relative rounded-xl border border-slate-100 overflow-hidden bg-white select-none max-h-[60vh] flex items-center justify-center">
            <img
              src={currentQuestion.imageDataUrl}
              alt={currentQuestion.yearTag}
              className="max-w-full max-h-[60vh] w-auto h-auto object-contain block pointer-events-none"
            />

            {/* Year Tag Badge */}
            <div className="absolute bottom-3 right-3 bg-slate-900/80 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-lg backdrop-blur-sm pointer-events-none">
              {currentQuestion.yearTag}
            </div>
          </div>

          {/* BOTTOM OPTION SELECTOR BAR (Clean Letters A, B, C, D) */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                Cevabınızı Seçin:
              </span>
              <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1">
                <Keyboard className="w-3.5 h-3.5 text-slate-400" /> Klavye: A, B, C, D veya 1, 2, 3, 4
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {(['A', 'B', 'C', 'D'] as OptionLetter[]).map((option) => {
                const isSelected = answers[currentQuestion.id] === option;
                return (
                  <button
                    key={option}
                    onClick={() => handleSelectOption(currentQuestion.id, option)}
                    className={`py-3.5 rounded-xl border-2 font-black text-xl transition-all duration-150 flex items-center justify-center cursor-pointer shadow-sm ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 ring-4 ring-blue-500/30 scale-[1.04] shadow-md'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 hover:scale-[1.02]'
                    }`}
                  >
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-800 font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Önceki Soru
            </button>

            {currentIndex === questions.length - 1 ? (
              <button
                onClick={handleFinish}
                className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" /> Sınavı Bitir
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg transition-all flex items-center gap-1.5"
              >
                Sonraki Soru <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Result Screen */
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xl text-center space-y-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-50 text-blue-600 rounded-3xl mb-2">
            <span className="text-3xl font-extrabold">%{totalScore}</span>
          </div>

          <div>
            <h3 className="text-2xl font-bold text-slate-900">
              {isPassed ? 'Tebrikler, Sınavı Başarıyla Tamamladınız!' : 'Sınav Tamamlandı'}
            </h3>
            <p className="text-slate-500 text-sm mt-1">
              Başarı Eşiği: %{project.passThreshold || 50} • Durum: {isPassed ? 'BAŞARILI' : 'BAŞARISIZ'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <p className="text-xs font-semibold text-slate-500">Doğru</p>
              <p className="text-lg font-extrabold text-emerald-600">{correctCount}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Yanlış</p>
              <p className="text-lg font-extrabold text-red-600">{wrongCount}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Boş</p>
              <p className="text-lg font-extrabold text-slate-600">{emptyCount}</p>
            </div>
          </div>

          <div className="text-left border border-slate-200 rounded-xl overflow-hidden max-h-80 overflow-y-auto">
            <div className="bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 border-b border-slate-200">
              Soru İnceleme & Çözüm Listesi
            </div>
            {questions.map((q, idx) => {
              const ans = answers[q.id] || 'Boş';
              const isCorrect = ans === q.correctAnswer;
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between px-4 py-3 border-b border-slate-100 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        Soru {idx + 1} ({q.topic})
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Cevabınız: <b className="text-slate-700">{ans}</b> | Doğru Cevap:{' '}
                        <b className="text-emerald-700">{q.correctAnswer || '-'}</b>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setViewQuestion(q)}
                      className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Gör
                    </button>
                    {q.videoUrl && (
                      <button
                        onClick={() => setActiveVideoUrl(q.videoUrl || null)}
                        className="text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5 fill-blue-600" /> Çözüm Videosu
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => {
              setIsFinished(false);
              setCurrentIndex(0);
              setAnswers({});
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition-all inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" /> Sınavı Tekrar Başlat
          </button>
        </div>
      )}

      {/* Pop-up: View Question Image */}
      {viewQuestion && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
            <h4 className="text-lg font-bold text-slate-900">{viewQuestion.yearTag}</h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50 p-2">
              <img src={viewQuestion.imageDataUrl} alt="Soru Görseli" className="w-full h-auto rounded" />
            </div>
            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl text-xs font-medium text-slate-700">
              <span>
                Doğru Cevap: <b className="text-emerald-600 font-bold">{viewQuestion.correctAnswer || '-'}</b>
              </span>
              <span>Konu: {viewQuestion.topic}</span>
            </div>
            <button
              onClick={() => setViewQuestion(null)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl"
            >
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* Pop-up: Solution Video Modal */}
      {activeVideoUrl && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-3xl w-full text-center space-y-4 shadow-2xl">
            <h4 className="text-lg font-bold text-slate-900 flex items-center justify-center gap-2">
              <Play className="w-5 h-5 text-blue-600 fill-blue-600" /> Soru Çözüm Videosu
            </h4>
            <div className="rounded-xl overflow-hidden bg-black max-h-[450px]">
              <video src={activeVideoUrl} controls autoPlay className="w-full h-full object-contain" />
            </div>
            <button
              onClick={() => setActiveVideoUrl(null)}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl"
            >
              Kapat
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
