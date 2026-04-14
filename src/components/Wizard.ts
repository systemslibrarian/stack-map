import type { Question, StackRec } from '../data/types';
import { SCENARIOS } from '../data/questions';

interface WizardDeps {
  QUESTIONS: Record<string, Question[]>;
  decide: (scenarioId: string, answers: Record<string, string>) => StackRec;
}

export function mountWizard(el: HTMLElement, deps: WizardDeps): void {
  let step = 1;
  let selectedScenario: string | null = null;
  let answers: Record<string, string> = {};
  let result: StackRec | null = null;

  function selectScenario(scenarioId: string): void {
    selectedScenario = scenarioId;
    answers = {};
    result = null;
    step = 2;
    render();
  }

  function moveScenarioFocus(currentIndex: number, direction: number): void {
    const scenarioButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('.scenario-card'));
    const nextIndex = (currentIndex + direction + scenarioButtons.length) % scenarioButtons.length;
    scenarioButtons[nextIndex]?.focus();
  }

  function render(): void {
    el.innerHTML = '';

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
      card.tabIndex = selectedScenario === null
        ? 0
        : selectedScenario === s.id
          ? 0
          : -1;
      card.innerHTML = `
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
    const questions = deps.QUESTIONS[selectedScenario!] || [];

    const heading = document.createElement('h2');
    heading.className = 'wizard-heading';
    heading.textContent = scenario.name;
    el.appendChild(heading);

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

      if (q.hint) {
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
      render();
    });
    actions.appendChild(submitBtn);

    el.appendChild(actions);
  }

  function renderResult(): void {
    if (!result) return;

    const card = document.createElement('div');
    card.className = 'result-card';

    const headline = document.createElement('h2');
    headline.className = 'result-headline';
    headline.textContent = result.headline;
    card.appendChild(headline);

    const complexBadge = document.createElement('span');
    complexBadge.className = `complexity-badge complexity-${result.complexity}`;
    complexBadge.textContent = result.complexity + ' complexity';
    headline.appendChild(complexBadge);

    // Stack rows
    const rows: [string, string, string][] = [
      ['database', result.database, result.databaseWhy],
      ['backend', result.backend, result.backendWhy],
      ['frontend', result.frontend, result.frontendWhy],
    ];

    if (result.searchLayer) {
      rows.push(['search', result.searchLayer, result.searchLayerWhy!]);
    }
    if (result.auth) {
      rows.push(['auth', result.auth, '']);
    }

    const stackRows = document.createElement('div');
    stackRows.className = 'stack-rows';

    rows.forEach(([role, value, why]) => {
      const row = document.createElement('div');
      row.className = 'stack-row';
      row.innerHTML = `
        <span class="stack-role">${role}</span>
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
      <span class="stack-role">est. cost</span>
      <div class="stack-value">
        <strong class="cost-value">${result.costEstimate}</strong>
      </div>
    `;
    card.appendChild(costRow);

    // Caveat
    if (result.caveat) {
      const caveat = document.createElement('div');
      caveat.className = 'caveat-box';
      caveat.innerHTML = `<strong>Caveat:</strong> ${result.caveat}`;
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

    // Action buttons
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
      render();
    });
    actions.appendChild(diffBtn);

    const buildBtn = document.createElement('button');
    buildBtn.type = 'button';
    buildBtn.className = 'btn-primary';
    buildBtn.textContent = 'Build this stack ↗';
    buildBtn.addEventListener('click', async () => {
      const prompt = `Walk me through implementing the ${result!.headline} stack for my project`;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(prompt);
          buildBtn.textContent = 'Copied prompt!';
          setTimeout(() => { buildBtn.textContent = 'Build this stack ↗'; }, 2000);
          return;
        } catch {
          // Fall back to a manual copy prompt below.
        }
      }

      const fallback = window.prompt('Copy this prompt:', prompt);
      if (fallback !== null) {
        buildBtn.textContent = 'Copied prompt!';
        setTimeout(() => { buildBtn.textContent = 'Build this stack ↗'; }, 2000);
      }
    });
    actions.appendChild(buildBtn);

    el.appendChild(actions);
  }

  render();
}
