'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  FileUp,
  Crop,
  Layers,
  Eye,
  Settings,
  Sparkles,
} from 'lucide-react';
import { PdfDocumentInfo, Question, ProjectMetadata } from '@/types/project';
import PdfUploader from '@/components/pdf/PdfUploader';
import QuestionCropEditor from '@/components/editor/QuestionCropEditor';
import QuestionCard from '@/components/management/QuestionCard';
import BatchActionToolbar from '@/components/management/BatchActionToolbar';
import ExamPlayer from '@/components/student/ExamPlayer';
import ScormExportButton from '@/components/scorm/ScormExportButton';

export default function Home() {
  // Project Info State
  const [project, setProject] = useState<ProjectMetadata>({
    id: `proj_${Date.now()}`,
    title: '8. Sınıf Matematik 2024 LGS Soru Bankası',
    subject: 'Matematik',
    grade: '8. Sınıf',
    scormVersion: '1.2',
    theme: 'light',
    passThreshold: 50,
    maxAttempts: 99,
  });

  // Navigation Active Tab
  const [activeTab, setActiveTab] = useState<
    'project' | 'upload' | 'crop' | 'manage' | 'preview' | 'export'
  >('upload');

  // Loaded PDFs & Questions State
  const [pdfDocs, setPdfDocs] = useState<PdfDocumentInfo[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);

  // Handlers
  const handlePdfsLoaded = (docs: PdfDocumentInfo[]) => {
    setPdfDocs(docs);
    if (docs.length > 0) {
      setActiveTab('crop');
    }
  };

  const handleUpdateDocPrefix = (docId: string, prefix: string) => {
    setPdfDocs((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, yearTagPrefix: prefix } : d))
    );
  };

  const handleQuestionAdded = (newQ: Question) => {
    setQuestions((prev) => [...prev, newQ]);
  };

  const handleQuestionUpdate = (updated: Question) => {
    setQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
  };

  const handleQuestionDelete = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setSelectedQuestionIds((prev) => prev.filter((sId) => sId !== id));
  };

  // Batch Handlers
  const handleSelectAll = () => {
    setSelectedQuestionIds(questions.map((q) => q.id));
  };

  const handleSelectFirstN = (n: number) => {
    setSelectedQuestionIds(questions.slice(0, n).map((q) => q.id));
  };

  const handleClearSelection = () => {
    setSelectedQuestionIds([]);
  };

  const handleApplyTopicBatch = (topic: string) => {
    setQuestions((prev) =>
      prev.map((q) => (selectedQuestionIds.includes(q.id) ? { ...q, topic } : q))
    );
  };

  const handleDeleteSelectedBatch = () => {
    setQuestions((prev) => prev.filter((q) => !selectedQuestionIds.includes(q.id)));
    setSelectedQuestionIds([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Header & Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-slate-900 flex items-center gap-2">
                MEB PDF → SCORM Dönüştürücü{' '}
                <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  EBA Uyumlu
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                {project.title} • {questions.length} Soru
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ScormExportButton project={project} questions={questions} />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Navigation Step Wizard Bar */}
        <nav className="bg-white rounded-2xl border border-slate-200 p-2 shadow-sm grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          <button
            onClick={() => setActiveTab('upload')}
            className={`py-3 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'upload'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileUp className="w-4 h-4" /> 1. PDF Yükle
          </button>

          <button
            onClick={() => setActiveTab('crop')}
            disabled={pdfDocs.length === 0}
            className={`py-3 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 disabled:opacity-40 ${
              activeTab === 'crop'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Crop className="w-4 h-4" /> 2. Soru Bölme
          </button>

          <button
            onClick={() => setActiveTab('manage')}
            disabled={questions.length === 0}
            className={`py-3 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 disabled:opacity-40 ${
              activeTab === 'manage'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" /> 3. Soru Yönetimi ({questions.length})
          </button>

          <button
            onClick={() => setActiveTab('preview')}
            disabled={questions.length === 0}
            className={`py-3 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 disabled:opacity-40 ${
              activeTab === 'preview'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Eye className="w-4 h-4" /> 4. Canlı Önizle
          </button>

          <button
            onClick={() => setActiveTab('project')}
            className={`py-3 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'project'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4" /> 5. Ayarlar
          </button>
        </nav>

        {/* Tab 1: PDF Upload */}
        {activeTab === 'upload' && (
          <div className="space-y-6">
            <PdfUploader onPdfsLoaded={handlePdfsLoaded} />

            {/* Workflow Banner */}
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="bg-blue-500/20 text-blue-300 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-blue-400/30 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Kitapçık Etiketleri Otomatik Yapıştırılır
                </span>
                <h3 className="text-xl font-bold">MEB Standart PDF Formatıyla Uyumlu</h3>
                <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                  Yüklenen her PDF için kitapçık etiketini (Örn: 2024 LGS) bir kez girin, seçilen tüm sorulara otomatik olarak yansıtılsın.
                </p>
              </div>

              {pdfDocs.length > 0 && (
                <button
                  onClick={() => setActiveTab('crop')}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs px-6 py-3 rounded-xl shadow-lg transition-all whitespace-nowrap"
                >
                  Soru Bölme Editörüne Geç →
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Question Crop Editor */}
        {activeTab === 'crop' && (
          <div className="space-y-6">
            <QuestionCropEditor
              documents={pdfDocs}
              onUpdateDocPrefix={handleUpdateDocPrefix}
              onQuestionAdded={handleQuestionAdded}
            />

            {questions.length > 0 && (
              <div className="flex justify-between items-center bg-blue-50 border border-blue-200 rounded-2xl p-4">
                <span className="text-xs font-bold text-blue-900">
                  Toplam {questions.length} soru kartı oluşturuldu!
                </span>
                <button
                  onClick={() => setActiveTab('manage')}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition-all"
                >
                  Soru Yönetim Paneline Geç ({questions.length}) →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Question Management */}
        {activeTab === 'manage' && (
          <div className="space-y-6">
            <BatchActionToolbar
              totalCount={questions.length}
              selectedIds={selectedQuestionIds}
              onSelectAll={handleSelectAll}
              onSelectFirstN={handleSelectFirstN}
              onClearSelection={handleClearSelection}
              onApplyTopic={handleApplyTopicBatch}
              onDeleteSelected={handleDeleteSelectedBatch}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {questions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  isSelected={selectedQuestionIds.includes(q.id)}
                  onSelectToggle={(id) => {
                    setSelectedQuestionIds((prev) =>
                      prev.includes(id) ? prev.filter((sId) => sId !== id) : [...prev, id]
                    );
                  }}
                  onUpdate={handleQuestionUpdate}
                  onDelete={handleQuestionDelete}
                />
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Live Student Preview */}
        {activeTab === 'preview' && (
          <ExamPlayer
            project={project}
            questions={questions}
            onExitPreview={() => setActiveTab('manage')}
          />
        )}

        {/* Tab 5: Project Settings */}
        {activeTab === 'project' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm max-w-2xl mx-auto space-y-6">
            <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">
              Proje ve SCORM Ayarları
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Proje Adı</label>
                <input
                  type="text"
                  value={project.title}
                  onChange={(e) => setProject({ ...project, title: e.target.value })}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Ders</label>
                  <input
                    type="text"
                    value={project.subject}
                    onChange={(e) => setProject({ ...project, subject: e.target.value })}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">Sınıf</label>
                  <input
                    type="text"
                    value={project.grade}
                    onChange={(e) => setProject({ ...project, grade: e.target.value })}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">SCORM Versiyonu</label>
                  <select
                    value={project.scormVersion}
                    onChange={(e) =>
                      setProject({
                        ...project,
                        scormVersion: e.target.value as '1.2' | '2004',
                      })
                    }
                    className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="1.2">SCORM 1.2 (EBA Tam Uyumlu)</option>
                    <option value="2004">SCORM 2004 (4th Edition)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 mb-1 block">
                    Başarı Eşiği (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={project.passThreshold}
                    onChange={(e) =>
                      setProject({
                        ...project,
                        passThreshold: parseInt(e.target.value) || 50,
                      })
                    }
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 font-medium">
        T.C. MEB EBA Standartlarına %100 Uyumlu Dijital Soru Bankası & SCORM Oluşturucu Engine
      </footer>
    </div>
  );
}
