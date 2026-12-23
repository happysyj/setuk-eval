/**
 * 외부 라이브러리 없이 동작하는 순수 SVG 차트 렌더러
 */

function renderBarChart(container, items) {
  if (!container) return;
  if (!items || items.length === 0) {
    container.innerHTML = `<p class="empty-text">표시할 데이터가 없습니다.</p>`;
    return;
  }

  const width = 520;
  const rowHeight = 40;
  const padTop = 10;
  const padBottom = 10;
  const labelWidth = 148;
  const valueWidth = 54;
  const barMaxWidth = width - labelWidth - valueWidth - 16;
  const height = padTop + padBottom + items.length * rowHeight;

  const rows = items
    .map((item, idx) => {
      const y = padTop + idx * rowHeight;
      const ratio = Math.max(0, Math.min(1, item.value / 5));
      const barW = Math.round(barMaxWidth * ratio);
      const color = item.color || "#4f46e5";
      return `
        <g transform="translate(0, ${y})">
          <text x="0" y="22" font-size="13" font-weight="600" fill="#1e2432">${escapeSvg(item.label)}</text>
          <rect x="${labelWidth}" y="8" width="${barMaxWidth}" height="18" rx="9" fill="#eef2ff" />
          <rect x="${labelWidth}" y="8" width="${barW}" height="18" rx="9" fill="${color}" />
          <text x="${labelWidth + barMaxWidth + 10}" y="22" font-size="13" font-weight="700" fill="#4f46e5">${item.value.toFixed(2)}</text>
        </g>
      `;
    })
    .join("");

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="svg-chart" role="img" aria-label="항목별 평균 점수 막대 차트">
      ${rows}
    </svg>
  `;
}

function renderRadarChart(container, labels, studentValues, avgValues) {
  if (!container) return;
  const n = labels.length;
  if (n < 3) {
    container.innerHTML = `<p class="empty-text">레이더 차트를 표시할 항목이 부족합니다.</p>`;
    return;
  }

  const size = 320;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const radius = 100;

  const angleFor = (i) => -Math.PI / 2 + (2 * Math.PI * i) / n;
  const pointFor = (i, val) => {
    const r = (Math.max(0, Math.min(5, val)) / 5) * radius;
    const a = angleFor(i);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };

  const rings = [1, 2, 3, 4, 5]
    .map((level) => {
      const pts = labels.map((_, i) => pointFor(i, level).join(",")).join(" ");
      return `<polygon points="${pts}" fill="none" stroke="#e3e7ef" stroke-width="1" />`;
    })
    .join("");

  const axes = labels
    .map((_, i) => {
      const [x, y] = pointFor(i, 5);
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#e3e7ef" stroke-width="1" />`;
    })
    .join("");

  const avgPts = avgValues.map((v, i) => pointFor(i, v).join(",")).join(" ");
  const stuPts = studentValues.map((v, i) => pointFor(i, v).join(",")).join(" ");

  const dots = studentValues
    .map((v, i) => {
      const [x, y] = pointFor(i, v);
      return `<circle cx="${x}" cy="${y}" r="4" fill="#4f46e5" stroke="#fff" stroke-width="1.5" />`;
    })
    .join("");

  const labelEls = labels
    .map((lbl, i) => {
      const [x, y] = pointFor(i, 6.15);
      const short = lbl.length > 7 ? `${lbl.slice(0, 7)}…` : lbl;
      const anchor = Math.abs(x - cx) < 12 ? "middle" : x > cx ? "start" : "end";
      return `<text x="${x}" y="${y}" font-size="11.5" font-weight="600" fill="#1e2432" text-anchor="${anchor}" dominant-baseline="middle">${escapeSvg(short)}</text>`;
    })
    .join("");

  container.innerHTML = `
    <svg viewBox="0 0 ${size} ${size}" class="svg-radar" role="img" aria-label="학생 역량 레이더 차트">
      ${rings}
      ${axes}
      <polygon points="${avgPts}" fill="rgba(100, 112, 135, 0.14)" stroke="#647087" stroke-width="1.5" stroke-dasharray="4 3" />
      <polygon points="${stuPts}" fill="rgba(79, 70, 229, 0.22)" stroke="#4f46e5" stroke-width="2.2" />
      ${dots}
      ${labelEls}
    </svg>
    <div class="chart-legend">
      <span><i class="legend-dot primary"></i>선택 학생</span>
      <span><i class="legend-dot muted"></i>집단 평균</span>
    </div>
  `;
}

function escapeSvg(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
