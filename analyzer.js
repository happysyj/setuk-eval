/**
 * 분석 대시보드 및 규칙/템플릿 기반 세특 초안 보조
 */

const STOPWORDS = new Set([
  "수업", "활동", "통해", "있는", "있었", "하는", "했다", "함", "것", "수", "및",
  "등", "대한", "위해", "관련", "자신", "내용", "부분", "경우", "가장", "함께",
  "이해", "정리", "작성", "발표", "진행", "참여", "노력", "생각", "많이", "조금",
  "다시", "확인", "그리고", "또한", "때문", "과정", "역할", "맡아", "위한", "대해"
]);

const tabButtons = document.querySelectorAll(".tab-btn");
const writePanel = document.getElementById("writePanel");
const analysisPanel = document.getElementById("analysisPanel");

const filterGroupSelect = document.getElementById("filterGroup");
const anonymizeToggle = document.getElementById("anonymizeToggle");
const importJsonInput = document.getElementById("importJsonInput");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const loadSampleBtn = document.getElementById("loadSampleBtn");
const sheetsWebAppUrlInput = document.getElementById("sheetsWebAppUrl");
const saveSheetsUrlBtn = document.getElementById("saveSheetsUrlBtn");
const syncFromSheetsBtn = document.getElementById("syncFromSheetsBtn");
const SHEETS_URL_KEY = "setuk_sheets_webapp_url";
const DEFAULT_SHEETS_URL =
  "https://script.google.com/macros/s/AKfycbx6Z5DKCk6ik32oHdbtYYO1XrfPIagII5NeohD0Jo-dHgrsLU_aDJk-Pqnj_zqywIvO/exec";

const kpiCount = document.getElementById("kpiCount");
const kpiAvg = document.getElementById("kpiAvg");
const kpiBest = document.getElementById("kpiBest");
const kpiLowest = document.getElementById("kpiLowest");

const barChartBox = document.getElementById("barChartBox");
const keywordBox = document.getElementById("keywordBox");
const studentSelect = document.getElementById("studentSelect");
const studentDetail = document.getElementById("studentDetail");
const radarChartBox = document.getElementById("radarChartBox");
const studentMeta = document.getElementById("studentMeta");
const studentNarratives = document.getElementById("studentNarratives");
const draftTextarea = document.getElementById("draftTextarea");
const draftByteInfo = document.getElementById("draftByteInfo");
const regenDraftBtn = document.getElementById("regenDraftBtn");
const copyDraftBtn = document.getElementById("copyDraftBtn");

function initAnalyzer() {
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  if (!filterGroupSelect) return;

  filterGroupSelect.addEventListener("change", renderDashboard);
  anonymizeToggle.addEventListener("change", renderDashboard);
  studentSelect.addEventListener("change", () => renderSelectedStudent(getFilteredRecords()));
  exportCsvBtn.addEventListener("click", exportCsv);
  loadSampleBtn.addEventListener("click", loadSampleData);
  importJsonInput.addEventListener("change", handleImportJson);
  if (sheetsWebAppUrlInput) {
    sheetsWebAppUrlInput.value = localStorage.getItem(SHEETS_URL_KEY) || DEFAULT_SHEETS_URL;
    saveSheetsUrlBtn.addEventListener("click", () => {
      const url = sheetsWebAppUrlInput.value.trim();
      localStorage.setItem(SHEETS_URL_KEY, url);
      showToast(url ? "구글 시트 연동 URL이 저장되었습니다." : "구글 시트 연동이 해제되었습니다.");
    });
    syncFromSheetsBtn.addEventListener("click", syncFromGoogleSheets);
  }
  regenDraftBtn.addEventListener("click", () => {
    const rec = findSelectedRecord(getFilteredRecords());
    if (rec) {
      draftTextarea.value = generateSetukDraft(rec);
      updateDraftByteInfo();
      showToast("세특 초안을 다시 생성했습니다.");
    }
  });
  copyDraftBtn.addEventListener("click", copyDraftText);
  draftTextarea.addEventListener("input", updateDraftByteInfo);
}

