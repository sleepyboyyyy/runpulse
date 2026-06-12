/**
 * storyCard.js — IG Story Card Generator (9:16 / 1080×1920)
 */
import { demoRuns, getRunsInRange, getWeeklyDistanceKm, getWeeklyAvgPace, getStreak } from '../utils/demoData.js';
import { showToast } from '../components/toast.js';

/* ── Helpers ──────────────────────────────────────── */

function formatPace(sPerKm) {
  if (!sPerKm) return '--:--';
  const m = Math.floor(sPerKm / 60);
  const s = Math.round(sPerKm % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatDuration(secs) {
  if (!secs) return '--:--';
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

const GRADIENTS = [
  { name: 'Emerald', value: 'linear-gradient(160deg, #06D6A0, #065F46)' },
  { name: 'Ocean', value: 'linear-gradient(160deg, #118AB2, #0E4D64)' },
  { name: 'Sunset', value: 'linear-gradient(160deg, #F77F00, #EF476F)' },
  { name: 'Purple', value: 'linear-gradient(160deg, #8B5CF6, #4C1D95)' },
  { name: 'Fire', value: 'linear-gradient(160deg, #EF476F, #F77F00)' },
  { name: 'Mono', value: 'linear-gradient(160deg, #1F2937, #0A0E1A)' },
];

const TEMPLATES = [
  { id: 'neon', name: 'Neon Runner', desc: 'Gradient + glow stats' },
  { id: 'minimal', name: 'Minimal Dark', desc: 'Clean, 3 big numbers' },
  { id: 'gradient', name: 'Gradient Stats', desc: 'Full stats + glassmorphism' },
  { id: 'weekly', name: 'Weekly Recap', desc: 'Weekly summary card' },
  { id: 'monthly', name: 'Monthly Wrap', desc: 'Monthly overview' },
];

/* ── Template Renderers ──────────────────────────── */

function renderTemplate(canvasEl, templateId, run, options) {
  const km = (run.distance_m / 1000).toFixed(1);
  const pace = formatPace(run.avg_pace_s_per_km);
  const dur = formatDuration(run.duration_s);
  const date = formatDate(run.started_at);
  const hr = run.avg_heart_rate || '--';
  const cal = run.calories || '--';
  const grad = options.gradient || GRADIENTS[0].value;
  const showBranding = options.branding !== false;
  const customText = options.customText || '';

  const brandingHtml = showBranding ? `<div style="font-family:Outfit;font-size:28px;color:rgba(255,255,255,0.5);letter-spacing:4px;text-transform:uppercase">RunPulse</div>` : '';
  const customHtml = customText ? `<div style="font-style:italic;font-size:32px;color:rgba(255,255,255,0.8);margin:40px 0;font-family:Inter">"${customText}"</div>` : '';

  switch (templateId) {
    case 'neon':
      canvasEl.innerHTML = `
        <div style="width:1080px;height:1920px;background:${grad};display:flex;flex-direction:column;align-items:center;justify-content:center;color:white;font-family:Inter;padding:80px;box-sizing:border-box">
          <div style="font-family:Outfit;font-size:36px;opacity:0.7;margin-bottom:8px">🏃 RunPulse</div>
          <div style="font-size:28px;opacity:0.6;margin-bottom:60px">${date}</div>
          <div style="font-size:120px;font-weight:800;font-family:Outfit;text-shadow:0 0 60px rgba(255,255,255,0.3);margin-bottom:8px">${km}</div>
          <div style="font-size:36px;opacity:0.6;letter-spacing:6px;text-transform:uppercase;margin-bottom:80px">KILOMETERS</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;width:100%;max-width:600px;margin-bottom:60px">
            <div style="background:rgba(0,0,0,0.2);border-radius:24px;padding:36px;text-align:center;backdrop-filter:blur(10px)">
              <div style="font-size:48px;font-weight:700;font-family:JetBrains Mono">${dur}</div>
              <div style="font-size:22px;opacity:0.5;text-transform:uppercase;letter-spacing:3px;margin-top:8px">Duration</div>
            </div>
            <div style="background:rgba(0,0,0,0.2);border-radius:24px;padding:36px;text-align:center;backdrop-filter:blur(10px)">
              <div style="font-size:48px;font-weight:700;font-family:JetBrains Mono">${pace}</div>
              <div style="font-size:22px;opacity:0.5;text-transform:uppercase;letter-spacing:3px;margin-top:8px">Pace /km</div>
            </div>
            <div style="background:rgba(0,0,0,0.2);border-radius:24px;padding:36px;text-align:center;backdrop-filter:blur(10px)">
              <div style="font-size:48px;font-weight:700;font-family:JetBrains Mono">${hr}</div>
              <div style="font-size:22px;opacity:0.5;text-transform:uppercase;letter-spacing:3px;margin-top:8px">Avg BPM</div>
            </div>
            <div style="background:rgba(0,0,0,0.2);border-radius:24px;padding:36px;text-align:center;backdrop-filter:blur(10px)">
              <div style="font-size:48px;font-weight:700;font-family:JetBrains Mono">${cal}</div>
              <div style="font-size:22px;opacity:0.5;text-transform:uppercase;letter-spacing:3px;margin-top:8px">Calories</div>
            </div>
          </div>
          ${customHtml}
          ${brandingHtml}
        </div>`;
      break;

    case 'minimal':
      canvasEl.innerHTML = `
        <div style="width:1080px;height:1920px;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;color:white;font-family:JetBrains Mono;padding:80px;box-sizing:border-box">
          <div style="font-size:24px;opacity:0.4;margin-bottom:100px;font-family:Inter">${date}</div>
          <div style="font-size:160px;font-weight:800;font-family:Outfit;letter-spacing:-4px;margin-bottom:20px">${km}<span style="font-size:48px;opacity:0.4"> km</span></div>
          <div style="display:flex;gap:100px;margin-bottom:100px">
            <div style="text-align:center"><div style="font-size:64px;font-weight:700">${pace}</div><div style="font-size:20px;opacity:0.3;margin-top:8px">PACE</div></div>
            <div style="text-align:center"><div style="font-size:64px;font-weight:700">${dur}</div><div style="font-size:20px;opacity:0.3;margin-top:8px">TIME</div></div>
          </div>
          ${customHtml}
          ${brandingHtml}
        </div>`;
      break;

    case 'gradient':
      canvasEl.innerHTML = `
        <div style="width:1080px;height:1920px;background:${grad};display:flex;flex-direction:column;align-items:center;justify-content:center;color:white;font-family:Inter;padding:60px;box-sizing:border-box">
          <div style="background:rgba(0,0,0,0.35);backdrop-filter:blur(20px);border-radius:40px;padding:80px 60px;width:100%;max-width:900px;text-align:center;border:1px solid rgba(255,255,255,0.1)">
            <div style="font-size:28px;opacity:0.6;margin-bottom:8px;font-family:Outfit">🏃 ${date}</div>
            <div style="font-size:100px;font-weight:800;font-family:Outfit;margin:30px 0">${km} <span style="font-size:36px;opacity:0.5">km</span></div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:30px;margin:40px 0">
              <div><div style="font-size:40px;font-weight:700;font-family:JetBrains Mono">${dur}</div><div style="opacity:0.5;font-size:18px;margin-top:4px">Duration</div></div>
              <div><div style="font-size:40px;font-weight:700;font-family:JetBrains Mono">${pace}</div><div style="opacity:0.5;font-size:18px;margin-top:4px">Pace /km</div></div>
              <div><div style="font-size:40px;font-weight:700;font-family:JetBrains Mono">${hr} <span style="font-size:20px;opacity:0.5">bpm</span></div><div style="opacity:0.5;font-size:18px;margin-top:4px">Avg HR</div></div>
              <div><div style="font-size:40px;font-weight:700;font-family:JetBrains Mono">${cal}</div><div style="opacity:0.5;font-size:18px;margin-top:4px">Calories</div></div>
            </div>
            ${customHtml}
          </div>
          <div style="margin-top:40px">${brandingHtml}</div>
        </div>`;
      break;

    case 'weekly': {
      const weekRuns = getRunsInRange(7);
      const totalKm = getWeeklyDistanceKm();
      const avgPace = getWeeklyAvgPace();
      const streak = getStreak();
      canvasEl.innerHTML = `
        <div style="width:1080px;height:1920px;background:${grad};display:flex;flex-direction:column;align-items:center;justify-content:center;color:white;font-family:Inter;padding:80px;box-sizing:border-box">
          <div style="font-family:Outfit;font-size:36px;opacity:0.7;margin-bottom:8px">📊 Weekly Recap</div>
          <div style="font-size:24px;opacity:0.5;margin-bottom:60px">Last 7 Days</div>
          <div style="font-size:100px;font-weight:800;font-family:Outfit;margin-bottom:8px">${totalKm.toFixed(1)}</div>
          <div style="font-size:28px;opacity:0.5;letter-spacing:4px;text-transform:uppercase;margin-bottom:60px">TOTAL KM</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:30px;width:100%;max-width:700px;margin-bottom:60px">
            <div style="background:rgba(0,0,0,0.2);border-radius:20px;padding:30px;text-align:center;backdrop-filter:blur(10px)">
              <div style="font-size:48px;font-weight:700;font-family:JetBrains Mono">${weekRuns.length}</div>
              <div style="font-size:18px;opacity:0.5;margin-top:6px">Runs</div>
            </div>
            <div style="background:rgba(0,0,0,0.2);border-radius:20px;padding:30px;text-align:center;backdrop-filter:blur(10px)">
              <div style="font-size:48px;font-weight:700;font-family:JetBrains Mono">${formatPace(avgPace)}</div>
              <div style="font-size:18px;opacity:0.5;margin-top:6px">Avg Pace</div>
            </div>
            <div style="background:rgba(0,0,0,0.2);border-radius:20px;padding:30px;text-align:center;backdrop-filter:blur(10px)">
              <div style="font-size:48px;font-weight:700;font-family:JetBrains Mono">${streak}🔥</div>
              <div style="font-size:18px;opacity:0.5;margin-top:6px">Streak</div>
            </div>
          </div>
          ${customHtml}
          ${brandingHtml}
        </div>`;
      break;
    }

    case 'monthly': {
      const now = new Date();
      const monthRuns = demoRuns.filter(r => {
        const d = new Date(r.started_at);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
      const monthKm = monthRuns.reduce((s, r) => s + (r.distance_m || 0), 0) / 1000;
      const monthCal = monthRuns.reduce((s, r) => s + (r.calories || 0), 0);
      canvasEl.innerHTML = `
        <div style="width:1080px;height:1920px;background:${grad};display:flex;flex-direction:column;align-items:center;justify-content:center;color:white;font-family:Inter;padding:80px;box-sizing:border-box">
          <div style="font-family:Outfit;font-size:36px;opacity:0.7;margin-bottom:8px">📅 Monthly Wrap</div>
          <div style="font-size:28px;opacity:0.5;margin-bottom:60px">${now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</div>
          <div style="font-size:100px;font-weight:800;font-family:Outfit;margin-bottom:8px">${monthKm.toFixed(1)}</div>
          <div style="font-size:28px;opacity:0.5;letter-spacing:4px;text-transform:uppercase;margin-bottom:60px">TOTAL KM</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:30px;width:100%;max-width:600px;margin-bottom:60px">
            <div style="background:rgba(0,0,0,0.2);border-radius:20px;padding:30px;text-align:center;backdrop-filter:blur(10px)">
              <div style="font-size:48px;font-weight:700;font-family:JetBrains Mono">${monthRuns.length}</div>
              <div style="font-size:18px;opacity:0.5;margin-top:6px">Total Runs</div>
            </div>
            <div style="background:rgba(0,0,0,0.2);border-radius:20px;padding:30px;text-align:center;backdrop-filter:blur(10px)">
              <div style="font-size:48px;font-weight:700;font-family:JetBrains Mono">${Math.round(monthCal).toLocaleString()}</div>
              <div style="font-size:18px;opacity:0.5;margin-top:6px">Calories</div>
            </div>
          </div>
          ${customHtml}
          ${brandingHtml}
        </div>`;
      break;
    }

    default:
      canvasEl.innerHTML = '<div style="width:1080px;height:1920px;background:#111;color:white;display:flex;align-items:center;justify-content:center;font-size:48px">Select a template</div>';
  }
}

/* ── Main Render ─────────────────────────────────── */

export async function renderStoryCard(container) {
  let selectedTemplate = 'neon';
  let selectedRunIdx = 0;
  let selectedGradient = GRADIENTS[0].value;
  let showBranding = true;
  let customText = '';

  container.innerHTML = `
    <div class="dashboard-header">
      <h1 class="dashboard-header__greeting">📸 IG Story Card</h1>
      <p class="dashboard-header__subtitle">Create beautiful 9:16 cards to share on Instagram Stories</p>
      <div class="demo-banner"><span>⚡</span> Demo Mode</div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 300px;gap:var(--space-xl);align-items:start" class="story-layout">
      <!-- Preview Area -->
      <div>
        <h2 class="section-title">Preview</h2>
        <div class="glass-card" style="padding:var(--space-lg);display:flex;justify-content:center;overflow:hidden">
          <div id="story-preview" style="width:270px;height:480px;border-radius:12px;overflow:hidden;box-shadow:0 8px 32px rgba(0,0,0,0.5)">
            <div id="story-preview-inner" style="width:1080px;height:1920px;transform:scale(0.25);transform-origin:top left"></div>
          </div>
        </div>
        <div style="display:flex;gap:var(--space-md);margin-top:var(--space-lg);justify-content:center">
          <button class="btn btn--primary" id="story-download-btn">⬇️ Download PNG</button>
        </div>
      </div>

      <!-- Controls -->
      <div>
        <h2 class="section-title">Customize</h2>
        <div class="glass-card" style="padding:var(--space-lg);display:flex;flex-direction:column;gap:var(--space-md)">
          <!-- Template Select -->
          <div>
            <label class="form-label">Template</label>
            <select id="story-template" class="form-input" style="width:100%">
              ${TEMPLATES.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}
            </select>
          </div>

          <!-- Run Select -->
          <div>
            <label class="form-label">Select Run</label>
            <select id="story-run" class="form-input" style="width:100%">
              ${demoRuns.slice(0, 10).map((r, i) => `<option value="${i}">${formatDate(r.started_at)} — ${(r.distance_m/1000).toFixed(1)} km</option>`).join('')}
            </select>
          </div>

          <!-- Gradient -->
          <div>
            <label class="form-label">Background</label>
            <div id="gradient-picker" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
              ${GRADIENTS.map((g, i) => `
                <button class="gradient-swatch${i === 0 ? ' active' : ''}" data-idx="${i}" style="
                  height:40px;border-radius:8px;background:${g.value};border:2px solid ${i === 0 ? '#fff' : 'transparent'};
                  cursor:pointer;transition:border-color 0.2s;
                " title="${g.name}"></button>
              `).join('')}
            </div>
          </div>

          <!-- Branding Toggle -->
          <div style="display:flex;align-items:center;justify-content:space-between">
            <label class="form-label" style="margin:0">Show Branding</label>
            <label style="position:relative;display:inline-block;width:48px;height:26px">
              <input type="checkbox" id="story-branding" checked style="opacity:0;width:0;height:0">
              <span style="position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background:rgba(255,255,255,0.1);border-radius:26px;transition:0.3s"></span>
            </label>
          </div>

          <!-- Custom Text -->
          <div>
            <label class="form-label">Custom Text</label>
            <input type="text" id="story-custom-text" class="form-input" placeholder="Add a caption..." style="width:100%">
          </div>
        </div>
      </div>
    </div>

    <!-- Hidden full-size canvas for export -->
    <div id="story-export-canvas" style="position:fixed;left:-9999px;top:0;overflow:hidden"></div>
  `;

  // Elements
  const previewInner = container.querySelector('#story-preview-inner');
  const exportCanvas = container.querySelector('#story-export-canvas');
  const templateSelect = container.querySelector('#story-template');
  const runSelect = container.querySelector('#story-run');
  const gradientPicker = container.querySelector('#gradient-picker');
  const brandingToggle = container.querySelector('#story-branding');
  const customTextInput = container.querySelector('#story-custom-text');
  const downloadBtn = container.querySelector('#story-download-btn');

  function updatePreview() {
    const run = demoRuns[selectedRunIdx];
    const opts = { gradient: selectedGradient, branding: showBranding, customText };
    renderTemplate(previewInner, selectedTemplate, run, opts);
    renderTemplate(exportCanvas, selectedTemplate, run, opts);
  }

  updatePreview();

  templateSelect.addEventListener('change', (e) => { selectedTemplate = e.target.value; updatePreview(); });
  runSelect.addEventListener('change', (e) => { selectedRunIdx = parseInt(e.target.value); updatePreview(); });
  brandingToggle.addEventListener('change', (e) => { showBranding = e.target.checked; updatePreview(); });
  customTextInput.addEventListener('input', (e) => { customText = e.target.value; updatePreview(); });

  gradientPicker.addEventListener('click', (e) => {
    const swatch = e.target.closest('.gradient-swatch');
    if (!swatch) return;
    const idx = parseInt(swatch.dataset.idx);
    selectedGradient = GRADIENTS[idx].value;
    gradientPicker.querySelectorAll('.gradient-swatch').forEach((s, i) => {
      s.style.borderColor = i === idx ? '#fff' : 'transparent';
      s.classList.toggle('active', i === idx);
    });
    updatePreview();
  });

  downloadBtn.addEventListener('click', async () => {
    try {
      downloadBtn.disabled = true;
      downloadBtn.textContent = '⏳ Generating...';
      const { toPng } = await import('html-to-image');
      const node = exportCanvas.firstElementChild;
      if (!node) { showToast({ message: 'No template to export', type: 'error' }); return; }
      const dataUrl = await toPng(node, { width: 1080, height: 1920, pixelRatio: 1 });
      const link = document.createElement('a');
      const run = demoRuns[selectedRunIdx];
      const dateStr = new Date(run.started_at).toISOString().split('T')[0];
      link.download = `runpulse-${selectedTemplate}-${dateStr}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast({ message: 'Story card downloaded! 📸', type: 'success' });
    } catch (err) {
      console.error('Export error:', err);
      showToast({ message: 'Export failed. Try again.', type: 'error' });
    } finally {
      downloadBtn.disabled = false;
      downloadBtn.textContent = '⬇️ Download PNG';
    }
  });
}
