'use client';

import React, { useState } from 'react';
import { Trash2, Video, Check, Tag, Play } from 'lucide-react';
import { Question, OptionLetter } from '@/types/project';

interface QuestionCardProps {
  question: Question;
  topics?: string[];
  isSelected: boolean;
  onSelectToggle: (id: string) => void;
  onUpdate: (updated: Question) => void;
  onDelete: (id: string) => void;
}

export default function QuestionCard({
  question,
  topics = [],
  isSelected,
  onSelectToggle,
  onUpdate,
  onDelete,
}: QuestionCardProps) {
  const [topicInput, setTopicInput] = useState(question.topic);
  const [isCustomTopic, setIsCustomTopic] = useState(
    topics.length > 0 && !topics.includes(question.topic)
  );

  const handleSelectTopic = (val: string) => {
    if (val === '__custom__') {
      setIsCustomTopic(true);
    } else {
      setIsCustomTopic(false);
      setTopicInput(val);
      onUpdate({ ...question, topic: val });
    }
  };

  const handleCustomTopicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTopicInput(e.target.value);
    onUpdate({ ...question, topic: e.target.value });
  };

  const handleAnswerSelect = (option: OptionLetter) => {
    onUpdate({
      ...question,
      correctAnswer: question.correctAnswer === option ? null : option,
    });
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onUpdate({
        ...question,
        videoUrl: dataUrl,
        videoFileName: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className={`relative bg-white rounded-2xl border transition-all shadow-sm ${
        isSelected ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/10' : 'border-slate-200'
      }`}
    >
      {/* Top Header Tag */}
      <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/60 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onSelectToggle(question.id)}
            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
          />
          <span className="bg-slate-900 text-white text-xs font-extrabold px-2.5 py-1 rounded-md tracking-wide">
            {question.yearTag}
          </span>
        </div>
        <button
          onClick={() => onDelete(question.id)}
          className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
          title="Soruyu Sil"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Question MEB Image Preview */}
        <div className="relative border border-slate-100 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center p-2 min-h-[160px] select-none">
          <img
            src={question.imageDataUrl}
            alt={question.yearTag}
            className="max-h-64 object-contain rounded"
          />
        </div>

        {/* Topic Input / Select */}
        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Tag className="w-3 h-3 text-slate-400" /> Konu:
          </label>
          {topics.length > 0 && !isCustomTopic ? (
            <select
              value={question.topic}
              onChange={(e) => handleSelectTopic(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
              <option value="__custom__">➕ Özel Konu Gir...</option>
            </select>
          ) : (
            <div className="flex gap-1.5">
              <input
                type="text"
                value={topicInput}
                onChange={handleCustomTopicChange}
                placeholder="Örn: Fiilimsiler"
                className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {topics.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCustomTopic(false)}
                  className="text-[11px] font-bold bg-slate-200 hover:bg-slate-300 px-2 rounded-lg text-slate-700 whitespace-nowrap"
                  title="Listeden Seç"
                >
                  Listeden Seç
                </button>
              )}
            </div>
          )}
        </div>

        {/* Correct Answer Selection */}
        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">
            Doğru Cevap:
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(['A', 'B', 'C', 'D'] as OptionLetter[]).map((option) => {
              const isCorrect = question.correctAnswer === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleAnswerSelect(option)}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all flex items-center justify-center gap-1 ${
                    isCorrect
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md scale-[1.02]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400 hover:bg-blue-50/50'
                  }`}
                >
                  {isCorrect && <Check className="w-3.5 h-3.5" />} {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Solution Video Section */}
        <div className="pt-2 border-t border-slate-100">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Video className="w-3.5 h-3.5 text-blue-600" /> Çözüm Videosu (MP4):
          </label>
          {question.videoUrl ? (
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 p-2.5 rounded-xl text-xs font-medium">
              <span className="truncate flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" /> Video Yüklendi
              </span>
              <label className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer">
                Değiştir
                <input type="file" accept="video/mp4" onChange={handleVideoUpload} className="hidden" />
              </label>
            </div>
          ) : (
            <label className="border border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/40 rounded-xl p-2.5 text-center cursor-pointer block transition-all">
              <input type="file" accept="video/mp4" onChange={handleVideoUpload} className="hidden" />
              <span className="text-xs font-semibold text-slate-600 flex items-center justify-center gap-1.5">
                <Video className="w-4 h-4 text-slate-400" /> Dosya Seç (MP4)
              </span>
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