function switchTab(tab) {
  const isAnalysis = tab === "analysis";
  tabButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  writePanel.classList.toggle("hidden", isAnalysis);
  analysisPanel.classList.toggle("hidden", !isAnalysis);
  if (isAnalysis) {
    renderDashboard();
  }
}

function maskStudentId(id) {
  const s = String(id || "");
  if (s.length <= 2) return "**";
  return `${s.slice(0, -2)}**`;
}

function maskName(name) {
  const s = String(name || "").trim();
  if (s.length <= 1) return "*";
  if (s.length === 2) return `${s[0]}*`;
  return `${s[0]}${"*".repeat(s.length - 2)}${s[s.length - 1]}`;
}

function formatDisplayStudent(rec) {
  const anon = anonymizeToggle && anonymizeToggle.checked;
  const sid = anon ? maskStudentId(rec.studentId) : rec.studentId;
  const name = anon ? maskName(rec.name) : rec.name;
  return { sid, name };
}

function getFilteredRecords() {
  const all = getRecords();
  const group = filterGroupSelect ? filterGroupSelect.value : "all";
  if (!group || group === "all") return all;
  return all.filter((r) => (r.subjectGroup || "common") === group);
}

function renderDashboard() {
  const records = getFilteredRecords();

  kpiCount.textContent = `${records.length}건`;

  if (records.length === 0) {
    kpiAvg.textContent = "-";
    kpiBest.textContent = "-";
    kpiLowest.textContent = "-";
    barChartBox.innerHTML = `<p class="empty-text">분석할 평가 데이터가 없습니다. 평가서를 작성하거나 JSON 불러오기 / 샘플 데이터 추가를 이용해 보세요.</p>`;
    keywordBox.innerHTML = `<p class="empty-text">추출할 서술형 데이터가 없습니다.</p>`;
    studentSelect.innerHTML = `<option value="">선택할 학생 없음</option>`;
    studentDetail.classList.add("hidden");
    return;
  }

  const totalAvg =
    records.reduce((sum, r) => sum + (Number(r.average) || 0), 0) / records.length;
  kpiAvg.textContent = `${totalAvg.toFixed(2)} / 5.0`;

  const groupKey = filterGroupSelect.value !== "all"
    ? filterGroupSelect.value
    : (records[0].subjectGroup || "common");
  const tpl = SUBJECT_TEMPLATES[groupKey] || SUBJECT_TEMPLATES.common;

  const criterionStats = tpl.criteria.map((c) => {
    const vals = records
      .map((r) => Number(r.scores && r.scores[c.id]))
      .filter((v) => !Number.isNaN(v) && v > 0);
    const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    return { id: c.id, label: c.title, value: avg };
  });

  const sortedStats = [...criterionStats].sort((a, b) => b.value - a.value);
  kpiBest.textContent = sortedStats[0] && sortedStats[0].value > 0
    ? `${sortedStats[0].label} (${sortedStats[0].value.toFixed(2)})`
    : "-";
  kpiLowest.textContent = sortedStats[sortedStats.length - 1] && sortedStats[sortedStats.length - 1].value > 0
    ? `${sortedStats[sortedStats.length - 1].label} (${sortedStats[sortedStats.length - 1].value.toFixed(2)})`
    : "-";

  renderBarChart(barChartBox, criterionStats);
  renderKeywords(records);

  const prevSelected = studentSelect.value;
  studentSelect.innerHTML = records
    .map((r) => {
      const { sid, name } = formatDisplayStudent(r);
      return `<option value="${r.id}">[${r.subject}] ${sid} ${name} (평균 ${r.average})</option>`;
    })
    .join("");

  if (prevSelected && records.some((r) => r.id === prevSelected)) {
    studentSelect.value = prevSelected;
  }

  renderSelectedStudent(records);
}

