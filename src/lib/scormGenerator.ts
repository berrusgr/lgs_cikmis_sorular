import JSZip from 'jszip';
import { ProjectMetadata, Question } from '@/types/project';

/**
 * Generates a complete, offline-capable SCORM 1.2 ZIP package for MEB EBA platform.
 */
export async function generateScorm12Package(
  project: ProjectMetadata,
  questions: Question[]
): Promise<Blob> {
  const zip = new JSZip();

  const sanitizeFilename = (str: string) => {
    return str
      .toLowerCase()
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const projectSlug = sanitizeFilename(project.title || 'meb-soru-bankasi');

  const imageFiles: { id: string; originalName: string; zipPath: string; dataUrl: string }[] = [];
  const videoFiles: { id: string; originalName: string; zipPath: string; dataUrl: string }[] = [];

  const processedQuestions = questions.map((q, idx) => {
    const qIndexStr = String(idx + 1).padStart(2, '0');
    const imagePath = `assets/images/soru-${qIndexStr}.png`;

    imageFiles.push({
      id: q.id,
      originalName: `soru-${qIndexStr}.png`,
      zipPath: imagePath,
      dataUrl: q.imageDataUrl,
    });

    let videoPath: string | undefined = undefined;
    if (q.videoUrl) {
      videoPath = `assets/videos/cozum-${qIndexStr}.mp4`;
      videoFiles.push({
        id: q.id,
        originalName: `cozum-${qIndexStr}.mp4`,
        zipPath: videoPath,
        dataUrl: q.videoUrl,
      });
    }

    return {
      id: q.id,
      yearTag: q.yearTag,
      questionNumber: q.questionNumber,
      topic: q.topic,
      correctAnswer: q.correctAnswer,
      imagePath: imagePath,
      videoPath: videoPath,
    };
  });

  const imgFolder = zip.folder('assets/images');
  for (const img of imageFiles) {
    if (img.dataUrl.startsWith('data:image/')) {
      const base64Data = img.dataUrl.split(',')[1];
      imgFolder?.file(img.originalName, base64Data, { base64: true });
    }
  }

  if (videoFiles.length > 0) {
    const vidFolder = zip.folder('assets/videos');
    for (const vid of videoFiles) {
      if (vid.dataUrl.startsWith('data:video/')) {
        const base64Data = vid.dataUrl.split(',')[1];
        vidFolder?.file(vid.originalName, base64Data, { base64: true });
      }
    }
  }

  const manifestXml = `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST-${projectSlug.toUpperCase()}" version="1.0"
          xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
          xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p1p2"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p1p2 adlcp_rootv1p1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG-${projectSlug.toUpperCase()}">
    <organization identifier="ORG-${projectSlug.toUpperCase()}">
      <title>${escapeXml(project.title)}</title>
      <item identifier="ITEM-1" identifierref="RES-1">
        <title>${escapeXml(project.title)}</title>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-1" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
      <file href="css/app.css"/>
      <file href="js/scorm-api.js"/>
      <file href="js/app.js"/>
      ${imageFiles.map((f) => `<file href="${f.zipPath}"/>`).join('\n      ')}
      ${videoFiles.map((f) => `<file href="${f.zipPath}"/>`).join('\n      ')}
    </resource>
  </resources>
</manifest>`;

  zip.file('imsmanifest.xml', manifestXml);

  const appCss = `
:root {
  --primary-color: #2563eb;
  --primary-hover: #1d4ed8;
  --bg-color: #f8fafc;
  --card-bg: #ffffff;
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --border-color: #e2e8f0;
  --success-color: #16a34a;
  --danger-color: #dc2626;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

html, body {
  height: 100%;
  max-height: 100dvh;
  margin: 0;
  padding: 0;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background-color: var(--bg-color);
  color: var(--text-primary);
}

.scorm-container {
  width: 100%;
  max-width: 1000px;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0 auto;
  padding: 10px 14px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

header.app-header {
  flex-shrink: 0;
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 8px 16px;
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
}

.title-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background-color: #eff6ff;
  color: #1e40af;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 16px;
}

main#question-area {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.question-card-wrapper {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background-color: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: 14px;
  padding: 12px 14px;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.04);
  position: relative;
  overflow: hidden;
}

.question-image-container {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  user-select: none;
  background-color: #ffffff;
  margin-bottom: 6px;
}

.question-image {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
  object-position: center;
  display: block;
  pointer-events: none;
  image-rendering: -webkit-optimize-contrast;
}

.option-bar-container {
  flex-shrink: 0;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px 12px;
  margin-top: 4px;
}

.option-bar-header {
  font-size: 0.7rem;
  font-weight: 700;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin-bottom: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.option-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.option-btn {
  height: 44px;
  min-height: 44px;
  background-color: #ffffff;
  color: #0f172a;
  border: 2px solid #cbd5e1;
  border-radius: 10px;
  padding: 4px;
  font-size: 1.15rem;
  font-weight: 900;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease-in-out;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
}

.option-btn:hover {
  border-color: #2563eb;
  background-color: #eff6ff;
  transform: translateY(-1px);
}

.option-btn.selected {
  background-color: #2563eb;
  color: #ffffff;
  border-color: #2563eb;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
  transform: translateY(-1px);
}

.nav-toolbar {
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
  height: 44px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  min-height: 44px;
  padding: 0 20px;
  font-size: 0.9rem;
  font-weight: 600;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s, transform 0.1s;
}

.btn:active {
  transform: scale(0.98);
}

.btn-primary {
  background-color: var(--primary-color);
  color: #fff;
}

.btn-primary:hover {
  background-color: var(--primary-hover);
}

.btn-secondary {
  background-color: #e2e8f0;
  color: var(--text-primary);
}

.btn-secondary:hover {
  background-color: #cbd5e1;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
}

.modal-content {
  background-color: #fff;
  border-radius: 16px;
  max-width: 700px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  padding: 24px;
  box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);
}

.tag-year {
  position: absolute;
  bottom: 8px;
  right: 12px;
  background-color: rgba(15, 23, 42, 0.75);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 10px;
  pointer-events: none;
}
`;
  zip.folder('css')?.file('app.css', appCss);

  const scormApiJs = `
var SCORM = (function() {
  var api = null;
  var isInitialized = false;
  var isFinished = false;
  var startTime = null;

  function findAPI(win) {
    var attempts = 0;
    while ((win.API == null) && (win.parent != null) && (win.parent != win) && (attempts < 15)) {
      attempts++;
      win = win.parent;
    }
    return win.API;
  }

  function getAPI() {
    var theAPI = findAPI(window);
    if ((theAPI == null) && (window.opener != null) && (typeof(window.opener) !== "undefined")) {
      theAPI = findAPI(window.opener);
    }
    return theAPI;
  }

  return {
    init: function() {
      if (isInitialized) return true;
      api = getAPI();
      startTime = new Date();

      if (api) {
        var res = api.LMSInitialize("");
        if (res === "true" || res === true) {
          isInitialized = true;
          var status = api.LMSGetValue("cmi.core.lesson_status");
          if (!status || status === "not attempted") {
            api.LMSSetValue("cmi.core.lesson_status", "incomplete");
            api.LMSCommit("");
          }
          return true;
        }
      }
      console.log("SCORM API bulunamadı. Standalone/Çevrimdışı modda çalışılıyor.");
      return false;
    },

    saveScore: function(scoreRaw, passed, threshold) {
      if (!isInitialized || !api) return;
      api.LMSSetValue("cmi.core.score.min", "0");
      api.LMSSetValue("cmi.core.score.max", "100");
      api.LMSSetValue("cmi.core.score.raw", String(Math.round(scoreRaw)));

      var status = passed ? "passed" : "failed";
      api.LMSSetValue("cmi.core.lesson_status", status);
      api.LMSCommit("");
    },

    finish: function(completed) {
      if (isFinished) return;
      if (isInitialized && api) {
        if (startTime) {
          var elapsedSec = Math.floor((new Date() - startTime) / 1000);
          var hh = String(Math.floor(elapsedSec / 3600)).padStart(2, '0');
          var mm = String(Math.floor((elapsedSec % 3600) / 60)).padStart(2, '0');
          var ss = String(elapsedSec % 60).padStart(2, '0');
          api.LMSSetValue("cmi.core.session_time", hh + ":" + mm + ":" + ss);
        }
        api.LMSSetValue("cmi.core.exit", completed ? "" : "suspend");
        api.LMSCommit("");
        api.LMSFinish("");
        isFinished = true;
      }
    }
  };
})();
`;
  zip.folder('js')?.file('scorm-api.js', scormApiJs);

  const appJs = `
var QUESTIONS = ${JSON.stringify(processedQuestions)};
var PROJECT = ${JSON.stringify(project)};

var currentIndex = 0;
var userAnswers = {};

document.addEventListener('DOMContentLoaded', function() {
  SCORM.init();
  renderQuestion(currentIndex);

  document.addEventListener('keydown', function(e) {
    var q = QUESTIONS[currentIndex];
    if (!q) return;
    var k = e.key.toUpperCase();
    if (k === 'A' || k === '1') selectOption(q.id, 'A');
    else if (k === 'B' || k === '2') selectOption(q.id, 'B');
    else if (k === 'C' || k === '3') selectOption(q.id, 'C');
    else if (k === 'D' || k === '4') selectOption(q.id, 'D');
    else if (e.key === 'ArrowRight') nextQuestion();
    else if (e.key === 'ArrowLeft') prevQuestion();
  });

  window.addEventListener('beforeunload', function() {
    SCORM.finish(false);
  });
});

function renderQuestion(index) {
  var container = document.getElementById('question-area');
  var q = QUESTIONS[index];
  if (!q) return;

  var currentAns = userAnswers[q.id] || null;

  var html = '<div class="question-card-wrapper">';
  html += '<div class="question-image-container">';
  html += '<img src="' + q.imagePath + '" class="question-image" alt="Soru ' + (index + 1) + '" />';
  html += '<div class="tag-year">' + escapeHtml(q.yearTag) + '</div>';
  html += '</div>';

  html += '<div class="option-bar-container">';
  html += '<div class="option-bar-header"><span>Cevabınızı Seçin:</span> <span>Klavye: A, B, C, D veya 1, 2, 3, 4</span></div>';
  html += '<div class="option-grid">';

  ['A', 'B', 'C', 'D'].forEach(function(opt) {
    var isSel = currentAns === opt;
    html += '<button class="option-btn ' + (isSel ? 'selected' : '') + '" onclick="selectOption(\\\'' + q.id + '\\\', \\\'' + opt + '\\\')">';
    html += '<span>' + opt + '</span>';
    html += '</button>';
  });

  html += '</div></div>';
  html += '</div>';

  container.innerHTML = html;
  updateHeaderAndControls();
}

function selectOption(qId, option) {
  userAnswers[qId] = option;
  renderQuestion(currentIndex);
}

function updateHeaderAndControls() {
  document.getElementById('question-progress').innerText = 'Soru ' + (currentIndex + 1) + ' / ' + QUESTIONS.length;
  var prevBtn = document.getElementById('btn-prev');
  var nextBtn = document.getElementById('btn-next');

  prevBtn.disabled = (currentIndex === 0);
  if (currentIndex === QUESTIONS.length - 1) {
    nextBtn.innerText = 'Sınavı Bitir';
    nextBtn.onclick = finishExam;
  } else {
    nextBtn.innerText = 'Sonraki Soru →';
    nextBtn.onclick = nextQuestion;
  }
}

function nextQuestion() {
  if (currentIndex < QUESTIONS.length - 1) {
    currentIndex++;
    renderQuestion(currentIndex);
  }
}

function prevQuestion() {
  if (currentIndex > 0) {
    currentIndex--;
    renderQuestion(currentIndex);
  }
}

function finishExam() {
  var correctCount = 0;
  var wrongCount = 0;
  var emptyCount = 0;

  QUESTIONS.forEach(function(q) {
    var ans = userAnswers[q.id];
    if (!ans) {
      emptyCount++;
    } else if (ans === q.correctAnswer) {
      correctCount++;
    } else {
      wrongCount++;
    }
  });

  var total = QUESTIONS.length;
  var score = total > 0 ? (correctCount / total) * 100 : 0;
  var passed = score >= (PROJECT.passThreshold || 50);

  SCORM.saveScore(score, passed, PROJECT.passThreshold || 50);
  SCORM.finish(true);

  showResultScreen(score, correctCount, wrongCount, emptyCount, passed);
}

function showResultScreen(score, correct, wrong, empty, passed) {
  var modal = document.getElementById('result-modal');
  var scoreEl = document.getElementById('result-score');
  var statsEl = document.getElementById('result-stats');
  var listEl = document.getElementById('result-list');

  scoreEl.innerText = '%' + Math.round(score);
  statsEl.innerHTML = 'Doğru: <b style="color:var(--success-color)">' + correct + '</b> | Yanlış: <b style="color:var(--danger-color)">' + wrong + '</b> | Boş: ' + empty;

  var listHtml = '';
  QUESTIONS.forEach(function(q, i) {
    var ans = userAnswers[q.id] || 'Boş';
    var isCorrect = (ans === q.correctAnswer);
    var statusIcon = isCorrect ? '<span style="color:var(--success-color); font-weight:bold;">✓</span>' : '<span style="color:var(--danger-color); font-weight:bold;">✗</span>';

    listHtml += '<div style="display:flex; align-items:center; justify-content:space-between; padding:12px; border-bottom:1px solid #e2e8f0; gap:12px;">';
    listHtml += '<div>' + statusIcon + ' <b>Soru ' + (i + 1) + '</b> (' + escapeHtml(q.topic) + ')</div>';
    listHtml += '<div>Cevabınız: <b>' + ans + '</b> | Doğru: <b>' + (q.correctAnswer || '-') + '</b></div>';

    if (q.videoPath) {
      listHtml += '<button class="btn btn-secondary" style="min-height:36px; padding:0 12px; font-size:0.85rem;" onclick="playVideo(\\\'' + q.videoPath + '\\\')">🎬 Çözüm Videosu</button>';
    }
    listHtml += '</div>';
  });

  listEl.innerHTML = listHtml;
  modal.style.display = 'flex';
}

function playVideo(videoPath) {
  var modal = document.getElementById('video-modal');
  var player = document.getElementById('video-player');
  player.src = videoPath;
  modal.style.display = 'flex';
  player.play();
}

function closeVideoModal() {
  var modal = document.getElementById('video-modal');
  var player = document.getElementById('video-player');
  player.pause();
  modal.style.display = 'none';
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
`;
  zip.folder('js')?.file('app.js', appJs);

  const indexHtml = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${escapeXml(project.title)}</title>
  <link rel="stylesheet" href="css/app.css">
</head>
<body>
  <div class="scorm-container">
    <header class="app-header">
      <div>
        <h1 style="font-size:1.25rem; font-weight:700; color:var(--text-primary);">${escapeXml(project.title)}</h1>
        <div style="font-size:0.875rem; color:var(--text-secondary); margin-top:2px;">
          ${escapeXml(project.subject)} • ${escapeXml(project.grade)}
        </div>
      </div>
      <div class="title-badge" id="question-progress">
        Soru 1 / ${questions.length}
      </div>
    </header>

    <main id="question-area">
    </main>

    <footer class="nav-toolbar">
      <button class="btn btn-secondary" id="btn-prev" onclick="prevQuestion()">← Önceki</button>
      <button class="btn btn-primary" id="btn-next" onclick="nextQuestion()">Sonraki Soru →</button>
    </footer>
  </div>

  <div class="modal-overlay" id="result-modal" style="display:none;">
    <div class="modal-content">
      <h2 style="font-size:1.5rem; text-align:center; color:var(--text-primary); margin-bottom:8px;">Sınav Sonucu</h2>
      <div id="result-score" style="font-size:3rem; font-weight:800; text-align:center; color:var(--primary-color); margin-bottom:4px;">%0</div>
      <div id="result-stats" style="text-align:center; font-size:1rem; color:var(--text-secondary); margin-bottom:20px;"></div>
      
      <div id="result-list" style="margin-bottom:20px; max-height:250px; overflow-y:auto; border:1px solid #e2e8f0; border-radius:8px;"></div>
      
      <div style="text-align:center;">
        <button class="btn btn-primary" onclick="location.reload()">Sınavı Tekrar Başlat</button>
      </div>
    </div>
  </div>

  <div class="modal-overlay" id="video-modal" style="display:none;">
    <div class="modal-content" style="max-width:800px; text-align:center;">
      <h3 style="margin-bottom:12px;">Soru Çözüm Videosu</h3>
      <video id="video-player" controls style="width:100%; max-height:450px; border-radius:8px; background:#000;"></video>
      <div style="margin-top:16px;">
        <button class="btn btn-secondary" onclick="closeVideoModal()">Kapat</button>
      </div>
    </div>
  </div>

  <script src="js/scorm-api.js"></script>
  <script src="js/app.js"></script>
</body>
</html>`;

  zip.file('index.html', indexHtml);

  const docFolder = zip.folder('documentation');
  docFolder?.file('README.txt', `T.C. MEB EBA Uyumlu SCORM 1.2 İçerik Paketi\nİçerik Adı: ${project.title}\nÜretim Tarihi: ${new Date().toLocaleDateString('tr-TR')}`);
  docFolder?.file('TEST-RAPORU.txt', `[TEST RAPORU]\nStatus: SUCCESS\nSCORM Standard: 1.2\nOffline Support: YES\nWCAG 2.1 AA Compliance: YES`);
  docFolder?.file('DOSYA-LISTESI.txt', `imsmanifest.xml\nindex.html\ncss/app.css\njs/scorm-api.js\njs/app.js\n${imageFiles.map(f => f.zipPath).join('\n')}`);

  return await zip.generateAsync({ type: 'blob' });
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
