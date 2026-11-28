window.PC2 = window.PC2 || {};

window.PC2.Scoreboard = (function () {
    const State = window.PC2.State;
    const UI = window.PC2.UI;

    if (!State.isStandingsPage) return {};

    function parseScoreboard() {
        const table = document.querySelector('table.standings');
        const contestNameEl = document.querySelector('.contest-name a');
        const pageTitle = contestNameEl ? contestNameEl.textContent.trim() : document.title;
        let parsedScoreboard = { headers: [], rows: [], title: pageTitle };
        
        if (table) {
            table.querySelectorAll('tr:first-child th').forEach(th => {
                let text = th.textContent.trim();
                const link = th.querySelector('a');
                if (link) {
                    const match = link.href.match(/\/problem\/([A-Z0-9]+)/i);
                    text = match ? match[1] : link.textContent.trim();
                }
                parsedScoreboard.headers.push(text);
            });

            table.querySelectorAll('tr[participantId]').forEach(tr => {
                const row = [];
                tr.querySelectorAll('td').forEach((td, idx) => {
                    if (idx < 4) {
                        if (idx === 1) {
                            const a = td.querySelector('a:not(.badge)');
                            row.push(a ? a.textContent.trim() : td.textContent.trim());
                        } else {
                            row.push(td.textContent.trim());
                        }
                    } else {
                        const cell = { status: '', text: td.textContent.trim(), time: '' };
                        const timeSpan = td.querySelector('.cell-time');
                        if (timeSpan) {
                            cell.time = timeSpan.textContent.trim();
                            cell.text = cell.text.replace(cell.time, '').trim();
                        }
                        if (td.querySelector('.cell-passed-system-test, .cell-accepted, .cell-accepted-locked')) cell.status = 'Yes';
                        else if (td.querySelector('.cell-rejected, .cell-failed-system-test, .cell-challenged, .cell-challenged-locked')) cell.status = 'No';
                        else if (td.querySelector('.cell-judging')) cell.status = 'Pending';
                        row.push(cell);
                    }
                });
                parsedScoreboard.rows.push(row);
            });
        }
        return parsedScoreboard;
    }

    function buildScoreboardUI(data) {
        document.body.className = 'scoreboard-page';

        let firstSolves = {}; // colIdx -> [rowIdx, time_in_mins]
        
        data.rows.forEach((row, rowIdx) => {
            row.forEach((cell, colIdx) => {
                if (colIdx >= 4 && cell.status === 'Yes') {
                    let t = cell.time;
                    let mins = 999999;
                    if (t && t.includes(':')) {
                        let parts = t.split(':');
                        mins = parseInt(parts[0]) * 60 + parseInt(parts[1]);
                    } else if (t) {
                        mins = parseInt(t);
                    }
                    if (!firstSolves[colIdx] || mins < firstSolves[colIdx][1]) {
                        firstSolves[colIdx] = [rowIdx, mins];
                    }
                }
            });
        });

        let html = `
        <table class="scoreboard-title-table">
            <tbody><tr>
                <td>
                    <center>Summary - ${data.title || 'Scoreboard'}</center>
                </td>
            </tr>
        </tbody></table>
        <table class="scoreboard-legend-table">
            <tbody><tr>
                <td class="FirstYes Yes">
                    <center>First to solve problem</center>
                </td><td class="Yes">
                    <center>Solved problem</center>
                </td><td class="No">
                    <center>Attempted problem</center>
                </td><td class="Pending No">
                    <center>Pending judgement</center>
                </td>
            </tr>
        </tbody></table>
        
        <table class="scoreboard-main-table">
            <thead><tr>
        `;

        data.headers.forEach((h, i) => {
            if (i < 4) {
               const map = ["Rank", "Name", "Solved", "Time"];
               html += `<th><strong><u>${map[i] || h}</u></strong></th>`;
            } else {
               html += `<th>&nbsp;&nbsp;&nbsp;&nbsp;<strong><u>${h}</u></strong>&nbsp;&nbsp;&nbsp;&nbsp;</th>`;
            }
        });
        html += `</tr></thead><tbody>`;

        data.rows.forEach((row, rowIdx) => {
          html += `<tr>`;
          row.forEach((cell, colIdx) => {
            if (typeof cell === 'string') {
               html += `<td>${cell}</td>`;
            } else {
               let tries = 0;
               if (cell.text === '+') tries = 1;
               else if (cell.text.startsWith('+')) tries = parseInt(cell.text.substring(1)) + 1;
               else if (cell.text.startsWith('-')) tries = parseInt(cell.text.substring(1));
               
               let displayStr = '0/--';
               let classes = cell.status;
               
               if (cell.status === 'Yes') {
                   let t = cell.time || '--';
                   let mins = 0;
                   if (t.includes(':')) {
                       let parts = t.split(':');
                       mins = parseInt(parts[0]) * 60 + parseInt(parts[1]);
                       t = String(mins);
                   }
                   displayStr = `${tries}/${t}`;
                   if (firstSolves[colIdx] && firstSolves[colIdx][0] === rowIdx) {
                       classes = 'FirstYes Yes';
                   }
               } else if (cell.status === 'No' || cell.status === 'Pending') {
                   displayStr = `${tries}/--`;
                   if (cell.status === 'Pending') classes = 'Pending No';
               } else {
                   displayStr = '0/--';
                   classes = ''; // empty class for unattempted
               }

               html += `<td><center class="${classes}">${displayStr}</center></td>`;
            }
          });
          html += `</tr>`;
        });
    
        html += `</tbody></table>`;
        document.body.innerHTML = html;
    }

    function run() {
        if (document.documentElement?.getAttribute('data-pc2-enabled') !== 'true') {
            return;
        }

        const data = parseScoreboard();

        window.addEventListener('beforeunload', e => { e.stopImmediatePropagation(); }, true);
        window.addEventListener('unload', e => { e.stopImmediatePropagation(); }, true);
        
        document.title = 'Scoreboard - PC^2';
        while (document.head.firstChild) document.head.removeChild(document.head.firstChild);
        const mc = document.createElement('meta'); mc.setAttribute('charset', 'UTF-8');
        document.head.appendChild(mc);

        UI.injectStyles();
        buildScoreboardUI(data);
    }

    window.PC2.runWhenEnabled(run);

    return { run };
})();