function renderKeywords(records) {
  const counts = {};
  records.forEach((r) => {
    const text = [
      r.mainActivity,
      r.problemSolvingNote,
      r.deepDive,
      r.growth
    ]
      .filter(Boolean)
      .join(" ");

    const tokens = text
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2 && !/^\d+$/.test(t) && !STOPWORDS.has(t));

    tokens.forEach((tok) => {
      counts[tok] = (counts[tok] || 0) + 1;
    });
  });

  const top = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15);

  if (top.length === 0) {
    keywordBox.innerHTML = `<p class="empty-text">추출된 키워드가 없습니다.</p>`;
    return;
  }

  keywordBox.innerHTML = top
    .map(
      ([word, count]) =>
        `<span class="keyword-pill">${escapeHtml(word)} <b>${count}</b></span>`
    )
    .join("");
}

function findSelectedRecord(records) {
  const id = studentSelect.value;
  return records.find((r) => r.id === id) || records[0] || null;
}

function renderSelectedStudent(records) {
  const rec = findSelectedRecord(records);
  if (!rec) {
    studentDetail.classList.add("hidden");
    return;
  }
  studentDetail.classList.remove("hidden");

  const tpl = SUBJECT_TEMPLATES[rec.subjectGroup] || SUBJECT_TEMPLATES.common;
  const labels = tpl.criteria.map((c) => c.title);
  const studentVals = tpl.criteria.map((c) => Number((rec.scores && rec.scores[c.id]) || 0));
  const avgVals = tpl.criteria.map((c) => {
    const vals = records
      .map((r) => Number(r.scores && r.scores[c.id]))
      .filter((v) => !Number.isNaN(v) && v > 0);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  });

  renderRadarChart(radarChartBox, labels, studentVals, avgVals);

  const { sid, name } = formatDisplayStudent(rec);
  studentMeta.innerHTML = `
    <strong>${escapeHtml(sid)} ${escapeHtml(name)}</strong> · ${escapeHtml(rec.subject)}
    <span class="badge">${escapeHtml(rec.subjectGroupLabel || tpl.label)}</span>
    <span class="meta-sub">평균 ${rec.average} / 5.0 · ${escapeHtml(rec.period || rec.date)}</span>
  `;

  studentNarratives.innerHTML = `
    <div class="narrative-item"><span>주요 활동 및 역할</span><p>${escapeHtml(rec.mainActivity || "-")}</p></div>
    <div class="narrative-item"><span>어려움과 해결 과정</span><p>${escapeHtml(rec.problemSolvingNote || "-")}</p></div>
    <div class="narrative-item"><span>심화 탐구 및 진로 연계</span><p>${escapeHtml(rec.deepDive || "-")}</p></div>
    <div class="narrative-item"><span>배우고 성장한 점</span><p>${escapeHtml(rec.growth || "-")}</p></div>
  `;

  draftTextarea.value = generateSetukDraft(rec);
  updateDraftByteInfo();
}

function toPlainEnding(text) {
  const cleaned = String(text || "").trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  if (/(함|임|됨|보임|드러냄|기여함|달성함|완성함|작성함|발표함|향상됨)\.$/.test(cleaned)) {
    return cleaned;
  }
  return cleaned.endsWith(".") ? cleaned : `${cleaned}.`;
}

