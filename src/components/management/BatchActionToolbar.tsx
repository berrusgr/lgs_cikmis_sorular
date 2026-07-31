'use client';

import React, { useState } from 'react';
import { CheckSquare, Tag, Trash2, ArrowRight } from 'lucide-react';

interface BatchActionToolbarProps {
  totalCount: number;
  selectedIds: string[];
  topics?: string[];
  onSelectAll: () => void;
  onSelectFirstN: (n: number) => void;
  onClearSelection: () => void;
  onApplyTopic: (topic: string) => void;
  onDeleteSelected: () => void;
}

export default function BatchActionToolbar({
  totalCount,
  selectedIds,
  topics = [],
  onSelectAll,
  onSelectFirstN,
  onClearSelection,
  onApplyTopic,
  onDeleteSelected,
}: BatchActionToolbarProps) {
  const [topicInput, setTopicInput] = useState(topics[0] || '');
  const [countN, setCountN] = useState<number>(5);

  const selectedCount = selectedIds.length;

  const handleApplyTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim()) return;
    onApplyTopic(topicInput.trim());
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 mb-6 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      {/* Selection buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold bg-blue-600 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5">
          <CheckSquare className="w-4 h-4" /> {selectedCount} / {totalCount} Seçili
        </span>

        <button
          onClick={onSelectAll}
          className="text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg transition-colors"
        >
          Tümünü Seç
        </button>

        <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1">
          <button
            onClick={() => onSelectFirstN(countN)}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 px-2 py-0.5"
          >
            İlk {countN} Soruyu Seç
          </button>
          <input
            type="number"
            min={1}
            max={totalCount}
            value={countN}
            onChange={(e) => setCountN(parseInt(e.target.value) || 1)}
            className="w-10 text-xs font-bold text-center bg-slate-900 text-white rounded border border-slate-700 p-0.5"
          />
        </div>

        {selectedCount > 0 && (
          <button
            onClick={onClearSelection}
            className="text-xs font-semibold text-slate-400 hover:text-white px-2 py-1"
          >
            Temizle
          </button>
        )}
      </div>

      {/* Batch Topic Assignment */}
      {selectedCount > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleApplyTopic} className="flex items-center gap-2">
            <div className="relative">
              <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 z-10" />
              {topics.length > 0 ? (
                <select
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs font-semibold bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[180px]"
                >
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Seçilenlere Konu Ata..."
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs font-semibold bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-1.5 rounded-xl transition-all flex items-center gap-1"
            >
              Ata <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <button
            onClick={onDeleteSelected}
            className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 text-xs font-bold px-3 py-1.5 rounded-xl transition-all flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> Seçilenleri Sil
          </button>
        </div>
      )}
    </div>
  );
}
