window.PC2 = window.PC2 || {};

window.PC2.UI = (function () {
  const State = window.PC2.State;

  function injectStyles() {
    if (document.querySelector('link.pc2-style')) return;
    const link = document.createElement('link');
    link.className = 'pc2-style';
    link.rel = 'stylesheet';
    link.type = 'text/css';
    const stylesURL = document.documentElement.getAttribute('data-pc2-styles-url') || '';
    link.href = stylesURL;
    document.head.appendChild(link);
  }

  function buildBody(container) {
    let opts = '<option value="">Select Problem</option>';
    let clarOpts = '<option value="General">General</option>';
    if (State.isBeforeContest) {
      opts = '<option value="">Contest not started</option>';
      clarOpts = '<option value="General">General (Contest not started)</option>';
    } else {
      State.problems.forEach(({ letter, name }) => {
        opts += `<option value="${letter}">${letter} - ${name}</option>`;
        clarOpts += `<option value="${letter}">${letter} - ${name}</option>`;
      });
    }

    const target = container || document.body;
    if (target === document.body) {
      document.body.className = '';
    }
    target.innerHTML = `
        <div class="app-resizer" id="app-resizer">
          <div class="app-window" id="app-window">
            <div class="title-bar">
              <div class="title-bar-text">&#9749; PC^2 TEAM 1 (Site 1) [RUNNING] 9.10.0-7065</div>
            <div class="title-bar-controls">
              <button>_</button><button>&#9633;</button><button id="btn-close">&#x2715;</button>
            </div>
          </div>
          <div class="window-body">
            <div class="app-header">
              <div class="time-left">${State.isCountdown ? '...' : 'FINISHED'}</div>
              <div style="display: flex; gap: 6px; align-items: center;">
                <button class="win-btn" id="print-all-btn" style="font-weight: bold; display: flex; align-items: center; gap: 5px; padding: 4px 10px;" title="Export all problems to a single PDF">
                  <span style="font-size: 13px; line-height: 1;">🖨️</span> Print Statement
                </button>
                <button class="win-btn" id="exit-btn" style="padding: 4px 12px;">Exit</button>
              </div>
            </div>
            <div class="tabs">
              <div class="tab active" data-target="tab-submit">Submit Run</div>
              <div class="tab" data-target="tab-runs">View Runs</div>
              <div class="tab" data-target="tab-request-clar">Request Clarification</div>
              <div class="tab" data-target="tab-view-clars">View Clarifications</div>
              <div class="tab" data-target="tab-options">Options</div>
              <div class="tab" data-target="tab-about">About</div>
            </div>
            
            <div id="tab-submit" class="tab-content active">
              <div class="form-group">
                <span class="form-label">Problem</span>
                <select id="problem-select">${opts}</select>
              </div>
              <div class="form-group">
                <span class="form-label">Language</span>
                <select id="language-select">
                  <option value="">Select Language</option>
                  <option value="91" data-short="C++"     selected>GNU G++23 14.2 (64 bit, msys2)</option>
                  <option value="89" data-short="C++"            >GNU G++20 13.2 (64 bit, winlibs)</option>
                  <option value="54" data-short="C++"            >GNU G++17 7.3.0</option>
                  <option value="43" data-short="C"              >GNU GCC C11 5.1.0</option>
                  <option value="87" data-short="Java"           >Java 21 64bit</option>
                  <option value="36" data-short="Java"           >Java 8 32bit</option>
                  <option value="83" data-short="Kotlin"         >Kotlin 1.7.20</option>
                  <option value="88" data-short="Kotlin"         >Kotlin 1.9.21</option>
                  <option value="99" data-short="Kotlin"         >Kotlin 2.2.0</option>
                  <option value="31" data-short="Python 3"       >Python 3.13.2</option>
                  <option value="7"  data-short="Python 2"       >Python 2.7.18</option>
                  <option value="70" data-short="PyPy 3"         >PyPy 3.10 (7.3.15, 64bit)</option>
                  <option value="41" data-short="PyPy 3"         >PyPy 3.6.9 (7.3.0)</option>
                  <option value="75" data-short="Rust"           >Rust 1.89.0 (2021)</option>
                  <option value="98" data-short="Rust"           >Rust 1.89.0 (2024)</option>
                  <option value="96" data-short="C#"             >C# 13, .NET SDK 9</option>
                  <option value="79" data-short="C#"             >C# 10, .NET SDK 6.0</option>
                  <option value="32" data-short="Go"             >Go 1.22.2</option>
                  <option value="55" data-short="Node.js"        >Node.js 15.8.0 (64bit)</option>
                  <option value="67" data-short="Ruby"           >Ruby 3.2.2</option>
                </select>
              </div>
              <div class="form-group">
                <span class="form-label">Main File</span>
                <div class="file-row">
                  <div class="file-display-box empty" id="file-display">No file selected</div>
                  <button class="win-btn" id="select-file-btn">Select...</button>
                </div>
              </div>
              <div class="additional-files-box">
                <div class="additional-files-header">
                  <span>Additional Files</span>
                  <div class="scrollbar-fake"></div>
                </div>
              </div>
              <div class="action-buttons">
                <button class="win-btn">Add</button>
                <button class="win-btn">Remove</button>
              </div>
              <div class="bottom-buttons">
                <button class="win-btn">Test</button>
                <button class="win-btn" id="submit-btn">Submit</button>
              </div>
            </div>

            <div id="tab-runs" class="tab-content">
               <div style="display:flex; justify-content: flex-end; font-size: 11px; margin-bottom: 2px; font-weight: bold;"><span id="runs-count">0</span></div>
               <div class="pc2-table-container">
                 <table class="pc2-table">
                   <thead>
                     <tr>
                       <th>Site</th>
                       <th>Run Id</th>
                       <th>Problem</th>
                       <th>Time &#9652;</th>
                       <th>Status</th>
                       <th>Balloon</th>
                       <th>Language</th>
                     </tr>
                   </thead>
                   <tbody id="runs-tbody">
                     <tr><td colspan="7" style="text-align:center;">Loading...</td></tr>
                   </tbody>
                 </table>
               </div>
               <div style="text-align: center; margin-top: 10px; padding-bottom: 5px;">
                 <button class="win-btn">Filter</button>
               </div>
            </div>

            <div id="tab-request-clar" class="tab-content" style="padding: 15px 20px;">
              <div class="form-group">
                <span class="form-label">Problem</span>
                <select id="request-clar-problem-select">${clarOpts}</select>
              </div>
              <fieldset style="border: 1px solid #999; border-radius: 3px; padding: 6px 10px; margin-bottom: 12px; margin-top: 10px; background: transparent;">
                <legend style="font-size: 11px; font-weight: bold; padding: 0 4px; color: #333;">Clarification Question</legend>
                <textarea id="request-clar-text" style="width: 100%; height: 90px; background: #fff; border: 1px inset #999; resize: none; font-size: 12px; font-family: 'Segoe UI', Tahoma, sans-serif; padding: 6px; outline: none;"></textarea>
              </fieldset>
              <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px;">
                <button class="win-btn" id="submit-clar-btn">Submit</button>
              </div>
            </div>

            <div id="tab-view-clars" class="tab-content" style="padding: 10px 14px;">
              <div class="pc2-table-container" style="height: 150px; margin-bottom: 10px;">
                <table class="pc2-table">
                  <thead>
                    <tr>
                      <th style="width: 12%;">Site ▴</th>
                      <th style="width: 12%;">Team</th>
                      <th style="width: 12%;">Clar Id</th>
                      <th style="width: 10%;">Time</th>
                      <th style="width: 12%;">Status</th>
                      <th style="width: 12%;">Problem</th>
                      <th style="width: 15%;">Question</th>
                      <th style="width: 15%;">Answer</th>
                    </tr>
                  </thead>
                  <tbody id="clars-tbody">
                    <tr><td colspan="8" style="text-align:center;">Loading clarifications...</td></tr>
                  </tbody>
                </table>
              </div>
              
              <fieldset style="border: 1px solid #999; border-radius: 3px; padding: 4px 8px; margin-bottom: 6px; background: transparent;">
                <legend style="font-size: 11px; font-weight: bold; padding: 0 4px; color: #333;">Clarification</legend>
                <textarea id="clar-question-text" readonly style="width: 100%; height: 40px; background: #e4e7ec; border: 1px inset #999; resize: none; font-size: 11px; font-family: 'Segoe UI', Tahoma, sans-serif; padding: 4px; outline: none;"></textarea>
              </fieldset>

              <div style="border-top: 1px dotted #999; margin: 6px 0;"></div>

              <fieldset style="border: 1px solid #999; border-radius: 3px; padding: 4px 8px; margin-bottom: 8px; background: transparent;">
                <legend style="font-size: 11px; font-weight: bold; padding: 0 4px; color: #333;">Answer</legend>
                <textarea id="clar-answer-text" readonly style="width: 100%; height: 40px; background: #e4e7ec; border: 1px inset #999; resize: none; font-size: 11px; font-family: 'Segoe UI', Tahoma, sans-serif; padding: 4px; outline: none;"></textarea>
              </fieldset>

              <div style="text-align: center; margin-top: 6px; padding-bottom: 4px;">
                <button class="win-btn" id="clars-filter-btn">Filter</button>
              </div>
            </div>

            <div id="tab-options" class="tab-content" style="padding: 25px 30px;">
              <h2 style="font-size: 16px; margin-bottom: 20px; border-bottom: 1px solid #ccc; padding-bottom: 5px;">PC^2 Options</h2>
              
              <div class="form-group" style="margin-bottom: 20px;">
                <label style="font-size: 13px; font-weight: bold; display: flex; align-items: center; gap: 8px; cursor: pointer;">
                  <input type="checkbox" id="opt-fancy-bg" style="cursor: pointer; width: 16px; height: 16px;" />
                  Enable Fancy Background (Balloons & Verdicts)
                </label>
              </div>

              <div class="form-group">
                <label style="font-size: 13px; font-weight: bold; display: block; margin-bottom: 8px;">
                  Window Scale: <span id="opt-scale-val">100%</span>
                </label>
                <div style="display: flex; align-items: center; gap: 10px;">
                  <input type="range" id="opt-scale" min="0.5" max="2.0" step="0.05" value="1.0" style="width: 250px; cursor: pointer;" />
                  <button class="win-btn" id="opt-scale-reset" style="min-width: 60px; padding: 2px 10px;">Reset</button>
                </div>
              </div>
            </div>

            <div id="tab-about" class="tab-content" style="padding: 25px 30px;">
              <div style="display: flex; gap: 20px; align-items: flex-start;">
                <div style="font-size: 48px;">&#9749;</div>
                <div style="flex-grow: 1;">
                  <h2 style="font-size: 16px; margin-bottom: 12px; color: #000;">PC^2 Contest Control System</h2>
                  <div style="background: #fff; border: 1px solid #999; padding: 12px; font-size: 13px; line-height: 1.6; box-shadow: inset 1px 1px 3px #ddd;">
                    <p><b>Version:</b> 9.10.0-7065 (Codeforces Edition)</p>
                    <p><b>Developer:</b> Abdo Sleem</p>
                    <p style="margin-top: 10px; color: #555;"><i>A custom interface built to emulate the classic PC^2 environment for Codeforces contests.</i></p>
                  </div>
                </div>
              </div>
            </div>

          </div>
          <div class="status-bar">
            <span class="status-cell">Contest: CF ${State.contestId}</span>
            <span class="status-cell" id="status-problem">Problem: —</span>
            <span class="status-cell" id="status-lang">Language: G++23</span>
            <span class="status-cell" id="status-file">File: —</span>
          </div>
          </div>
        </div>
        <div id="toast"></div>`;
  }

  function buildScoreboard(data) {
    document.body.className = 'scoreboard-page';
    
    let html = `
      <div class="scoreboard-header">
        <h1>Summary - ${data.title || 'Scoreboard'}</h1>
      </div>
      <table class="scoreboard-table">
        <thead>
          <tr>
    `;
    data.headers.forEach((h, i) => {
      html += `<th>${h}</th>`;
    });
    html += `</tr></thead><tbody>`;

    data.rows.forEach(row => {
      html += `<tr>`;
      row.forEach((cell, i) => {
        if (typeof cell === 'string') {
           const classText = (i === 1) ? 'text-left' : '';
           html += `<td class="${classText}">${cell}</td>`;
        } else {
           html += `<td class="${cell.status}">${cell.text}`;
           if (cell.time) {
             html += `<span class="cell-time">${cell.time}</span>`;
           }
           html += `</td>`;
        }
      });
      html += `</tr>`;
    });

    html += `</tbody></table>`;
    document.body.innerHTML = html;
  }

  function showToast(msg, ok) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = ok ? 'ok' : '';
    t.style.display = 'block';
    clearTimeout(t._t);
    t._t = setTimeout(() => { t.style.display = 'none'; }, 3500);
  }

  function makeDraggable(el, handle) {
    let drag = false, sx, sy, il, it;
    handle.addEventListener('mousedown', e => {
      drag = true; sx = e.clientX; sy = e.clientY;
      il = el.offsetLeft; it = el.offsetTop;
      document.addEventListener('mousemove', mv);
      document.addEventListener('mouseup', up);
    });
    function mv(e) {
      if (!drag) return;
      el.style.left = (il + e.clientX - sx) + 'px';
      el.style.top = (it + e.clientY - sy) + 'px';
    }
    function up() {
      drag = false;
      document.removeEventListener('mousemove', mv);
      document.removeEventListener('mouseup', up);
    }
  }

  function showDialog({ runId, problem, language }) {
    document.getElementById('pc2-judgement-dialog')?.remove();
    document.getElementById('pc2-overlay')?.remove();

    const overlay = document.createElement('div');
    overlay.id = 'pc2-overlay';
    overlay.className = 'pc2-overlay';
    document.body.appendChild(overlay);

    const dialog = document.createElement('div');
    dialog.id = 'pc2-judgement-dialog';
    dialog.className = 'pc2-dialog';
    dialog.style.left = ((window.innerWidth - 330) / 2) + 'px';
    dialog.style.top = ((window.innerHeight - 270) / 2) + 'px';

    const header = document.createElement('div');
    header.className = 'pc2-header';
    header.innerHTML = '<div class="pc2-header-title"><span>&#9749;</span> Run Submitted</div>';
    const closeBtn = document.createElement('button');
    closeBtn.className = 'pc2-close';
    closeBtn.textContent = '×';
    header.appendChild(closeBtn);

    const body = document.createElement('div');
    body.className = 'pc2-body';
    body.innerHTML = `
            <div class="pc2-header-text"><div class="info-icon">i</div>Run Submission Received</div>
            <div class="pc2-row">Problem: <span class="val-blue">${problem}</span></div>
            <div class="pc2-row">Language: <span class="val-blue">${language}</span></div>
            <div class="pc2-row">Run Id: <span class="val-blue">${runId}</span></div>`;

    const footer = document.createElement('div');
    footer.className = 'pc2-footer';
    const okBtn = document.createElement('button');
    okBtn.className = 'pc2-ok-btn';
    okBtn.textContent = 'OK';
    footer.appendChild(okBtn);

    dialog.appendChild(header);
    dialog.appendChild(body);
    dialog.appendChild(footer);
    document.body.appendChild(dialog);

    function close() { dialog.remove(); overlay.remove(); }
    closeBtn.addEventListener('click', close);
    okBtn.addEventListener('click', close);
    makeDraggable(dialog, header);
  }

  function showVerdictDialog({ runId, problem, language, verdictText, verdictColor }) {
    // Map verdict text → internal key
    const _vt = (verdictText || '').toLowerCase();
    let verdictKey = 'other';
    if (_vt === 'correct')                       verdictKey = 'correct';
    else if (_vt.includes('wrong answer'))       verdictKey = 'wrong_answer';
    else if (_vt.includes('time-limit'))         verdictKey = 'time_limit';
    else if (_vt.includes('memory limit'))       verdictKey = 'memory_limit';
    else if (_vt.includes('run-time'))           verdictKey = 'runtime_error';
    else if (_vt.includes('compilation'))        verdictKey = 'compilation_error';
    else if (_vt.includes('output limit'))       verdictKey = 'output_limit';
    else if (_vt.includes('idleness'))           verdictKey = 'idleness_limit';
    else if (_vt === 'no - hacked')              verdictKey = 'hacked';
    else if (_vt.includes('partial'))            verdictKey = 'partial';
    else if (_vt === 'skipped')                  verdictKey = 'skipped';

    playSoundForEvent(verdictKey);

    document.getElementById('pc2-verdict-dialog')?.remove();
    document.getElementById('pc2-verdict-overlay')?.remove();

    const overlay = document.createElement('div');
    overlay.id = 'pc2-verdict-overlay';
    overlay.className = 'pc2-overlay';
    document.body.appendChild(overlay);

    const dialog = document.createElement('div');
    dialog.id = 'pc2-verdict-dialog';
    dialog.className = 'pc2-dialog';
    dialog.style.width = '420px';
    dialog.style.left = (Math.max(20, (window.innerWidth - 420) / 2 + 30)) + 'px';
    dialog.style.top = (Math.max(20, (window.innerHeight - 300) / 2 + 30)) + 'px';

    const header = document.createElement('div');
    header.className = 'pc2-header';
    header.innerHTML = '<div class="pc2-header-title"><span>&#9749;</span> Run Judgement Received</div>';
    const closeBtn = document.createElement('button');
    closeBtn.className = 'pc2-close';
    closeBtn.textContent = '×';
    header.appendChild(closeBtn);

    const body = document.createElement('div');
    body.className = 'pc2-body';
    body.innerHTML = `
            <div class="pc2-header-text"><div class="info-icon">i</div>Judge's Response</div>
            <div class="pc2-row">Problem: <span class="val-blue">${problem}</span></div>
            <div class="pc2-row">Language: <span class="val-blue">${language}</span></div>
            <div class="pc2-row">Run Id: <span class="val-blue">${runId}</span></div>
            <div class="pc2-row" style="margin-top:30px;">Judge's Response: 
              <span style="color:${verdictColor}; font-size:16px;">${verdictText}</span>
            </div>`;

    const footer = document.createElement('div');
    footer.className = 'pc2-footer';
    const okBtn = document.createElement('button');
    okBtn.className = 'pc2-ok-btn';
    okBtn.textContent = 'OK';
    footer.appendChild(okBtn);

    dialog.appendChild(header);
    dialog.appendChild(body);
    dialog.appendChild(footer);
    document.body.appendChild(dialog);

    function close() { dialog.remove(); overlay.remove(); }
    closeBtn.addEventListener('click', close);
    okBtn.addEventListener('click', close);
    makeDraggable(dialog, header);
  }

  function showConfirmDialog({ problem, language, filename, onConfirm, onCancel }) {
    document.getElementById('pc2-confirm-dialog')?.remove();
    document.getElementById('pc2-confirm-overlay')?.remove();

    const overlay = document.createElement('div');
    overlay.id = 'pc2-confirm-overlay';
    overlay.className = 'pc2-overlay';
    document.body.appendChild(overlay);

    const dialog = document.createElement('div');
    dialog.id = 'pc2-confirm-dialog';
    dialog.className = 'pc2-dialog';
    dialog.style.left = ((window.innerWidth - 330) / 2) + 'px';
    dialog.style.top = ((window.innerHeight - 250) / 2) + 'px';

    const header = document.createElement('div');
    header.className = 'pc2-header';
    header.innerHTML = '<div class="pc2-header-title"><span>&#9749;</span> Confirm Submit</div>';
    const closeBtn = document.createElement('button');
    closeBtn.className = 'pc2-close';
    closeBtn.textContent = '×';
    header.appendChild(closeBtn);

    const body = document.createElement('div');
    body.className = 'pc2-body';
    body.innerHTML = `
            <div class="pc2-header-text"><div class="info-icon">?</div>Submit Solution?</div>
            <div class="pc2-row" style="font-size:13px; margin-bottom:10px;">Are you sure you want to submit?</div>
            <div class="pc2-row" style="font-size:12px; margin-bottom:6px;">Problem: <span class="val-blue">${problem}</span></div>
            <div class="pc2-row" style="font-size:12px; margin-bottom:6px;">Language: <span class="val-blue">${language}</span></div>
            <div class="pc2-row" style="font-size:12px; margin-bottom:6px;">File: <span class="val-blue">${filename}</span></div>`;

    const footer = document.createElement('div');
    footer.className = 'pc2-footer';
    footer.style.gap = '15px';

    const yesBtn = document.createElement('button');
    yesBtn.className = 'pc2-ok-btn';
    yesBtn.id = 'confirm-yes-btn';
    yesBtn.style.cssText = 'background: #2e7d32; color: #fff; border: 1px solid #1b5e20; box-shadow: inset 1px 1px 0 #4caf50, inset -1px -1px 0 #0d3c0e; font-weight: bold; padding: 4px 22px;';
    yesBtn.textContent = 'Yes';

    const noBtn = document.createElement('button');
    noBtn.className = 'pc2-ok-btn';
    noBtn.id = 'confirm-no-btn';
    noBtn.textContent = 'No';

    footer.appendChild(yesBtn);
    footer.appendChild(noBtn);

    dialog.appendChild(header);
    dialog.appendChild(body);
    dialog.appendChild(footer);
    document.body.appendChild(dialog);

    function closeDialog() { dialog.remove(); overlay.remove(); }
    closeBtn.addEventListener('click', () => { closeDialog(); if (onCancel) onCancel(); });
    noBtn.addEventListener('click', () => { closeDialog(); if (onCancel) onCancel(); });
    yesBtn.addEventListener('click', () => { closeDialog(); if (onConfirm) onConfirm(); });
    makeDraggable(dialog, header);
  }

  function showLoginOverlay() {
    document.getElementById('pc2-login-overlay')?.remove();
    document.getElementById('pc2-login-dialog')?.remove();

    const overlay = document.createElement('div');
    overlay.id = 'pc2-login-overlay';
    overlay.className = 'pc2-overlay';
    overlay.style.zIndex = '9999';
    overlay.style.background = 'transparent';
    document.body.appendChild(overlay);

    const dialog = document.createElement('div');
    dialog.id = 'pc2-login-dialog';
    dialog.className = 'pc2-dialog';
    dialog.style.zIndex = '10000';
    dialog.style.left = ((window.innerWidth - 330) / 2) + 'px';
    dialog.style.top = ((window.innerHeight - 200) / 2) + 'px';

    const header = document.createElement('div');
    header.className = 'pc2-header';
    header.innerHTML = '<div class="pc2-header-title"><span>&#9749;</span> Authentication Required</div>';

    const body = document.createElement('div');
    body.className = 'pc2-body';
    body.innerHTML =
      '<div class="pc2-header-text"><div class="info-icon" style="background:#cc0000;color:white;border:none;">!</div>Not Logged In</div>' +
      '<div class="pc2-row" style="margin-top:20px; font-size:13px; text-align:center;">' +
      'You must login to Codeforces to use the PC^2 interface.' +
      '</div>';

    const footer = document.createElement('div');
    footer.className = 'pc2-footer';
    footer.style.justifyContent = 'center';
    footer.style.gap = '15px';

    const loginBtn = document.createElement('button');
    loginBtn.className = 'pc2-ok-btn';
    loginBtn.textContent = 'Go to Login';
    loginBtn.addEventListener('click', () => {
      window.open('/enter?back=' + encodeURIComponent(window.location.pathname), '_blank');
    });

    const checkBtn = document.createElement('button');
    checkBtn.className = 'pc2-ok-btn';
    checkBtn.textContent = 'I have logged in';
    checkBtn.style.background = '#2e7d32';
    checkBtn.style.borderColor = '#1b5e20';
    checkBtn.style.color = '#fff';
    checkBtn.addEventListener('click', () => {
      window.location.reload();
    });

    footer.appendChild(loginBtn);
    footer.appendChild(checkBtn);

    dialog.appendChild(header);
    dialog.appendChild(body);
    dialog.appendChild(footer);
    document.body.appendChild(dialog);
  }

  const _audioCache = {};

  function playSoundForEvent(eventKey) {
    if (document.documentElement.getAttribute('data-pc2-sounds-enabled') === 'false') {
      return;
    }
    
    try {
      const library = JSON.parse(
        document.documentElement.getAttribute('data-pc2-sound-library') || '[]'
      );
      const candidates = library.filter(s =>
        s.enabled !== false && s.url && Array.isArray(s.verdicts) && s.verdicts.includes(eventKey)
      );
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        let url = pick.url;
        if (url) {
          if (url.startsWith('chrome-extension://')) {
            const extUrl = document.documentElement.getAttribute('data-pc2-ext-url') || '';
            const urlPath = url.split('/').slice(3).join('/');
            url = extUrl + urlPath;
          } else if (!url.startsWith('http') && !url.startsWith('data:')) {
            const extUrl = document.documentElement.getAttribute('data-pc2-ext-url') || '';
            url = extUrl + url.replace(/^\/+/, '');
          }
        }
        
        if (!_audioCache[url]) {
          _audioCache[url] = new Audio(url);
        }
        
        const audio = _audioCache[url];
        if (audio.readyState > 0) {
          audio.currentTime = 0; // Reset to start to allow rapid triggering
        }
        audio.play().catch(e => console.log('Error playing sound:', e));
      }
    } catch (e) {}
  }

  let _turnstileLoadPromise = null;

  function loadTurnstileApi() {
    if (window.turnstile && typeof window.turnstile.render === 'function') {
      return Promise.resolve(window.turnstile);
    }
    if (_turnstileLoadPromise) return _turnstileLoadPromise;

    _turnstileLoadPromise = new Promise((resolve, reject) => {
      let settled = false;
      let pollTimer = null;
      const timeoutTimer = setTimeout(() => {
        if (settled) return;
        settled = true;
        clearInterval(pollTimer);
        _turnstileLoadPromise = null;
        reject(new Error('Cloudflare Turnstile timed out while loading.'));
      }, 12000);

      function finishIfReady() {
        if (settled) return true;
        if (window.turnstile && typeof window.turnstile.render === 'function') {
          settled = true;
          clearTimeout(timeoutTimer);
          clearInterval(pollTimer);
          resolve(window.turnstile);
          return true;
        }
        return false;
      }

      window.__pc2TurnstileOnLoad = () => {
        finishIfReady();
      };

      const existing = document.querySelector('script[src*="challenges.cloudflare.com/turnstile/"]');
      if (existing) {
        pollTimer = setInterval(finishIfReady, 50);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__pc2TurnstileOnLoad';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (!finishIfReady()) {
          pollTimer = setInterval(finishIfReady, 50);
        }
      };
      script.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutTimer);
        clearInterval(pollTimer);
        _turnstileLoadPromise = null;
        reject(new Error('Could not load Cloudflare Turnstile script.'));
      };
      document.head.appendChild(script);
    });

    return _turnstileLoadPromise;
  }

  function showCaptchaDialog({ problem, language, filename, sitekey, action, cData, verifyUrl }) {
    document.getElementById('pc2-captcha-overlay')?.remove();

    return new Promise((resolve, reject) => {
      let settled = false;
      let widgetId = null;
      let popupWin = null;
      let popupPoll = null;

      const overlay = document.createElement('div');
      overlay.id = 'pc2-captcha-overlay';
      overlay.className = 'pc2-captcha-overlay';

      const modal = document.createElement('div');
      modal.id = 'pc2-captcha-modal';
      modal.className = 'pc2-captcha-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');

      const header = document.createElement('div');
      header.className = 'pc2-captcha-header';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'pc2-captcha-title-wrap';

      const badge = document.createElement('div');
      badge.className = 'pc2-captcha-badge';
      badge.textContent = '🛡️';

      const titleBlock = document.createElement('div');
      titleBlock.style.minWidth = '0';

      const titleEl = document.createElement('div');
      titleEl.className = 'pc2-captcha-title';
      titleEl.textContent = 'Human Verification Required';

      const metaEl = document.createElement('div');
      metaEl.className = 'pc2-captcha-meta';
      metaEl.textContent = `Problem ${problem} · ${language}${filename ? ' · ' + filename : ''}`;

      titleBlock.appendChild(titleEl);
      titleBlock.appendChild(metaEl);
      titleWrap.appendChild(badge);
      titleWrap.appendChild(titleBlock);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'pc2-captcha-close';
      closeBtn.title = 'Cancel submission';
      closeBtn.textContent = '×';

      header.appendChild(titleWrap);
      header.appendChild(closeBtn);

      const body = document.createElement('div');
      body.className = 'pc2-captcha-body';

      const descEl = document.createElement('div');
      descEl.className = 'pc2-captcha-desc';
      descEl.textContent = 'Codeforces requires a Cloudflare security check before accepting your submission.';

      const statusEl = document.createElement('div');
      statusEl.className = 'pc2-captcha-status';
      const statusDot = document.createElement('span');
      statusDot.className = 'pc2-captcha-dot';
      const statusText = document.createElement('span');
      statusEl.appendChild(statusDot);
      statusEl.appendChild(statusText);

      function setStatus(text, tone) {
        statusEl.className = 'pc2-captcha-status' + (tone ? ' ' + tone : '');
        statusText.textContent = text;
      }

      const widgetWrap = document.createElement('div');
      widgetWrap.className = 'pc2-captcha-widget-wrap';
      widgetWrap.id = 'pc2-turnstile-container';

      const windowBox = document.createElement('div');
      windowBox.className = 'pc2-captcha-window-box';

      const windowHint = document.createElement('div');
      windowHint.className = 'pc2-captcha-desc';
      windowHint.textContent = 'Complete the Cloudflare check in the Codeforces popup window, and your solution will be submitted automatically.';

      const openWinBtn = document.createElement('button');
      openWinBtn.type = 'button';
      openWinBtn.className = 'pc2-captcha-btn pc2-captcha-btn-primary';
      openWinBtn.textContent = 'Open Cloudflare Verification';

      const retrySubmitBtn = document.createElement('button');
      retrySubmitBtn.type = 'button';
      retrySubmitBtn.className = 'pc2-captcha-btn pc2-captcha-btn-success';
      retrySubmitBtn.textContent = 'I Passed Verification — Submit Now';
      retrySubmitBtn.style.display = 'none';

      windowBox.appendChild(windowHint);
      windowBox.appendChild(openWinBtn);
      windowBox.appendChild(retrySubmitBtn);

      body.appendChild(descEl);
      body.appendChild(statusEl);
      body.appendChild(widgetWrap);
      body.appendChild(windowBox);

      const footer = document.createElement('div');
      footer.className = 'pc2-captcha-footer';

      const switchToWindowBtn = document.createElement('button');
      switchToWindowBtn.type = 'button';
      switchToWindowBtn.className = 'pc2-captcha-link';
      switchToWindowBtn.textContent = 'Verify in Codeforces window instead';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'pc2-captcha-btn pc2-captcha-btn-ghost';
      cancelBtn.textContent = 'Cancel';

      footer.appendChild(switchToWindowBtn);
      footer.appendChild(cancelBtn);

      modal.appendChild(header);
      modal.appendChild(body);
      modal.appendChild(footer);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);

      function cleanup() {
        document.removeEventListener('keydown', onKeyDown);
        clearInterval(popupPoll);
        popupPoll = null;
        if (widgetId !== null && window.turnstile && typeof window.turnstile.remove === 'function') {
          try { window.turnstile.remove(widgetId); } catch (_) { }
          widgetId = null;
        }
        if (popupWin && !popupWin.closed) {
          try { popupWin.close(); } catch (_) { }
        }
        overlay.remove();
      }

      function settleResolve(result) {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      }

      function settleCancel() {
        if (settled) return;
        settled = true;
        cleanup();
        const err = new Error('Submission verification cancelled.');
        err.cancelled = true;
        reject(err);
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          settleCancel();
        }
      }
      document.addEventListener('keydown', onKeyDown);
      closeBtn.addEventListener('click', settleCancel);
      cancelBtn.addEventListener('click', settleCancel);

      function inspectPopupState() {
        if (!popupWin) return;
        if (popupWin.closed) {
          clearInterval(popupPoll);
          popupPoll = null;
          setStatus('Verification window closed — click below to retry submission.', 'warn');
          return;
        }

        try {
          const pDoc = popupWin.document;
          if (!pDoc || pDoc.readyState !== 'complete') return;

          const title = pDoc.title || '';
          const hasChallenge = !!(
            pDoc.querySelector('#challenge-form, .cf-browser-verification') ||
            /Just a moment/i.test(title)
          );
          if (hasChallenge) return;

          const tokenInput = pDoc.querySelector('input[name="turnstileToken"], input[name="cf-turnstile-response"]');
          const widgetInPopup = pDoc.querySelector(
            '.cf-turnstile, [data-sitekey], script[src*="challenges.cloudflare.com/turnstile"], iframe[src*="challenges.cloudflare.com"]'
          );
          const freshCsrf = (
            pDoc.querySelector('meta[name="X-Csrf-Token"]')?.content ||
            pDoc.querySelector('input[name="csrf_token"]')?.value ||
            ''
          );

          if (tokenInput && tokenInput.value) {
            setStatus('Verification passed! Submitting your solution...', 'ok');
            settleResolve({ type: 'verified', token: tokenInput.value, csrfToken: freshCsrf });
            return;
          }

          // If the popup page itself has an unsolved Turnstile widget, wait for the user to solve it
          if (widgetInPopup) {
            setStatus('Complete the verification box in the popup window...', '');
            return;
          }

          // Full-page Cloudflare WAF challenge cleared and returned to Codeforces
          if (pDoc.body && pDoc.body.children.length > 0) {
            setStatus('Verification passed! Submitting your solution...', 'ok');
            settleResolve({ type: 'verified', csrfToken: freshCsrf });
          }
        } catch (_) {
          // Cross-origin transition while Cloudflare redirects; wait for next tick
        }
      }

      function openVerificationWindow() {
        const w = 540;
        const h = 660;
        const left = Math.max(0, Math.round((window.screenX || 0) + (window.outerWidth - w) / 2));
        const top = Math.max(0, Math.round((window.screenY || 0) + (window.outerHeight - h) / 2));
        const target = verifyUrl || window.location.href;

        popupWin = window.open(
          target,
          'pc2_cf_verify',
          `width=${w},height=${h},left=${left},top=${top},resizable=yes,scrollbars=yes`
        );

        if (!popupWin) {
          setStatus('Popup was blocked — allow popups for Codeforces and click again.', 'error');
          return;
        }

        retrySubmitBtn.style.display = 'inline-flex';
        setStatus('Waiting for Cloudflare verification in the popup window...', '');
        clearInterval(popupPoll);
        popupPoll = setInterval(inspectPopupState, 500);
      }

      openWinBtn.addEventListener('click', openVerificationWindow);
      retrySubmitBtn.addEventListener('click', () => {
        let token = '';
        let freshCsrf = '';
        try {
          if (popupWin && !popupWin.closed && popupWin.document) {
            token = popupWin.document.querySelector('input[name="turnstileToken"], input[name="cf-turnstile-response"]')?.value || '';
            freshCsrf = (
              popupWin.document.querySelector('meta[name="X-Csrf-Token"]')?.content ||
              popupWin.document.querySelector('input[name="csrf_token"]')?.value ||
              ''
            );
          }
        } catch (_) { }
        settleResolve({ type: 'verified', token, csrfToken: freshCsrf });
      });

      function activateWindowMode(message, tone) {
        widgetWrap.style.display = 'none';
        windowBox.style.display = 'flex';
        switchToWindowBtn.style.visibility = 'hidden';
        if (widgetId !== null && window.turnstile && typeof window.turnstile.remove === 'function') {
          try { window.turnstile.remove(widgetId); } catch (_) { }
          widgetId = null;
        }
        setStatus(message, tone || '');
      }

      switchToWindowBtn.addEventListener('click', () => {
        activateWindowMode('Open the Codeforces window below to complete verification.', '');
        openVerificationWindow();
      });

      if (!sitekey) {
        activateWindowMode('Click below to complete Cloudflare browser verification.', '');
        return;
      }

      windowBox.style.display = 'none';
      setStatus('Loading Cloudflare verification widget...', '');

      loadTurnstileApi()
        .then((turnstile) => {
          if (settled || widgetWrap.style.display === 'none') return;

          const renderOpts = {
            sitekey,
            theme: 'dark',
            callback: (token) => {
              setStatus('Verification passed! Submitting your solution...', 'ok');
              setTimeout(() => {
                settleResolve({ type: 'token', token });
              }, 350);
            },
            'error-callback': (code) => {
              activateWindowMode(
                `Inline widget failed (${code || 'error'}). Verify in the Codeforces window instead.`,
                'error'
              );
              return true;
            },
            'expired-callback': () => {
              setStatus('Verification expired — please verify again.', 'warn');
              if (widgetId !== null && typeof turnstile.reset === 'function') {
                try { turnstile.reset(widgetId); } catch (_) { }
              }
            }
          };

          if (action) renderOpts.action = action;
          if (cData) renderOpts.cData = cData;

          setStatus('Complete the check below — your solution will submit automatically.', '');
          widgetId = turnstile.render(widgetWrap, renderOpts);
        })
        .catch((err) => {
          if (settled) return;
          activateWindowMode(
            (err && err.message ? err.message + ' ' : '') + 'Verify in the Codeforces window instead.',
            'error'
          );
        });
    });
  }

  return {
    injectStyles,
    buildBody,
    showToast,
    showDialog,
    showVerdictDialog,
    playSoundForEvent,
    showConfirmDialog,
    showLoginOverlay,
    showCaptchaDialog
  };
})();