function generateSetukDraft(rec) {
  const tpl = SUBJECT_TEMPLATES[rec.subjectGroup] || SUBJECT_TEMPLATES.common;
  const parts = [];

  if (rec.mainActivity) {
    parts.push(toPlainEnding(rec.mainActivity));
  }

  // 최고점 역량 1~2개 템플릿 반영
  const ranked = tpl.criteria
    .map((c) => ({ id: c.id, score: Number((rec.scores && rec.scores[c.id]) || 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);

  ranked.forEach((item) => {
    const sentence = tpl.draftTemplates && tpl.draftTemplates[item.id];
    if (sentence) parts.push(sentence);
  });

  if (rec.problemSolvingNote) {
    parts.push(toPlainEnding(rec.problemSolvingNote));
  }
  if (rec.deepDive) {
    parts.push(toPlainEnding(rec.deepDive));
  }
  if (rec.growth) {
    parts.push(toPlainEnding(rec.growth));
  }

  return parts.join(" ");
}

function updateDraftByteInfo() {
  const text = draftTextarea.value;
  const charLen = text.length;
  const byteLen = new TextEncoder().encode(text).length;
  draftByteInfo.textContent = `${charLen}자 / UTF-8 ${byteLen} bytes`;
}

function copyDraftText() {
  const text = draftTextarea.value.trim();
  if (!text) {
    showToast("복사할 초안 내용이 없습니다.");
    return;
  }
  navigator.clipboard.writeText(text).then(
    () => showToast("세특 초안이 클립보드에 복사되었습니다."),
    () => {
      draftTextarea.select();
      document.execCommand("copy");
      showToast("세특 초안이 복사되었습니다.");
    }
  );
}

function handleImportJson(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const incoming = Array.isArray(parsed) ? parsed : [parsed];
      const existing = getRecords();
      const existingIds = new Set(existing.map((r) => r.id));
      let added = 0;

      incoming.forEach((item) => {
        if (!item || typeof item !== "object") return;
        const id = item.id || `setuk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        if (!existingIds.has(id)) {
          existing.push({ ...item, id });
          existingIds.add(id);
          added += 1;
        }
      });

      saveRecords(existing);
      renderDashboard();
      showToast(`${added}건의 평가 데이터를 불러왔습니다.`);
    } catch {
      showToast("올바른 JSON 파일이 아닙니다.");
    } finally {
      importJsonInput.value = "";
    }
  };
  reader.readAsText(file, "utf-8");
}

function exportCsv() {
  const records = getFilteredRecords();
  if (records.length === 0) {
    showToast("내보낼 데이터가 없습니다.");
    return;
  }
  const headers = ["교과군", "과목명", "학번", "이름", "학기", "작성일", "평균", "주요활동", "어려움및해결", "심화탐구", "성장점"];
  const rows = records.map((r) => {
    const { sid, name } = formatDisplayStudent(r);
    return [
      r.subjectGroupLabel || r.subjectGroup || "공통",
      r.subject || "",
      sid,
      name,
      r.period || "",
      r.date || "",
      r.average ?? "",
      r.mainActivity || "",
      r.problemSolvingNote || "",
      r.deepDive || "",
      r.growth || ""
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(",");
  });

  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `교과세특_분석데이터_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function loadSampleData() {
  const samples = [
    {
      id: "sample_math_1",
      subjectGroup: "math",
      subjectGroupLabel: "수학",
      studentId: "20301",
      name: "김서연",
      subject: "수학Ⅰ",
      period: "2026학년도 2학기",
      teacher: "이OO",
      date: "2026-12-23",
      scores: { understanding: 5, reasoning: 4, problemSolving: 5, communication: 4, careerLink: 4 },
      notes: {},
      average: 4.4,
      mainActivity: "지수·로그함수 단원에서 감염병 확산 데이터를 함수식으로 모델링하고 그래프의 증가율을 분석해 발표함",
      problemSolvingNote: "초기 데이터의 오차가 커 로그 변환을 적용해 추세선을 다시 점검하고 해결함",
      deepDive: "보건 통계와 관련된 도서를 읽고 수학적 모델링이 의학 분야에 활용되는 사례를 보고서로 정리함",
      growth: "실생활 현상을 수식으로 해석하는 시각을 기르고 논리적 설명 능력을 향상시킴",
      createdAt: "2026-12-23T09:00:00.000Z"
    },
    {
      id: "sample_math_2",
      subjectGroup: "math",
      subjectGroupLabel: "수학",
      studentId: "20312",
      name: "박준호",
      subject: "수학Ⅰ",
      period: "2026학년도 2학기",
      teacher: "이OO",
      date: "2026-12-23",
      scores: { understanding: 4, reasoning: 5, problemSolving: 4, communication: 3, careerLink: 3 },
      notes: {},
      average: 3.8,
      mainActivity: "삼각함수 그래프의 주기성과 대칭성을 활용한 파형 분석 탐구 활동에서 증명 과정을 담당함",
      problemSolvingNote: "조건이 누락되어 반례를 발견했고 모둠원과 토의하며 풀이 전제를 보완함",
      deepDive: "음향 신호의 주파수와 삼각함수의 관계를 추가로 조사해 발표 자료에 반영함",
      growth: "증명의 엄밀성을 점검하는 태도가 자리 잡았으며 발표 전달력을 더 기르고자 함",
      createdAt: "2026-12-23T09:05:00.000Z"
    },
    {
      id: "sample_math_3",
      subjectGroup: "math",
      subjectGroupLabel: "수학",
      studentId: "20324",
      name: "이하은",
      subject: "수학Ⅰ",
      period: "2026학년도 2학기",
      teacher: "이OO",
      date: "2026-12-23",
      scores: { understanding: 5, reasoning: 5, problemSolving: 4, communication: 5, careerLink: 5 },
      notes: {},
      average: 4.8,
      mainActivity: "수열의 귀납적 정의를 이용한 알고리즘 분석 프로젝트에서 핵심 점화식을 도출하고 팀 발표를 주도함",
      problemSolvingNote: "복잡한 점화식의 일반항 유도가 어려워 초기항을 나열해 규칙성을 찾고 검증함",
      deepDive: "컴퓨터공학 진로와 연계하여 피보나치 수열의 시간 복잡도를 탐구 보고서로 작성함",
      growth: "수학 개념을 소프트웨어 문제 해결에 연결하는 융합적 사고가 크게 성장함",
      createdAt: "2026-12-23T09:10:00.000Z"
    }
  ];

  const existing = getRecords();
  const ids = new Set(existing.map((r) => r.id));
  let added = 0;
  samples.forEach((s) => {
    if (!ids.has(s.id)) {
      existing.push(s);
      added += 1;
    }
  });
  saveRecords(existing);
  renderDashboard();
  showToast(added > 0 ? `샘플 데이터 ${added}건을 추가했습니다.` : "이미 샘플 데이터가 추가되어 있습니다.");
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function syncFromGoogleSheets() {
  const url = (
    sheetsWebAppUrlInput.value ||
    localStorage.getItem(SHEETS_URL_KEY) ||
    DEFAULT_SHEETS_URL
  ).trim();
  if (!url) {
    showToast("먼저 Google Apps Script 웹 앱 URL을 입력하고 저장해 주세요.");
    return;
  }
  try {
    showToast("구글 시트에서 데이터를 불러오는 중...");
    const apiUrl = url.includes("?") ? `${url}&mode=api` : `${url}?mode=api`;
    const res = await fetch(apiUrl);
    const data = await res.json();
    if (!data || !data.ok || !Array.isArray(data.records)) {
      throw new Error("invalid response");
    }
    const existing = getRecords();
    const ids = new Set(existing.map((r) => r.id));
    let added = 0;
    data.records.forEach((rec) => {
      if (rec && rec.id && !ids.has(rec.id)) {
        existing.push(rec);
        ids.add(rec.id);
        added += 1;
      }
    });
    saveRecords(existing);
    renderDashboard();
    showToast(`구글 시트에서 새 데이터 ${added}건을 동기화했습니다.`);
  } catch {
    showToast("구글 시트 불러오기에 실패했습니다. 배포 권한(모든 사용자)을 확인해 주세요.");
  }
}

initAnalyzer();
