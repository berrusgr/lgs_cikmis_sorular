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
  Plus,
  X,
  Tag,
  ArrowRight,
  ArrowLeft,
  Save,
} from 'lucide-react';
import Link from 'next/link';
import {
  PdfDocumentInfo,
  Question,
  ProjectMetadata,
  DEFAULT_SUBJECT_PRESETS,
} from '@/types/project';
import PdfUploader from '@/components/pdf/PdfUploader';
import QuestionCropEditor from '@/components/editor/QuestionCropEditor';
import QuestionCard from '@/components/management/QuestionCard';
import BatchActionToolbar from '@/components/management/BatchActionToolbar';
import ExamPlayer from '@/components/student/ExamPlayer';
import ScormExportButton from '@/components/scorm/ScormExportButton';

import { useRouter } from 'next/navigation';

export default function ProjectEditor({ projectId, initialData }: { projectId: string, initialData: any }) {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  
  // Project Info State - Starts with default or initial data
  const [project, setProject] = useState<ProjectMetadata>(
    initialData?.data?.project || {
      id: projectId === 'new' ? `proj_${Date.now()}` : projectId,
      title: '8. Sınıf Türkçe LGS Soru Bankası',
      subject: 'Türkçe',
      grade: '8. Sınıf',
      topics: DEFAULT_SUBJECT_PRESETS['Türkçe'] || [],
      scormVersion: '1.2',
      theme: 'light',
      passThreshold: 50,
      maxAttempts: 99,
    }
  );

  // Navigation Active Tab - Starts at 'project' (Step 1)
  const [activeTab, setActiveTab] = useState<
    'project' | 'upload' | 'crop' | 'manage' | 'preview'
  >('project');

  // New topic input state for Step 1 manager
  const [newTopicInput, setNewTopicInput] = useState('');

  const [pdfDocs, setPdfDocs] = useState<PdfDocumentInfo[]>(initialData?.data?.pdfDocs || []);
  const [questions, setQuestions] = useState<Question[]>(initialData?.data?.questions || []);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [topicFilter, setTopicFilter] = useState<string>('Tümü');

  const questionsToExport = selectedQuestionIds.length > 0 
    ? questions.filter(q => selectedQuestionIds.includes(q.id))
    : questions;

  const compressBase64Image = (base64: string): Promise<string> => {
    return new Promise((resolve) => {
      if (!base64 || !base64.startsWith('data:image/png')) {
        return resolve(base64);
      }
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(base64);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(base64);
      img.src = base64;
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Compress legacy PNGs to JPEG before sending to server to prevent OOM
      const compressedQuestions = await Promise.all(
        questions.map(async (q) => {
          const newQ = { ...q };
          if (newQ.imageDataUrl) newQ.imageDataUrl = await compressBase64Image(newQ.imageDataUrl);
          // if there were other base64 fields, we'd compress them here too
          return newQ;
        })
      );

      const dataToSave = { project, pdfDocs, questions: compressedQuestions };
      
      const res = await fetch('/api/project/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          title: project.title,
          data: dataToSave
        })
      });

      if (!res.ok) {
        throw new Error('Save failed on server');
      }

      const result = await res.json();
      
      if (projectId === 'new' && result.id) {
        router.push(`/project/${result.id}`);
      } else {
        alert("Proje başarıyla kaydedildi.");
      }
    } catch (error) {
      console.error("Failed to save:", error);
      alert("Kaydetme işlemi başarısız oldu.");
    } finally {
      setIsSaving(false);
    }
  };

  // Subject & Topic Handlers
  const handleSubjectChange = (newSubject: string) => {
    const presetTopics = DEFAULT_SUBJECT_PRESETS[newSubject] || [];
    setProject((prev) => ({
      ...prev,
      subject: newSubject,
      title: `${prev.grade} ${newSubject} LGS Soru Bankası`,
      topics: presetTopics.length > 0 ? [...presetTopics] : prev.topics,
    }));
  };

  const handleAddTopic = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newTopicInput.trim();
    if (!trimmed) return;

    if (!project.topics.includes(trimmed)) {
      setProject((prev) => ({
        ...prev,
        topics: [...prev.topics, trimmed],
      }));
    }
    setNewTopicInput('');
  };

  const handleRemoveTopic = (topicToRemove: string) => {
    setProject((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t !== topicToRemove),
    }));
  };

  const handleLoadPresetTopics = (subjectName: string) => {
    const presets = DEFAULT_SUBJECT_PRESETS[subjectName];
    if (presets) {
      setProject((prev) => ({
        ...prev,
        subject: subjectName,
        topics: [...presets],
      }));
    }
  };

  // PDF & Question Handlers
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

  const filteredQuestionsForView = topicFilter === 'Tümü' 
    ? questions 
    : questions.filter(q => q.topic === topicFilter);

  // Batch Handlers
  const handleSelectAll = () => {
    setSelectedQuestionIds(filteredQuestionsForView.map((q) => q.id));
  };

  const handleSelectFirstN = (n: number) => {
    setSelectedQuestionIds(filteredQuestionsForView.slice(0, n).map((q) => q.id));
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
                {project.subject} • {project.title} • {questions.length} Soru
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-bold transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Dashboard'a Dön
            </Link>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold shadow-md shadow-green-500/20 transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Kaydediliyor...' : 'Projeyi Kaydet'}
            </button>
            <ScormExportButton 
              project={project} 
              questions={questionsToExport} 
              label={selectedQuestionIds.length > 0 
                ? `${selectedQuestionIds.length} Soru ile SCORM Oluştur` 
                : "Tüm Projeyi SCORM Yap"
              } 
            />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Navigation Step Wizard Bar */}
        <nav className="bg-white rounded-2xl border border-slate-200 p-2 shadow-sm grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          <button
            onClick={() => setActiveTab('project')}
            className={`py-3 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'project'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4" /> 1. Proje & Konular
          </button>

          <button
            onClick={() => setActiveTab('upload')}
            className={`py-3 px-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'upload'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileUp className="w-4 h-4" /> 2. PDF Yükle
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
            <Crop className="w-4 h-4" /> 3. Soru Kırpma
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
            <Layers className="w-4 h-4" /> 4. Sorular ({questions.length})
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
            <Eye className="w-4 h-4" /> 5. Canlı Önizle
          </button>
        </nav>

        {/* Step 1: Project & Topics Configuration (Initial Step) */}
        {activeTab === 'project' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-8 max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-600" /> 1. Adım: Ders & Konu Tanımlama
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Soru kartlarında açılır menüden hızlıca seçebilmek için dersinizi ve konularınızı belirleyin.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('upload')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2 self-start md:self-auto"
              >
                PDF Yükleme Adımına Geç <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields: Title, Subject, Grade */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1.5 block">Sınav / Paket Başlığı</label>
                <input
                  type="text"
                  value={project.title}
                  onChange={(e) => setProject({ ...project, title: e.target.value })}
                  placeholder="Örn: 8. Sınıf Türkçe LGS Soru Bankası"
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1.5 block">Ders Seçimi</label>
                <select
                  value={project.subject}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Türkçe">Türkçe</option>
                  <option value="Matematik">Matematik</option>
                  <option value="Fen Bilimleri">Fen Bilimleri</option>
                  <option value="T.C. İnkılap Tarihi">T.C. İnkılap Tarihi</option>
                  <option value="İngilizce">İngilizce</option>
                  <option value="Din Kültürü">Din Kültürü</option>
                  <option value="Özel Ders">Özel / Diğer Ders</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1.5 block">Sınıf / Seviye</label>
                <input
                  type="text"
                  value={project.grade}
                  onChange={(e) => setProject({ ...project, grade: e.target.value })}
                  placeholder="Örn: 8. Sınıf"
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Topic Management Section */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-blue-600" /> Konu Listesi ({project.topics.length} Konu)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Bu konular soru kartlarında açılır menü (dropdown) olarak listelenecektir.
                  </p>
                </div>

                {/* Preset Subject Topic Loader Buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-400">Şablon Yükle:</span>
                  {Object.keys(DEFAULT_SUBJECT_PRESETS).map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => handleLoadPresetTopics(subj)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                        project.subject === subj
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add New Topic Form */}
              <form onSubmit={handleAddTopic} className="flex gap-2">
                <input
                  type="text"
                  value={newTopicInput}
                  onChange={(e) => setNewTopicInput(e.target.value)}
                  placeholder="Örn: Fiilimsiler (Eylemsiler) veya yeni konu yazın..."
                  className="flex-1 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Konu Ekle
                </button>
              </form>

              {/* Topic Chips Grid */}
              <div className="flex flex-wrap gap-2 p-4 bg-slate-50 border border-slate-200 rounded-2xl min-h-[100px]">
                {project.topics.length > 0 ? (
                  project.topics.map((t, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 bg-white border border-slate-200 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-xl shadow-xs"
                    >
                      <Tag className="w-3 h-3 text-blue-500" />
                      {t}
                      <button
                        type="button"
                        onClick={() => handleRemoveTopic(t)}
                        className="text-slate-400 hover:text-red-600 p-0.5 rounded-md hover:bg-red-50 transition-colors"
                        title="Konuyu Sil"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic m-auto">
                    Henüz konu eklenmedi. Yukarıdan ders şablonu yükleyebilir veya yeni konu ekleyebilirsiniz.
                  </p>
                )}
              </div>
            </div>

            {/* SCORM Settings */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">SCORM Standardı</label>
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
                  <option value="1.2">SCORM 1.2 (MEB EBA %100 Tam Uyumlu)</option>
                  <option value="2004">SCORM 2004 (4th Edition)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">
                  Başarı Eşiği Barajı (%)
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
        )}

        {/* Step 2: PDF Upload */}
        {activeTab === 'upload' && (
          <div className="space-y-6">
            <PdfUploader onPdfsLoaded={handlePdfsLoaded} />

            {/* Workflow Banner */}
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="bg-blue-500/20 text-blue-300 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-blue-400/30 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Tanımlanan {project.topics.length} Konu Hazır
                </span>
                <h3 className="text-xl font-bold">MEB Standart PDF Formatıyla Uyumlu</h3>
                <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                  Yüklenen her PDF için kitapçık etiketini (Örn: 2024 LGS) bir kez girin, seçeceğiniz sorulara otomatik yapıştırılsın.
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

        {/* Step 3: Question Crop Editor */}
        {activeTab === 'crop' && (
          <div className="space-y-6">
            <QuestionCropEditor
              documents={pdfDocs}
              topics={project.topics}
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

        {/* Step 4: Question Management */}
        {activeTab === 'manage' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3">
                <label className="text-sm font-bold text-slate-700">Konuya Göre Filtrele:</label>
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block p-2.5"
                >
                  <option value="Tümü">Tüm Konular ({questions.length})</option>
                  {project.topics.map((t, idx) => {
                    const count = questions.filter(q => q.topic === t).length;
                    return (
                      <option key={idx} value={t}>
                        {t} ({count})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <BatchActionToolbar
              totalCount={filteredQuestionsForView.length}
              selectedIds={selectedQuestionIds}
              topics={project.topics}
              onSelectAll={handleSelectAll}
              onSelectFirstN={handleSelectFirstN}
              onClearSelection={handleClearSelection}
              onApplyTopic={handleApplyTopicBatch}
              onDeleteSelected={handleDeleteSelectedBatch}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredQuestionsForView.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  topics={project.topics}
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

        {/* Step 5: Live Student Preview */}
        {activeTab === 'preview' && (
          <ExamPlayer
            project={project}
            questions={questions}
            onExitPreview={() => setActiveTab('manage')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 font-medium">
        T.C. MEB EBA Standartlarına %100 Uyumlu Dijital Soru Bankası & SCORM Oluşturucu Engine
      </footer>
    </div>
  );
}

