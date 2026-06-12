/**
 * settings.js — Profile & Settings page
 */
import { demoUser } from '../utils/demoData.js';
import { showToast } from '../components/toast.js';

export async function renderSettings(container) {
  container.innerHTML = `
    <div class="dashboard-header">
      <h1 class="dashboard-header__greeting">⚙️ Settings</h1>
      <p class="dashboard-header__subtitle">Manage your profile, preferences, and connections</p>
      <div class="demo-banner"><span>⚡</span> Demo Mode — Changes won't persist</div>
    </div>

    <!-- Profile Section -->
    <div class="chart-section">
      <h2 class="section-title">👤 Profile</h2>
      <div class="glass-card" style="padding:var(--space-xl)">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-lg)">
          <div>
            <label class="form-label">Name</label>
            <input type="text" class="form-input" id="settings-name" value="${demoUser.name}" style="width:100%">
          </div>
          <div>
            <label class="form-label">Birth Year</label>
            <input type="number" class="form-input" id="settings-birth-year" value="1995" min="1950" max="2010" style="width:100%">
          </div>
          <div>
            <label class="form-label">Weight (kg)</label>
            <input type="number" class="form-input" id="settings-weight" value="70" min="30" max="200" step="0.5" style="width:100%">
          </div>
          <div>
            <label class="form-label">Max Heart Rate (bpm)</label>
            <input type="number" class="form-input" id="settings-max-hr" value="190" min="120" max="220" style="width:100%">
            <div style="font-size:0.75rem;color:var(--text-secondary);margin-top:4px">Formula: 220 - age = ${220 - (new Date().getFullYear() - 1995)}</div>
          </div>
        </div>
        <button class="btn btn--primary" id="settings-save-profile" style="margin-top:var(--space-lg)">💾 Save Profile</button>
      </div>
    </div>

    <!-- Preferences -->
    <div class="chart-section">
      <h2 class="section-title">🎛️ Preferences</h2>
      <div class="glass-card" style="padding:var(--space-xl)">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-lg)">
          <div>
            <label class="form-label">Distance Unit</label>
            <select class="form-input" id="settings-unit" style="width:100%">
              <option value="km" selected>Kilometers (km)</option>
              <option value="mi">Miles (mi)</option>
            </select>
          </div>
          <div>
            <label class="form-label">Week Starts On</label>
            <select class="form-input" id="settings-week-start" style="width:100%">
              <option value="monday" selected>Monday</option>
              <option value="sunday">Sunday</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- HC Webhook Status -->
    <div class="chart-section">
      <h2 class="section-title">📡 Health Connect Webhook</h2>
      <div class="glass-card" style="padding:var(--space-xl)">
        <div style="display:flex;align-items:center;gap:var(--space-md);margin-bottom:var(--space-lg)">
          <div style="width:12px;height:12px;border-radius:50%;background:#FFD166;box-shadow:0 0 8px rgba(255,209,102,0.4)"></div>
          <span style="font-weight:600;color:#FFD166">Waiting for Connection</span>
        </div>
        <div style="color:var(--text-secondary);font-size:0.9rem;line-height:1.6;margin-bottom:var(--space-lg)">
          <p style="margin-bottom:8px"><strong>Setup Instructions:</strong></p>
          <ol style="padding-left:20px;display:flex;flex-direction:column;gap:6px">
            <li>Install <strong>HC Webhook</strong> app from GitHub</li>
            <li>Enable Health Connect sync in Samsung Health settings</li>
            <li>Open HC Webhook → set webhook URL to your Supabase endpoint</li>
            <li>Add header: <code style="background:rgba(255,255,255,0.05);padding:2px 6px;border-radius:4px;font-family:JetBrains Mono;font-size:0.8rem">x-api-key: your-secret</code></li>
            <li>Select data types: Exercise, Heart Rate, Sleep, Steps, HRV</li>
            <li>Set sync interval to 15 minutes</li>
          </ol>
        </div>
        <div style="background:rgba(255,255,255,0.03);border-radius:8px;padding:var(--space-md);font-family:JetBrains Mono;font-size:0.8rem;color:var(--text-secondary);word-break:break-all">
          Webhook URL: https://your-project.supabase.co/functions/v1/hc-webhook
        </div>
      </div>
    </div>

    <!-- Data Management -->
    <div class="chart-section">
      <h2 class="section-title">💾 Data Management</h2>
      <div class="glass-card" style="padding:var(--space-xl)">
        <div style="display:flex;gap:var(--space-md);flex-wrap:wrap">
          <button class="btn btn--secondary" id="settings-export">📥 Export All Data (JSON)</button>
        </div>
      </div>
    </div>

    <!-- App Info -->
    <div class="chart-section">
      <h2 class="section-title">ℹ️ About</h2>
      <div class="glass-card" style="padding:var(--space-xl)">
        <div style="display:flex;flex-direction:column;gap:8px;color:var(--text-secondary);font-size:0.9rem">
          <div style="display:flex;justify-content:space-between"><span>App Version</span><span class="text-mono">1.0.0</span></div>
          <div style="display:flex;justify-content:space-between"><span>Stack</span><span>Vite + Vanilla JS + Chart.js + Supabase</span></div>
          <div style="display:flex;justify-content:space-between"><span>Data Source</span><span>Samsung Galaxy Fit 3 via HC Webhook</span></div>
          <div style="display:flex;justify-content:space-between"><span>Made with</span><span>❤️ by RunPulse</span></div>
        </div>
      </div>
    </div>
  `;

  // Event handlers
  container.querySelector('#settings-save-profile')?.addEventListener('click', () => {
    showToast({ message: 'Profile saved! (Demo mode)', type: 'success' });
  });

  container.querySelector('#settings-export')?.addEventListener('click', () => {
    const data = {
      profile: demoUser,
      exportedAt: new Date().toISOString(),
      note: 'Demo data export',
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `runpulse-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({ message: 'Data exported!', type: 'success' });
  });
}
