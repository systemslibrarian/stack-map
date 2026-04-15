import type { ComparisonResult } from '../data/types';
import { COMPARISONS, POPULAR_PAIRS, COMPARABLE_STACKS } from '../data/comparisons';

export function mountComparison(el: HTMLElement): void {
  let leftPick = '';
  let rightPick = '';
  let result: ComparisonResult | null = null;

  function findComparison(l: string, r: string): ComparisonResult | null {
    return COMPARISONS.find(c =>
      (c.left === l && c.right === r) || (c.left === r && c.right === l)
    ) || null;
  }

  function render(): void {
    el.innerHTML = '';

    // Header
    const heading = document.createElement('h2');
    heading.className = 'wizard-heading';
    heading.textContent = 'Compare stacks';
    el.appendChild(heading);

    const subtitle = document.createElement('p');
    subtitle.className = 'guide-subtitle';
    subtitle.textContent = 'Side-by-side comparison of popular developer tools. Select two or pick a popular pair below.';
    el.appendChild(subtitle);

    // Popular pairs
    const pairsGrid = document.createElement('div');
    pairsGrid.className = 'pairs-grid';
    POPULAR_PAIRS.forEach(pair => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pair-chip';
      if (leftPick === pair.left && rightPick === pair.right) btn.classList.add('active');
      btn.textContent = pair.label;
      btn.addEventListener('click', () => {
        leftPick = pair.left;
        rightPick = pair.right;
        result = findComparison(leftPick, rightPick);
        render();
      });
      pairsGrid.appendChild(btn);
    });
    el.appendChild(pairsGrid);

    // Custom selectors
    const selectors = document.createElement('div');
    selectors.className = 'compare-selectors';
    selectors.innerHTML = `<span class="compare-or">or pick manually:</span>`;

    const leftSelect = document.createElement('select');
    leftSelect.className = 'compare-select';
    leftSelect.innerHTML = `<option value="">Select left…</option>` +
      COMPARABLE_STACKS.map(s => `<option value="${s}"${s === leftPick ? ' selected' : ''}>${s}</option>`).join('');
    leftSelect.addEventListener('change', () => {
      leftPick = leftSelect.value;
      if (leftPick && rightPick) {
        result = findComparison(leftPick, rightPick);
        render();
      }
    });

    const vs = document.createElement('span');
    vs.className = 'compare-vs';
    vs.textContent = 'vs';

    const rightSelect = document.createElement('select');
    rightSelect.className = 'compare-select';
    rightSelect.innerHTML = `<option value="">Select right…</option>` +
      COMPARABLE_STACKS.map(s => `<option value="${s}"${s === rightPick ? ' selected' : ''}>${s}</option>`).join('');
    rightSelect.addEventListener('change', () => {
      rightPick = rightSelect.value;
      if (leftPick && rightPick) {
        result = findComparison(leftPick, rightPick);
        render();
      }
    });

    selectors.appendChild(leftSelect);
    selectors.appendChild(vs);
    selectors.appendChild(rightSelect);
    el.appendChild(selectors);

    // Result
    if (leftPick && rightPick && !result) {
      const noData = document.createElement('div');
      noData.className = 'compare-empty';
      noData.innerHTML = `<p>No comparison data available for <strong>${leftPick}</strong> vs <strong>${rightPick}</strong> yet.</p><p class="text-muted">Try one of the popular pairs above.</p>`;
      el.appendChild(noData);
      return;
    }

    if (!result) return;

    // Flip if the comparison was stored in reverse order
    const flipped = result.left !== leftPick;
    const lName = flipped ? result.right : result.left;
    const rName = flipped ? result.left : result.right;

    // Comparison table
    const tableWrap = document.createElement('div');
    tableWrap.className = 'compare-table-wrap';

    let tableHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th class="compare-cat-col">Category</th>
            <th class="compare-side-col">${lName}</th>
            <th class="compare-side-col">${rName}</th>
            <th class="compare-winner-col">Winner</th>
          </tr>
        </thead>
        <tbody>`;

    let leftWins = 0;
    let rightWins = 0;

    result.categories.forEach(cat => {
      const lScore = flipped ? cat.rightScore : cat.leftScore;
      const rScore = flipped ? cat.leftScore : cat.rightScore;
      let winner = cat.winner;
      if (flipped && winner !== 'tie') winner = winner === 'left' ? 'right' : 'left';

      if (winner === 'left') leftWins++;
      else if (winner === 'right') rightWins++;

      const winnerLabel = winner === 'left' ? lName : winner === 'right' ? rName : 'Tie';
      const winnerClass = winner === 'tie' ? 'winner-tie' : winner === 'left' ? 'winner-left' : 'winner-right';

      tableHTML += `
          <tr>
            <td class="compare-cat-cell">
              <strong>${cat.name}</strong>
              <span class="compare-notes">${cat.notes}</span>
            </td>
            <td class="compare-score-cell">
              <div class="score-bar"><div class="score-fill score-blue" style="width:${lScore * 20}%"></div></div>
              <span class="score-num">${lScore}/5</span>
            </td>
            <td class="compare-score-cell">
              <div class="score-bar"><div class="score-fill score-purple" style="width:${rScore * 20}%"></div></div>
              <span class="score-num">${rScore}/5</span>
            </td>
            <td class="compare-winner-cell ${winnerClass}">${winnerLabel}</td>
          </tr>`;
    });

    tableHTML += `</tbody></table>`;
    tableWrap.innerHTML = tableHTML;
    el.appendChild(tableWrap);

    // Overall winner
    const overallWinner = leftWins > rightWins ? lName : rightWins > leftWins ? rName : 'Tie';
    const summary = document.createElement('div');
    summary.className = 'compare-summary';
    summary.innerHTML = `
      <div class="compare-score-summary">
        <div class="score-side ${leftWins >= rightWins ? 'score-winner' : ''}">
          <span class="score-name">${lName}</span>
          <span class="score-count">${leftWins} wins</span>
        </div>
        <div class="score-divider">vs</div>
        <div class="score-side ${rightWins >= leftWins ? 'score-winner' : ''}">
          <span class="score-name">${rName}</span>
          <span class="score-count">${rightWins} wins</span>
        </div>
      </div>
      <div class="compare-verdict">
        <h3>Recommendation</h3>
        <p>${result.recommendation}</p>
      </div>
      <div class="compare-when">
        <div class="when-col">
          <h4>Choose ${lName} when</h4>
          <p>${flipped ? result.whenRight : result.whenLeft}</p>
        </div>
        <div class="when-col">
          <h4>Choose ${rName} when</h4>
          <p>${flipped ? result.whenLeft : result.whenRight}</p>
        </div>
      </div>
    `;
    el.appendChild(summary);

    // Share / copy
    const actions = document.createElement('div');
    actions.className = 'wizard-actions';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn-ghost';
    copyBtn.textContent = 'Copy as Markdown';
    copyBtn.addEventListener('click', async () => {
      const md = generateComparisonMarkdown(result!, lName, rName);
      await copyToClipboard(md, copyBtn);
    });
    actions.appendChild(copyBtn);
    el.appendChild(actions);
  }

  render();
}

function generateComparisonMarkdown(r: ComparisonResult, left: string, right: string): string {
  let md = `# ${left} vs ${right}\n\n`;
  md += `| Category | ${left} | ${right} | Winner |\n`;
  md += `|----------|---------|---------|--------|\n`;
  r.categories.forEach(cat => {
    const flipped = r.left !== left;
    const lScore = flipped ? cat.rightScore : cat.leftScore;
    const rScore = flipped ? cat.leftScore : cat.rightScore;
    let winner = cat.winner;
    if (flipped && winner !== 'tie') winner = winner === 'left' ? 'right' : 'left';
    const winnerName = winner === 'left' ? left : winner === 'right' ? right : 'Tie';
    md += `| ${cat.name} | ${lScore}/5 | ${rScore}/5 | ${winnerName} |\n`;
  });
  md += `\n## Recommendation\n\n${r.recommendation}\n`;
  return md;
}

async function copyToClipboard(text: string, btn: HTMLButtonElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    const orig = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = orig; }, 2000);
  } catch {
    window.prompt('Copy this:', text);
  }
}
