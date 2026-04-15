import type { Question, StackRec, Mode } from '../data/types';
import { SCENARIOS, COMMON_QUESTIONS } from '../data/questions';

interface WizardDeps {
  QUESTIONS: Record<string, Question[]>;
  decide: (scenarioId: string, answers: Record<string, string>) => StackRec;
}

export function mountWizard(el: HTMLElement, deps: WizardDeps): void {
  let step = 1;
  let selectedScenario: string | null = null;
  let answers: Record<string, string> = {};
  let result: StackRec | null = null;
  let mode: Mode = (localStorage.getItem('sm-mode') as Mode) || 'beginner';
  let resultTab: 'recommendation' | 'tradeoffs' | 'build' = 'recommendation';

  function setMode(m: Mode): void {
    mode = m;
    localStorage.setItem('sm-mode', m);
    render();
  }

  function selectScenario(scenarioId: string): void {
    selectedScenario = scenarioId;
    answers = {};
    result = null;
    step = 2;
    render();
  }

  function pushState(): void {
    if (result && selectedScenario) {
      const params = new URLSearchParams({ s: selectedScenario, ...answers });
      const url = `${location.pathname}?${params.toString()}`;
      history.replaceState(null, '', url);
    }
  }

  // Restore from URL on init
  (function restoreFromURL() {
    const params = new URLSearchParams(location.search);
    const s = params.get('s');
    if (s && deps.QUESTIONS[s]) {
      selectedScenario = s;
      const scenarioQuestions = deps.QUESTIONS[s] || [];
      const validQuestions = [...scenarioQuestions, ...COMMON_QUESTIONS];
      params.forEach((v, k) => {
        if (k !== 's') {
          const q = validQuestions.find(qq => qq.id === k);
          if (q && q.opts.some(opt => opt.v === v)) {
            answers[k] = v;
          }
        }
      });
      const requiredQuestions = mode === 'advanced' ? validQuestions : scenarioQuestions;
      const allAnswered = requiredQuestions.every(q => answers[q.id] !== undefined);
      if (allAnswered) {
        result = deps.decide(selectedScenario!, answers);
        step = 3;
      } else {
        step = 2;
      }
    }
  })();

  function moveScenarioFocus(currentIndex: number, direction: number): void {
    const scenarioButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('.scenario-card'));
    const nextIndex = (currentIndex + direction + scenarioButtons.length) % scenarioButtons.length;
    scenarioButtons[nextIndex]?.focus();
  }

  function render(): void {
    el.innerHTML = '';

    // Mode toggle (always visible)
    const modeBar = document.createElement('div');
    modeBar.className = 'mode-bar';
    modeBar.innerHTML = `
      <button type="button" class="mode-btn ${mode === 'beginner' ? 'active' : ''}" data-mode="beginner">
        <span class="mode-icon">🟢</span> Beginner
      </button>
      <button type="button" class="mode-btn ${mode === 'advanced' ? 'active' : ''}" data-mode="advanced">
        <span class="mode-icon">🔵</span> Advanced
      </button>
    `;
    modeBar.querySelectorAll<HTMLButtonElement>('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode as Mode));
    });
    el.appendChild(modeBar);

    // Step indicator
    const indicator = document.createElement('div');
    indicator.className = 'step-indicator';
    indicator.setAttribute('aria-label', `Step ${step} of 3`);
    indicator.setAttribute('role', 'status');
    indicator.innerHTML = [1, 2, 3].map(s =>
      `<span class="step-dot${s === step ? ' active' : ''}${s < step ? ' done' : ''}">${s}</span>`
    ).join('<span class="step-line"></span>');
    el.appendChild(indicator);

    if (step === 1) renderScenarios();
    else if (step === 2) renderQuestions();
    else if (step === 3) renderResult();
  }

  function renderScenarios(): void {
    const heading = document.createElement('h2');
    heading.className = 'wizard-heading';
    heading.textContent = 'What are you building?';
    el.appendChild(heading);

    const sub = document.createElement('p');
    sub.className = 'wizard-sub';
    sub.textContent = 'Choose a scenario and we\'ll recommend the optimal stack with tradeoffs, costs, and next steps.';
    el.appendChild(sub);

    const grid = document.createElement('div');
    grid.className = 'scenario-grid';
    grid.setAttribute('role', 'radiogroup');
    grid.setAttribute('aria-label', 'Select a project scenario');

    SCENARIOS.forEach(s => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'scenario-card' + (selectedScenario === s.id ? ' selected' : '');
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', String(selectedScenario === s.id));
      card.tabIndex = selectedScenario === null ? 0 : selectedScenario === s.id ? 0 : -1;
      card.innerHTML = `
        <span class="scenario-icon">${s.icon}</span>
        <span class="scenario-name">${s.name}</span>
        <span class="scenario-desc">${s.desc}</span>
      `;
      card.addEventListener('click', () => selectScenario(s.id));
      card.addEventListener('keydown', event => {
        const currentIndex = SCENARIOS.findIndex(candidate => candidate.id === s.id);
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          moveScenarioFocus(currentIndex, 1);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          moveScenarioFocus(currentIndex, -1);
        } else if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          selectScenario(s.id);
        }
      });
      grid.appendChild(card);
    });

    el.appendChild(grid);
  }

  function renderQuestions(): void {
    const scenario = SCENARIOS.find(s => s.id === selectedScenario)!;
    const scenarioQuestions = deps.QUESTIONS[selectedScenario!] || [];
    const questions = mode === 'advanced'
      ? [...scenarioQuestions, ...COMMON_QUESTIONS]
      : scenarioQuestions;

    const heading = document.createElement('h2');
    heading.className = 'wizard-heading';
    heading.innerHTML = `<span class="scenario-icon-sm">${scenario.icon}</span> ${scenario.name}`;
    el.appendChild(heading);

    if (mode === 'advanced') {
      const advNote = document.createElement('p');
      advNote.className = 'wizard-sub';
      advNote.textContent = 'Advanced mode: additional filters for team size, budget, experience, and lock-in tolerance.';
      el.appendChild(advNote);
    }

    const form = document.createElement('div');
    form.className = 'questions-form';

    questions.forEach(q => {
      const group = document.createElement('div');
      group.className = 'question-group';
      group.setAttribute('role', 'radiogroup');

      const label = document.createElement('div');
      label.className = 'question-label';
      label.id = `question-${q.id}`;
      label.textContent = q.label;
      group.appendChild(label);
      group.setAttribute('aria-labelledby', label.id);

      if (q.hint && mode === 'advanced') {
        const hint = document.createElement('p');
        hint.className = 'question-hint';
        hint.id = `question-hint-${q.id}`;
        hint.textContent = q.hint;
        group.appendChild(hint);
        group.setAttribute('aria-describedby', hint.id);
      }

      const pills = document.createElement('div');
      pills.className = 'option-pills';

      q.opts.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-pill' + (answers[q.id] === opt.v ? ' selected' : '');
        btn.textContent = opt.l;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(answers[q.id] === opt.v));
        btn.tabIndex = answers[q.id] === opt.v || answers[q.id] === undefined && q.opts[0] === opt ? 0 : -1;
        btn.addEventListener('click', () => {
          answers[q.id] = opt.v;
          render();
        });
        btn.addEventListener('keydown', event => {
          const currentIndex = q.opts.findIndex(candidate => candidate.v === opt.v);
          if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            event.preventDefault();
            const next = pills.querySelectorAll<HTMLButtonElement>('.option-pill')[(currentIndex + 1) % q.opts.length];
            next?.focus();
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            event.preventDefault();
            const next = pills.querySelectorAll<HTMLButtonElement>('.option-pill')[(currentIndex - 1 + q.opts.length) % q.opts.length];
            next?.focus();
          } else if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            answers[q.id] = opt.v;
            render();
          }
        });
        pills.appendChild(btn);
      });

      group.appendChild(pills);
      form.appendChild(group);
    });

    el.appendChild(form);

    // Buttons
    const actions = document.createElement('div');
    actions.className = 'wizard-actions';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'btn-ghost';
    backBtn.textContent = 'Back';
    backBtn.addEventListener('click', () => {
      step = 1;
      render();
    });
    actions.appendChild(backBtn);

    const allAnswered = questions.every(q => answers[q.id] !== undefined);

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'btn-primary';
    submitBtn.textContent = 'Get my stack recommendation';
    submitBtn.disabled = !allAnswered;
    if (!allAnswered) {
      submitBtn.style.cursor = 'not-allowed';
      submitBtn.style.opacity = '0.5';
    }
    submitBtn.addEventListener('click', () => {
      if (!allAnswered) return;
      result = deps.decide(selectedScenario!, answers);
      step = 3;
      pushState();
      render();
    });
    actions.appendChild(submitBtn);

    el.appendChild(actions);
  }

  function renderResult(): void {
    if (!result) return;

    // Result tab navigation
    const tabBar = document.createElement('div');
    tabBar.className = 'result-tabs';
    const tabs: { id: typeof resultTab; label: string }[] = [
      { id: 'recommendation', label: 'Recommendation' },
      { id: 'tradeoffs', label: 'Tradeoffs & Analysis' },
      { id: 'build', label: 'Build Guide' },
    ];
    tabs.forEach(t => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `result-tab ${resultTab === t.id ? 'active' : ''}`;
      btn.textContent = t.label;
      btn.addEventListener('click', () => { resultTab = t.id; render(); });
      tabBar.appendChild(btn);
    });
    el.appendChild(tabBar);

    if (resultTab === 'recommendation') renderRecommendation();
    else if (resultTab === 'tradeoffs') renderTradeoffs();
    else if (resultTab === 'build') renderBuildGuide();

    // Action buttons
    renderActions();
  }

  function renderRecommendation(): void {
    if (!result) return;

    const card = document.createElement('div');
    card.className = 'result-card';

    // Headline + badges
    const headline = document.createElement('h2');
    headline.className = 'result-headline';
    headline.textContent = result.headline;
    card.appendChild(headline);

    const badges = document.createElement('div');
    badges.className = 'result-badges';
    badges.innerHTML = `
      <span class="complexity-badge complexity-${result.complexity}">${result.complexity} complexity</span>
      <span class="confidence-badge confidence-${result.confidence.level}">${result.confidence.level} confidence</span>
      <span class="lockin-badge lockin-${result.tradeoffs.lockInRisk}">${result.tradeoffs.lockInRisk} lock-in</span>
    `;
    card.appendChild(badges);

    // Why this won
    const whySection = document.createElement('div');
    whySection.className = 'why-section';
    whySection.innerHTML = `
      <h3 class="section-title">🧠 Why this stack won</h3>
      <p class="why-text">${escapeHtml(result.whyWon)}</p>
    `;
    card.appendChild(whySection);

    // Stack rows
    const rows: [string, string, string, string][] = [
      ['🗄️', 'database', result.database, result.databaseWhy],
      ['⚙️', 'backend', result.backend, result.backendWhy],
      ['🖥️', 'frontend', result.frontend, result.frontendWhy],
    ];

    if (result.searchLayer) {
      rows.push(['🔍', 'search', result.searchLayer, result.searchLayerWhy!]);
    }
    if (result.auth) {
      rows.push(['🔐', 'auth', result.auth, '']);
    }

    const stackRows = document.createElement('div');
    stackRows.className = 'stack-rows';

    rows.forEach(([icon, role, value, why]) => {
      const row = document.createElement('div');
      row.className = 'stack-row';
      row.innerHTML = `
        <span class="stack-role"><span class="stack-icon">${icon}</span>${role}</span>
        <div class="stack-value">
          <strong>${value}</strong>
          ${why ? `<span class="stack-why">${why}</span>` : ''}
        </div>
      `;
      stackRows.appendChild(row);
    });

    card.appendChild(stackRows);

    // Cost estimate
    const costRow = document.createElement('div');
    costRow.className = 'stack-row cost-row';
    costRow.innerHTML = `
      <span class="stack-role"><span class="stack-icon">💰</span>est. cost</span>
      <div class="stack-value">
        <strong class="cost-value">${result.costEstimate}</strong>
        ${result.costTier.freeTierViable ? '<span class="free-badge">Free tier viable</span>' : ''}
      </div>
    `;
    card.appendChild(costRow);

    // Confidence
    const confRow = document.createElement('div');
    confRow.className = 'confidence-row';
    confRow.innerHTML = `<span class="conf-text">${escapeHtml(result.confidence.context)}</span>`;
    card.appendChild(confRow);

    // Caveat
    if (result.caveat) {
      const caveat = document.createElement('div');
      caveat.className = 'caveat-box';
      caveat.innerHTML = `<strong>⚠️ Caveat:</strong> ${escapeHtml(result.caveat!)}`;
      card.appendChild(caveat);
    }

    // Alternatives
    if (result.alternatives.length) {
      const alts = document.createElement('div');
      alts.className = 'alternatives';
      alts.innerHTML = `<span class="alt-label">Alternatives:</span> ${result.alternatives.join(' · ')}`;
      card.appendChild(alts);
    }

    el.appendChild(card);
  }

  function renderTradeoffs(): void {
    if (!result) return;

    const card = document.createElement('div');
    card.className = 'result-card tradeoffs-card';

    // Pros & Cons
    card.innerHTML = `
      <div class="tradeoff-grid">
        <div class="tradeoff-col">
          <h3 class="section-title pros-title">✅ Pros</h3>
          <ul class="tradeoff-list pros-list">
            ${result.tradeoffs.pros.map(p => `<li>${p}</li>`).join('')}
          </ul>
        </div>
        <div class="tradeoff-col">
          <h3 class="section-title cons-title">⚠️ Cons</h3>
          <ul class="tradeoff-list cons-list">
            ${result.tradeoffs.cons.map(c => `<li>${c}</li>`).join('')}
          </ul>
        </div>
      </div>

      <div class="tradeoff-details">
        <div class="detail-row">
          <span class="detail-label">Complexity</span>
          <span class="detail-value">${result.tradeoffs.complexityText}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Cost expectation</span>
          <span class="detail-value">${result.tradeoffs.costExpectation}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Vendor lock-in risk</span>
          <span class="detail-value"><span class="lockin-badge lockin-${result.tradeoffs.lockInRisk}">${result.tradeoffs.lockInRisk}</span></span>
        </div>
      </div>

      <div class="switch-section">
        <h3 class="section-title">🔄 When to switch</h3>
        <p><strong>Condition:</strong> ${result.whenToSwitch.condition}</p>
        <p><strong>Next stack:</strong> ${result.whenToSwitch.nextStack}</p>
      </div>

      <div class="cost-tier-section">
        <h3 class="section-title">💰 Cost breakdown</h3>
        <div class="detail-row">
          <span class="detail-label">Free tier viable?</span>
          <span class="detail-value">${result.costTier.freeTierViable ? '✅ Yes' : '❌ No'}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Hobby / dev</span>
          <span class="detail-value">${result.costTier.hobby}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Production</span>
          <span class="detail-value">${result.costTier.production}</span>
        </div>
      </div>

      <div class="alt-options-section">
        <h3 class="section-title">🔁 Alternative options</h3>
        <div class="detail-row">
          <span class="detail-label">💵 Cheaper</span>
          <span class="detail-value">${result.altOptions.cheaper}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">📈 More scalable</span>
          <span class="detail-value">${result.altOptions.moreScalable}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">🎯 Simpler</span>
          <span class="detail-value">${result.altOptions.simpler}</span>
        </div>
      </div>
    `;

    el.appendChild(card);
  }

  function renderBuildGuide(): void {
    if (!result) return;

    const card = document.createElement('div');
    card.className = 'result-card build-card';

    // Next steps
    let html = `<h3 class="section-title">📋 Next steps to build</h3><ol class="build-steps">`;
    result.nextSteps.forEach(step => {
      html += `<li>${step}</li>`;
    });
    html += `</ol>`;

    // Starter prompt
    html += `
      <div class="prompt-section">
        <h3 class="section-title">🧱 Starter prompt</h3>
        <p class="prompt-hint">Copy this prompt into an AI assistant to scaffold your project:</p>
        <pre class="prompt-block"><code>${escapeHtml(result.starterPrompt)}</code></pre>
        <button type="button" class="btn-ghost copy-prompt-btn">Copy prompt</button>
      </div>
    `;

    // Schema
    if (result.suggestedSchema) {
      html += `
        <div class="schema-section">
          <h3 class="section-title">🗄️ Suggested schema</h3>
          <pre class="schema-block"><code>${escapeHtml(result.suggestedSchema)}</code></pre>
        </div>
      `;
    }

    card.innerHTML = html;

    // Wire up copy
    card.querySelector('.copy-prompt-btn')?.addEventListener('click', async (e) => {
      const btn = e.target as HTMLButtonElement;
      try {
        await navigator.clipboard.writeText(result!.starterPrompt);
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = 'Copy prompt'; }, 2000);
      } catch {
        window.prompt('Copy this prompt:', result!.starterPrompt);
      }
    });

    el.appendChild(card);
  }

  function renderActions(): void {
    if (!result) return;

    const actions = document.createElement('div');
    actions.className = 'wizard-actions result-actions';

    const adjustBtn = document.createElement('button');
    adjustBtn.type = 'button';
    adjustBtn.className = 'btn-ghost';
    adjustBtn.textContent = 'Adjust answers';
    adjustBtn.addEventListener('click', () => {
      step = 2;
      render();
    });
    actions.appendChild(adjustBtn);

    const diffBtn = document.createElement('button');
    diffBtn.type = 'button';
    diffBtn.className = 'btn-ghost';
    diffBtn.textContent = 'Different scenario';
    diffBtn.addEventListener('click', () => {
      selectedScenario = null;
      answers = {};
      result = null;
      step = 1;
      history.replaceState(null, '', location.pathname);
      render();
    });
    actions.appendChild(diffBtn);

    // Copy as Markdown
    const copyMdBtn = document.createElement('button');
    copyMdBtn.type = 'button';
    copyMdBtn.className = 'btn-ghost';
    copyMdBtn.textContent = 'Copy as Markdown';
    copyMdBtn.addEventListener('click', async () => {
      const md = generateMarkdown(result!);
      try {
        await navigator.clipboard.writeText(md);
        copyMdBtn.textContent = 'Copied!';
        setTimeout(() => { copyMdBtn.textContent = 'Copy as Markdown'; }, 2000);
      } catch {
        window.prompt('Copy:', md);
      }
    });
    actions.appendChild(copyMdBtn);

    // Share link
    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'btn-primary';
    shareBtn.textContent = 'Copy share link';
    shareBtn.addEventListener('click', async () => {
      const params = new URLSearchParams({ s: selectedScenario!, ...answers });
      const url = `${location.origin}${location.pathname}?${params.toString()}`;
      try {
        await navigator.clipboard.writeText(url);
        shareBtn.textContent = 'Link copied!';
        setTimeout(() => { shareBtn.textContent = 'Copy share link'; }, 2000);
      } catch {
        window.prompt('Share this URL:', url);
      }
    });
    actions.appendChild(shareBtn);

    el.appendChild(actions);
  }

  render();
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function generateMarkdown(r: StackRec): string {
  let md = `# ${r.headline}\n\n`;
  md += `**Complexity:** ${r.complexity} · **Confidence:** ${r.confidence.level} · **Lock-in:** ${r.tradeoffs.lockInRisk}\n\n`;
  md += `## Why this stack won\n\n${r.whyWon}\n\n`;
  md += `## Stack\n\n`;
  md += `| Layer | Choice | Why |\n|-------|--------|-----|\n`;
  md += `| Database | ${r.database} | ${r.databaseWhy} |\n`;
  md += `| Backend | ${r.backend} | ${r.backendWhy} |\n`;
  md += `| Frontend | ${r.frontend} | ${r.frontendWhy} |\n`;
  if (r.searchLayer) md += `| Search | ${r.searchLayer} | ${r.searchLayerWhy} |\n`;
  if (r.auth) md += `| Auth | ${r.auth} | — |\n`;
  md += `\n**Est. cost:** ${r.costEstimate}\n\n`;
  md += `## Tradeoffs\n\n`;
  md += `**Pros:** ${r.tradeoffs.pros.join(' · ')}\n\n`;
  md += `**Cons:** ${r.tradeoffs.cons.join(' · ')}\n\n`;
  md += `## When to switch\n\n${r.whenToSwitch.condition}\n\n→ ${r.whenToSwitch.nextStack}\n\n`;
  md += `## Alternatives\n\n${r.alternatives.join(' · ')}\n`;
  if (r.caveat) md += `\n> ⚠️ ${r.caveat}\n`;
  return md;
}
