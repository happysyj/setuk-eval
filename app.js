const STORAGE_KEY = "setuk_self_evaluations_v1";

const form = document.getElementById("evalForm");
const subjectGroupSelect = document.getElementById("subjectGroup");
const criteriaList = document.getElementById("criteriaList");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const liveAvgText = document.getElementById("liveAvgText");
const savedCountBadge = document.getElementById("savedCountBadge");
const resultSection = document.getElementById("resultSection");
const resultSummary = document.getElementById("resultSummary");
const resultScores = document.getElementById("resultScores");
const evalDateInput = document.getElementById("evalDate");
const toast = document.getElementById("toast");

let currentGroupId = "common";
let currentScores = {};
let lastSavedRecord = null;

function getCurrentTemplate() {
  return SUBJECT_TEMPLATES[currentGroupId] || SUBJECT_TEMPLATES.common;
}

function applyTemplate(groupId, notify = false) {
  currentGroupId = SUBJECT_TEMPLATES[groupId] ? groupId : "common";
  const tpl = getCurrentTemplate();
  currentScores = {};
  renderCriteria();

  ["mainActivity", "problemSolvingNote", "deepDive", "growth"].forEach((id) => {
    const el = document.getElementById(id);
    if (el && tpl.placeholders && tpl.placeholders[id]) {
      el.placeholder = tpl.placeholders[id];
    }
  });

  updateProgress();
  if (notify) {
    showToast(`'${tpl.label}' 교과군 양식으로 변경되었습니다.`);
  }
}

function init() {
  setToday();
  applyTemplate(subjectGroupSelect.value || "common", false);
  updateSavedCount();
  updateCharCounts();

  subjectGroupSelect.addEventListener("change", () => {
    applyTemplate(subjectGroupSelect.value, true);
  });

  criteriaList.addEventListener("click", (e) => {
    const btn = e.target.closest(".rating-btn");
    if (!btn) return;
    const { id, score } = btn.dataset;
    currentScores[id] = Number(score);

    const siblings = btn.parentElement.querySelectorAll(".rating-btn");
    siblings.forEach((s) => {
      const active = s === btn;
      s.classList.toggle("active", active);
      s.setAttribute("aria-pressed", String(active));
    });

    updateProgress();
  });

  form.addEventListener("input", () => {
    updateCharCounts();
    updateProgress();
  });
  form.addEventListener("submit", handleSubmit);
  document.getElementById("resetBtn").addEventListener("click", handleReset);
  document.getElementById("newEvalBtn").addEventListener("click", handleNewEval);
  document.getElementById("exportJsonBtn").addEventListener("click", exportAllJson);
  document.getElementById("downloadSingleBtn").addEventListener("click", () => {
    if (lastSavedRecord) {
      downloadJson(
        lastSavedRecord,
        `교과세특_자기평가서_${lastSavedRecord.subject}_${lastSavedRecord.studentId}_${lastSavedRecord.name}.json`
      );
    }
  });
}

function setToday() {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  evalDateInput.value = `${y}-${m}-${d}`;
}

function renderCriteria() {
  const criteria = getCurrentTemplate().criteria;
  criteriaList.innerHTML = "";
  criteria.forEach((item, idx) => {
    const wrapper = document.createElement("div");
    wrapper.className = "criterion-item";
    wrapper.innerHTML = `
      <div class="criterion-top">
        <div>
          <div class="criterion-title">${idx + 1}. ${item.title}</div>
          <p class="criterion-desc">${item.desc}</p>
        </div>
        <div class="rating-group" role="radiogroup" aria-label="${item.title} 점수">
          ${[1, 2, 3, 4, 5]
            .map(
              (score) =>
                `<button type="button" class="rating-btn" data-id="${item.id}" data-score="${score}" aria-pressed="false">${score}</button>`
            )
            .join("")}
        </div>
      </div>
      <input
        type="text"
        class="criterion-note"
        id="note_${item.id}"
        placeholder="간단한 근거나 사례 (선택)"
      />
    `;
    criteriaList.appendChild(wrapper);
  });
}

function updateCharCounts() {
  document.querySelectorAll(".char-count").forEach((el) => {
    const target = document.getElementById(el.dataset.for);
    if (target) {
      el.textContent = `${target.value.length}자`;
    }
  });
}

function updateProgress() {
  const idFilled = document.getElementById("studentId").value.trim().length > 0;
  const nameFilled = document.getElementById("userName").value.trim().length > 0;
  const subjectFilled = document.getElementById("subject").value.trim().length > 0;
  const activityFilled = document.getElementById("mainActivity").value.trim().length > 0;
  const scoredCount = Object.keys(currentScores).length;

  const criteria = getCurrentTemplate().criteria;
  const totalSteps = criteria.length + 4; // 5 scores + studentId + name + subject + mainActivity
  const completedSteps =
    scoredCount +
    (idFilled ? 1 : 0) +
    (nameFilled ? 1 : 0) +
    (subjectFilled ? 1 : 0) +
    (activityFilled ? 1 : 0);
  const percent = Math.round((completedSteps / totalSteps) * 100);

  progressFill.style.width = `${percent}%`;
  progressText.textContent = `작성 진행률 ${percent}%`;

  if (scoredCount > 0) {
    const sum = Object.values(currentScores).reduce((a, b) => a + b, 0);
    const avg = (sum / scoredCount).toFixed(2);
    liveAvgText.innerHTML = `현재 평균 <strong>${avg}</strong> / 5.0`;
  } else {
    liveAvgText.innerHTML = `현재 평균 <strong>-</strong> / 5.0`;
  }
}

function getRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  updateSavedCount();
}

function updateSavedCount() {
  const count = getRecords().length;
  savedCountBadge.textContent = `저장된 평가 ${count}건`;
}

function handleSubmit(e) {
  e.preventDefault();

  const studentId = document.getElementById("studentId").value.trim();
  const name = document.getElementById("userName").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const period = document.getElementById("evalPeriod").value.trim();
  const teacher = document.getElementById("teacher").value.trim();
  const date = evalDateInput.value;
  const mainActivity = document.getElementById("mainActivity").value.trim();
  const problemSolvingNote = document.getElementById("problemSolvingNote").value.trim();
  const deepDive = document.getElementById("deepDive").value.trim();
  const growth = document.getElementById("growth").value.trim();

  if (!studentId) {
    showToast("학번을 입력해 주세요.");
    document.getElementById("studentId").focus();
    return;
  }
  if (!name) {
    showToast("이름을 입력해 주세요.");
    document.getElementById("userName").focus();
    return;
  }
  if (!subject) {
    showToast("과목명을 입력해 주세요.");
    document.getElementById("subject").focus();
    return;
  }

  const tpl = getCurrentTemplate();
  const criteria = tpl.criteria;

  const missing = criteria.find((c) => !currentScores[c.id]);
  if (missing) {
    showToast(`'${missing.title}' 항목의 점수를 선택해 주세요.`);
    return;
  }

  if (!mainActivity) {
    showToast("가장 의미 있었던 수업·수행평가 활동을 입력해 주세요.");
    document.getElementById("mainActivity").focus();
    return;
  }

  const scores = {};
  const notes = {};
  criteria.forEach((c) => {
    scores[c.id] = currentScores[c.id];
    notes[c.id] = document.getElementById(`note_${c.id}`).value.trim();
  });

  const avg = Number(
    (Object.values(scores).reduce((a, b) => a + b, 0) / criteria.length).toFixed(2)
  );

  const record = {
    id: `setuk_${Date.now()}`,
    subjectGroup: tpl.groupId,
    subjectGroupLabel: tpl.label,
    studentId,
    name,
    subject,
    period,
    teacher,
    date,
    scores,
    notes,
    average: avg,
    mainActivity,
    problemSolvingNote,
    deepDive,
    growth,
    createdAt: new Date().toISOString()
  };

  const records = getRecords();
  records.push(record);
  saveRecords(records);
  lastSavedRecord = record;

  renderResult(record);
  const sheetsUrl =
    localStorage.getItem("setuk_sheets_webapp_url") ||
    "https://script.google.com/macros/s/AKfycbx6Z5DKCk6ik32oHdbtYYO1XrfPIagII5NeohD0Jo-dHgrsLU_aDJk-Pqnj_zqywIvO/exec";
  if (sheetsUrl) {
    fetch(sheetsUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(record)
    })
      .then(() => showToast("로컬 및 구글 시트로 전송했습니다."))
      .catch(() => showToast("로컬 저장 완료 (구글 시트 전송 실패)"));
  } else {
    showToast("교과세특 자기평가서가 저장되었습니다.");
  }
}

function renderResult(record) {
  form.classList.add("hidden");
  resultSection.classList.remove("hidden");

  resultSummary.textContent = `[${record.subject}] ${record.studentId} ${record.name} 학생의 자기평가 평균은 ${record.average}점 / 5.0점입니다.`;

  const criteria = (SUBJECT_TEMPLATES[record.subjectGroup] || SUBJECT_TEMPLATES.common).criteria;
  resultScores.innerHTML = criteria.map(
    (c) => `
      <div class="score-pill">
        <span class="label">${c.title}</span>
        <span class="value">${record.scores[c.id]}점</span>
      </div>
    `
  ).join("");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleReset() {
  form.reset();
  currentScores = {};
  setToday();
  criteriaList.querySelectorAll(".rating-btn").forEach((btn) => {
    btn.classList.remove("active");
    btn.setAttribute("aria-pressed", "false");
  });
  updateCharCounts();
  updateProgress();
  showToast("입력 내용이 초기화되었습니다.");
}

function handleNewEval() {
  handleReset();
  resultSection.classList.add("hidden");
  form.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function exportAllJson() {
  const records = getRecords();
  if (records.length === 0) {
    showToast("아직 저장된 평가 데이터가 없습니다.");
    return;
  }
  downloadJson(records, `교과세특_자기평가서_전체_${evalDateInput.value}.json`);
}

function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

let toastTimer = null;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

init();
