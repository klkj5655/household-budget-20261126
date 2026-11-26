// Hand-drawn SVG charts. No library, no network: every chart is built from
// the household's own numbers in data.js.
import { money } from './data.js';

const PALETTE = ['#1f4d3a', '#c96f4a', '#d9a441', '#4a7a8c', '#7a5c8e', '#5c8a4d', '#b0523c', '#8c6d4a', '#3f6d5e', '#a34d6e', '#6d7a4a'];

// Donut of spending by category. Each segment is a circle with a dash gap;
// the centre shows the month's total.
export function donut(cats) {
  const total = cats.reduce((s, c) => s + c.actual, 0);
  const R = 15.9155; // circumference 100
  let offset = 25;
  const segs = cats
    .map((c, i) => {
      const pct = (c.actual / total) * 100;
      const dash = `${Math.max(pct - 0.6, 0)} ${100 - Math.max(pct - 0.6, 0)}`;
      const el = `<circle r="${R}" cx="21" cy="21" fill="transparent" stroke="${PALETTE[i % PALETTE.length]}" stroke-width="7" stroke-dasharray="${dash}" stroke-dashoffset="${offset}"/>`;
      offset -= pct;
      return el;
    })
    .join('');
  const legend = cats
    .map(
      (c, i) =>
        `<li><span class="swatch" style="background:${PALETTE[i % PALETTE.length]}"></span>${c.name} <strong>${money(c.actual)}</strong> <span class="muted">${((c.actual / total) * 100).toFixed(1)}%</span></li>`,
    )
    .join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 42 42" role="img" aria-label="Spending by category, total ${money(total)}">${segs}<text x="21" y="19.5" class="donut-total">$${Math.round(total).toLocaleString('en-US')}</text><text x="21" y="24.5" class="donut-label">spent in Nov</text></svg><ul class="legend">${legend}</ul></div>`;
}

// Six-month bars: planned is a light outline rect behind a solid actual bar,
// so one column shows both numbers with no legend needed.
export function trend(monthsData) {
  const max = Math.max(...monthsData.map((m) => Math.max(m.planned, m.actual))) * 1.08;
  const W = 560;
  const H = 220;
  const base = H - 28;
  const slot = W / monthsData.length;
  const barW = 34;
  const bars = monthsData
    .map((m, i) => {
      const x = i * slot + (slot - barW) / 2;
      const ah = (m.actual / max) * (H - 48);
      const ph = (m.planned / max) * (H - 48);
      const over = m.actual > m.planned;
      return `<g>
        <rect x="${x - 5}" y="${(base - ph).toFixed(1)}" width="${barW + 10}" height="${ph.toFixed(1)}" fill="none" stroke="#b9a98f" stroke-width="1.5" stroke-dasharray="3 2" rx="2"/>
        <rect x="${x}" y="${(base - ah).toFixed(1)}" width="${barW}" height="${ah.toFixed(1)}" fill="${over ? '#b0523c' : '#1f4d3a'}" rx="2"/>
        <text x="${x + barW / 2}" y="${(base - ah - 6).toFixed(1)}" class="bar-value">${money(m.actual)}</text>
        <text x="${x + barW / 2}" y="${base + 18}" class="bar-label">${m.month}</text>
      </g>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly spending, June to November"><line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="#d8cfc0" stroke-width="1"/>${bars}</svg>
  <p class="chart-key"><span class="key-solid"></span> Actual spending &nbsp; <span class="key-outline"></span> Planned (dashed outline) &nbsp; <span class="key-red"></span> Over plan</p>`;
}

// Horizontal bars for the 50/30/20 rule check.
export function ruleBars(needs, wants, savingsPct) {
  const row = (label, pct, target, note) => {
    const cls = pct <= target ? 'ok' : pct <= target + 10 ? 'warn' : 'over';
    return `<div class="rule-row"><div class="rule-head"><span>${label}</span><strong>${pct.toFixed(1)}% <span class="muted">/ target ${target}%</span></strong></div>
    <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(pct, 100).toFixed(1)}%"></div><div class="bar-target" style="left:${target}%"></div></div>
    <p class="muted">${note}</p></div>`;
  };
  return (
    row('Needs — housing, food, transport, utilities, health, childcare', needs, 50, 'Needs run high this month: childcare and the heating bill push it over the 50% guide.') +
    row('Wants — eating out, entertainment, clothing, subscriptions', wants, 30, 'Wants are inside the guide. Dining out is the one to watch — it is $26.85 over plan.') +
    row('Savings & extra debt payments', savingsPct, 20, 'Savings land just under the 20% guide. The $736.55 leftover can close the gap if it is moved, not spent.')
  );
}
