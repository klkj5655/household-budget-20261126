// Hand-drawn SVG charts. No library, no network: every chart is built from
// the household's own numbers in data.js.
import { money } from './data.js';

const HUES = ['#1f4d3a', '#c96f4a', '#d9a441', '#4a7a8c', '#7a5c8e', '#5c8a4d', '#b0523c', '#8c6d4a', '#3f6d5e', '#a34d6e', '#6d7a4a'];
const hue = (i) => HUES[i % HUES.length];

// Donut of spending by category. Each segment is a circle with a dash gap;
// the centre shows the month's total.
export function donut(cats) {
  const total = cats.reduce((s, c) => s + c.actual, 0);
  const RADIUS = 15.9155; // circumference 100
  let shift = 25;
  const slices = cats.map((c, i) => {
    const share = (c.actual / total) * 100;
    const gap = Math.max(share - 0.6, 0);
    const piece = `<circle r="${RADIUS}" cx="21" cy="21" fill="transparent" stroke="${hue(i)}" stroke-width="7" stroke-dasharray="${gap} ${100 - gap}" stroke-dashoffset="${shift}"/>`;
    shift -= share;
    return piece;
  });
  const key = cats.map((c, i) => {
    const share = ((c.actual / total) * 100).toFixed(1);
    return `<li><span class="swatch" style="background:${hue(i)}"></span>${c.name} <strong>${money(c.actual)}</strong> <span class="muted">${share}%</span></li>`;
  });
  const middle = `<text x="21" y="19.5" class="donut-total">$${Math.round(total).toLocaleString('en-US')}</text><text x="21" y="24.5" class="donut-label">spent in Nov</text>`;
  return `<div class="donut-wrap"><svg viewBox="0 0 42 42" role="img" aria-label="Spending by category, total ${money(total)}">${slices.join('')}${middle}</svg><ul class="legend">${key.join('')}</ul></div>`;
}

// Six-month bars: planned is a light outline rect behind a solid actual bar,
// so one column shows both numbers with no legend needed.
export function trend(monthsData) {
  const peak = Math.max(...monthsData.map((m) => Math.max(m.planned, m.actual))) * 1.08;
  const W = 560;
  const H = 220;
  const floor = H - 28;
  const slot = W / monthsData.length;
  const WIDTH = 34;
  const columns = monthsData.map((m, i) => {
    const x = i * slot + (slot - WIDTH) / 2;
    const actualH = (m.actual / peak) * (H - 48);
    const plannedH = (m.planned / peak) * (H - 48);
    const over = m.actual > m.planned;
    const outline = `<rect x="${x - 5}" y="${(floor - plannedH).toFixed(1)}" width="${WIDTH + 10}" height="${plannedH.toFixed(1)}" fill="none" stroke="#b9a98f" stroke-width="1.5" stroke-dasharray="3 2" rx="2"/>`;
    const solid = `<rect x="${x}" y="${(floor - actualH).toFixed(1)}" width="${WIDTH}" height="${actualH.toFixed(1)}" fill="${over ? '#b0523c' : '#1f4d3a'}" rx="2"/>`;
    const value = `<text x="${x + WIDTH / 2}" y="${(floor - actualH - 6).toFixed(1)}" class="bar-value">${money(m.actual)}</text>`;
    const label = `<text x="${x + WIDTH / 2}" y="${floor + 18}" class="bar-label">${m.month}</text>`;
    return `<g>${outline}${solid}${value}${label}</g>`;
  });
  const axis = `<line x1="0" y1="${floor}" x2="${W}" y2="${floor}" stroke="#d8cfc0" stroke-width="1"/>`;
  const key = `<p class="chart-key"><span class="key-solid"></span> Actual spending &nbsp; <span class="key-outline"></span> Planned (dashed outline) &nbsp; <span class="key-red"></span> Over plan</p>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly spending, June to November">${axis}${columns.join('')}</svg>
  ${key}`;
}

// Horizontal bars for the 50/30/20 rule check.
export function ruleBars(needs, wants, savingsPct) {
  const bar = (label, pct, target, note) => {
    const tone = pct <= target ? 'ok' : pct <= target + 10 ? 'warn' : 'over';
    const head = `<div class="rule-head"><span>${label}</span><strong>${pct.toFixed(1)}% <span class="muted">/ target ${target}%</span></strong></div>`;
    const track = `<div class="bar-track"><div class="bar-fill ${tone}" style="width:${Math.min(pct, 100).toFixed(1)}%"></div><div class="bar-target" style="left:${target}%"></div></div>`;
    return `<div class="rule-row">${head}${track}<p class="muted">${note}</p></div>`;
  };
  return [
    bar('Needs — housing, food, transport, utilities, health, childcare', needs, 50, 'Needs run high this month: childcare and the heating bill push it over the 50% guide.'),
    bar('Wants — eating out, entertainment, clothing, subscriptions', wants, 30, 'Wants are inside the guide. Dining out is the one to watch — it is $26.85 over plan.'),
    bar('Savings & extra debt payments', savingsPct, 20, 'Savings land just under the 20% guide. The $736.55 leftover can close the gap if it is moved, not spent.'),
  ].join('');
}
