// ============================================================
// FormulaPass — Page Renderers
// ============================================================

// ── Helper: SVG Progress Ring ────────────────────────────────
function svgRing(size, strokeWidth, percent, color, labelHTML) {
  const r = (size / 2) - strokeWidth;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (percent / 100) * circumference;
  const viewBox = `0 0 ${size} ${size}`;
  const cx = size / 2;
  const cy = size / 2;

  return `
    <div class="progress-ring" style="width:${size}px;height:${size}px;">
      <svg width="${size}" height="${size}" viewBox="${viewBox}">
        <circle class="progress-ring__track"
          cx="${cx}" cy="${cy}" r="${r}"
          stroke-width="${strokeWidth}"></circle>
        <circle class="progress-ring__fill"
          cx="${cx}" cy="${cy}" r="${r}"
          stroke="${color}"
          stroke-width="${strokeWidth}"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${offset}"></circle>
      </svg>
      <div class="progress-ring__label">
        ${labelHTML}
      </div>
    </div>
  `;
}

// ── Helper: Material Icon ────────────────────────────────────
function icon(name, fill = false, extraClass = '') {
  const style = fill ? "font-variation-settings: 'FILL' 1;" : '';
  return `<span class="material-symbols-outlined ${extraClass}" style="${style}">${name}</span>`;
}

// ════════════════════════════════════════════════════════════════
// PAGE 1: INÍCIO (Home)
// ════════════════════════════════════════════════════════════════
function renderHome() {
  const d = APP_DATA;
  const u = d.usuario;
  const citacao = d.citacoes[Math.floor(Math.random() * d.citacoes.length)];

  return `
  <div class="page-container space-y-lg">

    <!-- Hero -->
    <section class="hero">
      <div class="hero__content">
        <h2 class="hero__title">Bem-vindo, concurseiro.</h2>
        <p class="hero__subtitle">
          Sua meta hoje é revisar ${u.metaDiaria} fórmulas. Você já completou ${u.progressoSemanal}% do cronograma desta semana. Vamos manter o foco?
        </p>
        <div class="hero__actions">
          <button class="btn btn--primary">Continuar Estudos</button>
          <button class="btn btn--outline">Ver Ranking</button>
        </div>
      </div>
      <div class="hero__decoration"></div>
    </section>

    <!-- Bento Grid -->
    <div class="bento-grid">

      <!-- Left Column: Banca + Continue Studying -->
      <div class="col-md-8 space-y-md">

        <!-- Selecione sua Banca -->
        <div>
          <div class="section-header">
            <h3 class="section-header__title">Selecione sua Banca</h3>
            <button class="btn btn--ghost text-secondary">Ver todas</button>
          </div>
          <div class="banca-grid">
            ${d.bancas.map(b => `
              <button class="banca-card" data-banca="${b.id}">
                <div class="banca-card__icon">${b.sigla}</div>
                <span class="text-label-md">${b.nome}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Continuar Estudando -->
        <div>
          <h3 class="section-header__title mb-md">Continuar Estudando</h3>
          <div class="card flex items-center gap-md">
            ${svgRing(80, 6, u.moduloAtual.progresso, 'var(--secondary-container)',
              `<span class="font-bold text-primary" style="font-size:16px;">${u.moduloAtual.progresso}%</span>`
            )}
            <div class="flex-grow">
              <h4 class="text-headline-md" style="font-size:20px;line-height:28px;">${u.moduloAtual.titulo}</h4>
              <p class="text-body-md text-on-surface-variant">Próxima fórmula: ${u.moduloAtual.proximaFormula}</p>
              <div class="mt-sm">
                <button class="btn btn--secondary" style="padding:var(--sp-xs) var(--sp-md);font-size:12px;">Retomar Agora</button>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- Right Column: Popular Formulas + Quote -->
      <div class="col-md-4 space-y-md">

        <h3 class="section-header__title">Fórmulas Populares</h3>
        <div class="space-y-sm stagger">
          ${d.formulasPopulares.map(f => `
            <div class="formula-item fade-in-up">
              <div class="formula-item__icon" style="background:${f.corFundo};color:${f.corTexto};">
                ${icon(f.icone)}
              </div>
              <div class="formula-item__info">
                <p class="formula-item__name">${f.nome}</p>
                <p class="formula-item__category">${f.categoria}</p>
              </div>
              ${icon('chevron_right', false, 'formula-item__chevron')}
            </div>
          `).join('')}
        </div>

        <!-- Quote -->
        <div class="quote-card">
          <p class="quote-card__text">${citacao.texto}</p>
          <p class="quote-card__author">— ${citacao.autor}</p>
          ${icon('format_quote', false, 'quote-card__decoration')}
        </div>

      </div>

    </div>
  </div>
  `;
}


// ════════════════════════════════════════════════════════════════
// PAGE 2: ESTATÍSTICAS
// ════════════════════════════════════════════════════════════════
function renderEstatisticas() {
  const s = APP_DATA.estatisticas;

  return `
  <div class="page-container">
    <section class="mb-lg">

      <!-- Header -->
      <div class="flex flex-col gap-md mb-lg" style="gap:var(--sp-md);">
        <div style="max-width:640px;">
          <h2 class="text-headline-lg text-primary mb-sm" style="margin-bottom:var(--sp-sm);">Banca Insights: ${s.banca}</h2>
          <p class="text-body-md text-on-surface-variant">${s.descricao}</p>
        </div>
        <div class="flex items-center gap-base" style="display:inline-flex;padding:var(--sp-base) 16px;background:var(--secondary-container);color:var(--on-secondary-container);border-radius:var(--radius-full);align-self:flex-start;">
          ${icon('trending_up')}
          <span class="text-label-md">Alta Performance</span>
        </div>
      </div>

      <!-- Bento Grid -->
      <div class="bento-grid">

        <!-- Frequency Chart -->
        <div class="col-md-8 card" style="box-shadow:var(--shadow-sm);">
          <div class="flex justify-between items-center mb-md">
            <h3 class="text-headline-md text-primary">Frequência de Conteúdo</h3>
            <span class="text-label-sm text-on-surface-variant uppercase tracking-wider">${s.periodo}</span>
          </div>
          <div class="flex flex-col items-center gap-md" style="gap:32px;">
            <!-- Ring -->
            ${svgRing(180, 8, s.ringPercent, 'var(--primary)',
              `<span class="text-headline-xl text-primary">${s.ringPercent}%</span>
               <span class="text-label-sm text-on-surface-variant">${s.ringLabel}</span>`
            )}
            <!-- Bars -->
            <div class="w-full space-y-md" style="gap:16px;display:flex;flex-direction:column;">
              ${s.frequencias.map(f => `
                <div>
                  <div class="flex justify-between mb-sm" style="margin-bottom:4px;">
                    <span class="text-label-md">${f.nome}</span>
                    <span class="text-label-md font-bold">${f.percent}%</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-bar__fill progress-bar__fill--${f.cor}" data-width="${f.percent}%"></div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Focus Card -->
        <div class="col-md-4 card card--primary overflow-hidden relative" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div style="position:relative;z-index:10;">
            ${icon('lightbulb', true, 'text-on-primary-container')} 
            <h3 class="text-headline-md mt-sm">${s.focoEstrategico.titulo}</h3>
            <p class="text-body-md opacity-90 mt-sm mb-md">${s.focoEstrategico.descricao}</p>
          </div>
          <button class="btn btn--primary btn--wide" style="position:relative;z-index:10;font-weight:700;">
            ${s.focoEstrategico.cta}
          </button>
          <div class="decoration-blob" style="bottom:-40px;right:-40px;width:160px;height:160px;background:var(--on-primary-container);opacity:0.1;"></div>
        </div>

        <!-- Topics List -->
        <div class="col-md-12 topic-list">
          <div class="topic-list__header">
            <h4 class="text-label-md font-bold uppercase text-on-surface-variant">Tópicos em Destaque (Recentes)</h4>
            <div class="topic-list__badges">
              <span class="topic-badge" style="background:var(--tertiary-fixed);color:var(--on-tertiary-fixed);">PDF</span>
              <span class="topic-badge" style="background:var(--secondary-fixed);color:var(--on-secondary-fixed);">VIDEO</span>
            </div>
          </div>
          ${s.topicos.map(t => `
            <div class="topic-item">
              <div class="topic-item__left">
                <div class="topic-item__num ${t.destaque ? 'topic-item__num--highlight' : 'topic-item__num--default'}">
                  <span class="text-label-md">${t.num}</span>
                </div>
                <div>
                  <p class="text-body-md font-semibold">${t.nome}</p>
                  <p class="text-label-sm text-on-surface-variant">${t.tag}</p>
                </div>
              </div>
              <div class="topic-item__right">
                <span class="topic-item__percent">${t.percent}</span>
                ${icon('chevron_right', false, 'topic-item__chevron')}
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Context Card -->
        <div class="col-md-12 card overflow-hidden relative" style="background:var(--surface-container-low);">
          <div style="max-width:640px;position:relative;z-index:10;">
            <h4 class="text-headline-md text-primary mb-sm">${s.contexto.titulo}</h4>
            <p class="text-body-md text-on-surface-variant mb-sm">${s.contexto.descricao}</p>
            <a href="#" class="flex items-center gap-base text-secondary text-label-md" style="display:inline-flex;">
              ${s.contexto.link}
              ${icon('open_in_new', false, '')} 
            </a>
          </div>
        </div>

      </div>
    </section>
  </div>
  `;
}


// ════════════════════════════════════════════════════════════════
// PAGE 3: QUESTÕES EXTRAÍDAS (Treino)
// ════════════════════════════════════════════════════════════════
function renderDicas() {
  const isFree = APP_DATA.usuario && APP_DATA.usuario.tipo_plano === 'free';
  if (isFree) {
    return `
    <div class="page-container" style="display:flex; flex-direction:column; align-items:center; justify-content:center; min-height: 70vh; text-align:center;">
      <div style="width: 80px; height: 80px; border-radius: 50%; background: var(--primary-fixed); color: var(--on-primary-fixed); display: flex; align-items: center; justify-content: center; margin-bottom: 24px; box-shadow: 0 8px 16px rgba(0,35,111,0.15);">
        <span class="material-symbols-outlined" style="font-size: 40px; font-variation-settings: 'FILL' 1;">lock</span>
      </div>
      <h2 class="text-headline-xl text-primary" style="font-weight: 700; margin-bottom: 12px;">Simulado Dinâmico Bloqueado</h2>
      <p class="text-body-lg text-on-surface-variant" style="max-width: 500px; margin-bottom: 24px; line-height: 1.6;">
        O acesso ao Simulado Dinâmico com banco de questões reais integradas ao TEC Concursos está disponível exclusivamente no plano Premium.
      </p>
      <button class="btn btn--primary btn--cta" id="btn-dicas-upgrade" style="padding: 14px 28px; font-weight: bold; font-size: 15px; border-radius: var(--radius-md); box-shadow: 0 4px 12px rgba(0,35,111,0.2);">
        Fazer Upgrade para Premium
      </button>
    </div>
    `;
  }

  const questoes = APP_DATA.bancoQuestoes || [];

  return `
  <div class="page-container">
    <div class="mb-lg">
      <div class="breadcrumb">
        ${icon('school', false, '')}
        <span>Treinamento Prático > Banco de Questões Reais</span>
      </div>
      <h2 class="text-headline-xl">Simulado Dinâmico</h2>
      <p class="text-body-md text-on-surface-variant mt-sm">Estas questões foram extraídas ao vivo da sua conta no TEC Concursos.</p>
      <div class="accent-bar" style="margin-top:var(--sp-md);"></div>
    </div>

    <div class="space-y-lg">
      ${questoes.map((q, index) => {
        // Solved history check
        const resposta = APP_DATA.respostas && APP_DATA.respostas.find(r => r.questao_id === String(q.id));
        let historyBadge = '';
        if (resposta) {
          if (resposta.acertou) {
            historyBadge = `
              <div class="solved-history-badge solved-history-badge--correct">
                <span class="material-symbols-outlined" style="font-size: 16px;">check_circle</span>
                Resolvida anteriormente: Você acertou!
              </div>
            `;
          } else {
            historyBadge = `
              <div class="solved-history-badge solved-history-badge--incorrect">
                <span class="material-symbols-outlined" style="font-size: 16px;">cancel</span>
                Resolvida anteriormente: Você errou!
              </div>
            `;
          }
        }

        return `
          <section class="card" style="box-shadow:var(--shadow-md);">
            ${historyBadge}
            <div class="flex justify-between items-center mb-md flex-wrap gap-sm">
              <h3 class="text-headline-md flex items-center gap-base">
                <div style="width:32px;height:32px;border-radius:var(--radius-full);background:var(--primary);color:white;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;">${index + 1}</div>
                Questão #${q.id || (index+1)}
              </h3>
              <div style="display:flex;gap:8px;">
                <span style="padding:4px 12px;background:var(--surface-container-high);border-radius:var(--radius-full);" class="text-label-sm text-on-surface-variant">${q.banca}</span>
                <span style="padding:4px 12px;background:var(--secondary-container);color:var(--on-secondary-container);border-radius:var(--radius-full);" class="text-label-sm">${q.ano}</span>
              </div>
            </div>
            
            <p class="text-body-lg mb-lg" style="line-height:1.6;">${(q.enunciado || '').replace(/\n/g, '<br>')}</p>
            
            <div class="dicas-question-container" data-q-id="${q.id}" data-correct-letra="${q.correta}">
              <div class="space-y-sm options-list">
                ${(q.alternativas || []).map(a => `
                  <button class="option-btn" data-letra="${a.letra}">
                    <span class="option-btn__text"><strong>${a.letra})</strong> ${a.texto}</span>
                    <div class="option-btn__radio"></div>
                  </button>
                `).join('')}
              </div>
              <div class="mt-md" style="padding-top:var(--sp-md); border-top:1px solid var(--outline-variant); display:flex; justify-content:space-between; align-items:center;">
                <span class="result-badge text-label-sm hidden" style="font-weight:700;"></span>
                <p class="text-label-sm text-on-surface-variant">Gabarito extraído: <strong class="gabarito-text hidden">${q.correta}</strong></p>
              </div>
            </div>
          </section>
        `;
      }).join('')}
    </div>
  </div>
  `;
}



// ════════════════════════════════════════════════════════════════
// PAGE 4: PERFIL (Planos de Assinatura)
// ════════════════════════════════════════════════════════════════
function renderPerfil() {
  const d = APP_DATA;
  const u = d.usuario || { nome: 'Visitante', email: '', tipo_plano: 'free', iniciais: 'VI' };

  return `
  <div class="page-container mesh-bg">

    <!-- Profile Header -->
    <div class="profile-header card mb-lg" style="padding: 24px; display: flex; align-items: center; gap: 20px; background: var(--surface-container-low); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); border: 1px solid var(--outline-variant);">
      <div class="avatar" style="width: 64px; height: 64px; font-size: 24px; font-weight: bold; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--primary); color: white; box-shadow: 0 4px 8px rgba(0,35,111,0.2);">
        ${u.iniciais || 'FP'}
      </div>
      <div>
        <h3 class="text-headline-md" style="font-weight: 700; color: var(--primary); margin:0;">${u.nome}</h3>
        <p class="text-body-md text-on-surface-variant" style="margin:4px 0 0 0;">${u.email || 'Sem e-mail cadastrado'}</p>
        <div style="margin-top: 8px; display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold; background: ${u.tipo_plano === 'premium' ? 'var(--primary-fixed)' : 'var(--surface-container-high)'}; color: ${u.tipo_plano === 'premium' ? 'var(--on-primary-fixed)' : 'var(--on-surface-variant)'};">
          <span class="material-symbols-outlined" style="font-size: 16px;">${u.tipo_plano === 'premium' ? 'workspace_premium' : 'lock_open'}</span>
          Plano ${u.tipo_plano === 'premium' ? 'Premium (Acesso Total)' : 'Gratuito (Free)'}
        </div>
      </div>
      <button id="btn-logout" class="btn btn--outline" style="margin-left: auto; display: flex; align-items: center; gap: 6px; border-color: var(--outline); padding: 8px 16px; border-radius: var(--radius-md);">
        <span class="material-symbols-outlined" style="font-size: 18px;">logout</span> Sair
      </button>
    </div>

    <!-- Hero -->
    <section class="text-center mb-xl">
      <h2 class="text-headline-xl text-primary mb-sm">
        ${u.tipo_plano === 'premium' ? 'Seu Plano FormulaPass' : 'Desbloqueie o Acesso Total'}
      </h2>
      <p class="text-body-lg text-on-surface-variant" style="max-width:640px;margin:0 auto;">
        ${u.tipo_plano === 'premium' 
          ? 'Você já possui acesso total a todos os recursos da plataforma! Bons estudos e rumo à aprovação.' 
          : 'Eleve sua rotina de estudos com ferramentas profissionais projetadas para candidatos de alta performance. Escolha o plano que combina com sua ambição.'}
      </p>
    </section>

    <!-- Pricing Cards -->
    <div class="pricing-grid mb-xl">
      ${d.planos.map(p => {
        const isCurrentPlan = (u.tipo_plano === 'premium' && p.tipo !== 'Básico') || (u.tipo_plano === 'free' && p.tipo === 'Básico');
        return `
          <div class="pricing-card ${p.destaque ? 'pricing-card--featured' : ''}" style="${p.destaque ? 'padding-top:calc(var(--sp-md) + 8px);' : ''} ${isCurrentPlan ? 'border: 2px solid var(--primary);' : ''}">
            ${p.destaque && p.badge ? `<div class="pricing-badge">${p.badge}</div>` : ''}
            <div class="mb-lg">
              <span class="text-label-sm uppercase tracking-wider ${p.destaque ? 'text-primary' : 'text-on-surface-variant'}">${p.tipo}</span>
              <h3 class="text-headline-md text-primary" style="margin-top:var(--sp-xs);">${p.nome}</h3>
              <div class="pricing-card__price">
                <span class="text-headline-xl">${p.preco}</span>
                <span class="text-label-md text-on-surface-variant">${p.periodo}</span>
              </div>
              ${p.subtexto ? `<p class="text-label-sm text-on-surface-variant" style="margin-top:var(--sp-xs);">${p.subtexto}</p>` : ''}
            </div>
            <ul class="pricing-card__features">
              ${p.recursos.map(r => `
                <li class="pricing-feature ${!r.disponivel ? 'pricing-feature--disabled' : ''}">
                  <span class="material-symbols-outlined ${r.disponivel ? (p.destaque ? 'text-secondary' : 'text-primary') : ''}"
                    style="font-variation-settings: 'FILL' 1; font-size:20px;">
                    ${r.disponivel ? 'check_circle' : 'cancel'}
                  </span>
                  <span class="text-body-md ${r.disponivel && p.destaque ? 'font-bold' : ''}">${r.texto}</span>
                </li>
              `).join('')}
            </ul>
            <button class="btn ${p.destaque ? 'btn--primary btn--cta' : 'btn--surface btn--wide'}" ${isCurrentPlan ? 'disabled style="background:var(--surface-container-high);color:var(--outline);cursor:default;"' : ''}>
              ${isCurrentPlan ? 'Plano Atual' : p.cta}
            </button>
          </div>
        `;
      }).join('')}
    </div>

    <!-- Benefits -->
    <section class="mt-xl">
      <h4 class="text-headline-md text-center mb-lg">Por que escolher o FormulaPass?</h4>
      <div class="benefits-grid">
        ${d.beneficios.map(b => {
          if (b.escuro) {
            return `
              <div class="benefit-card benefit-card--dark">
                ${icon(b.icone, false, '')}
                <h5 class="text-label-md font-bold">${b.titulo}</h5>
                <p class="text-label-sm opacity-80">${b.descricao}</p>
              </div>
            `;
          }
          if (b.largo) {
            return `
              <div class="benefit-card benefit-card--wide">
                <div class="benefit-card__icon" style="background:rgba(0,35,111,0.08);">
                  ${icon(b.icone, false, 'text-primary')}
                </div>
                <div>
                  <h5 class="text-label-md font-bold">${b.titulo}</h5>
                  <p class="text-body-md text-on-surface-variant">${b.descricao}</p>
                </div>
              </div>
            `;
          }
          return `
            <div class="benefit-card" style="flex-direction:column;">
              ${icon(b.icone, false, 'text-secondary')} 
              <div>
                <h5 class="text-label-md font-bold">${b.titulo}</h5>
                <p class="text-label-sm text-on-surface-variant">${b.descricao}</p>
              </div>
            </div>
          `;
        }).join('')}
        <!-- Bancas Card -->
        <div class="benefit-card benefit-card--wide">
          <div class="banca-avatars">
            <div class="banca-avatar" style="background:var(--surface-variant);color:var(--primary);">FGV</div>
            <div class="banca-avatar" style="background:var(--secondary-fixed);color:var(--secondary);">FCC</div>
            <div class="banca-avatar" style="background:var(--tertiary-fixed);color:var(--tertiary);">CE</div>
          </div>
          <div>
            <h5 class="text-label-md font-bold">Todas as bancas</h5>
            <p class="text-body-md text-on-surface-variant">Bases completas para FGV, FCC, Cebraspe, Vunesp e muitas outras, atualizadas em tempo real.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Trust -->
    <section class="trust-section">
      <p class="text-label-sm text-on-surface-variant mb-md uppercase tracking-widest">Confiado por 50.000+ Estudantes</p>
      <div class="trust-items">
        ${d.confianca.map(c => `
          <div class="trust-item">
            ${icon(c.icone)}
            <span class="text-label-md">${c.texto}</span>
          </div>
        `).join('')}
      </div>
    </section>

  </div>
  `;
}

// ════════════════════════════════════════════════════════════════
// PAGE 5: ENGENHARIA (Nova Aba)
// ════════════════════════════════════════════════════════════════
function renderEngenharia() {
  const d = APP_DATA;

  return `
  <div class="page-container space-y-lg">
    <div class="mb-lg">
      <div class="breadcrumb" style="display:flex; align-items:center; gap:var(--sp-base); color:var(--on-surface-variant); font-size:14px; margin-bottom:var(--sp-base);">
        ${icon('engineering', false, '')}
        <span>Fórmulas Estratégicas > Engenharia</span>
      </div>
      <h2 class="text-headline-xl">Engenharia Civil & Matemática</h2>
      <p class="text-body-md text-on-surface-variant mt-sm">Selecione uma banca examinadora e o assunto de engenharia para focar nas fórmulas cruciais de alta incidência.</p>
      <div class="accent-bar" style="margin-top:var(--sp-md); height:4px; background:var(--secondary-container); width:80px; border-radius:var(--radius-full);"></div>
    </div>

    <div class="bento-grid">
      <!-- 1. Bancas Select -->
      <div class="col-md-12">
        <h3 class="section-header__title mb-md" style="font-size:16px; text-transform:uppercase; letter-spacing:0.05em; color:var(--on-surface-variant); margin-bottom:12px;">1. Escolha a Banca</h3>
        <div class="banca-grid" id="eng-banca-select">
          <button class="banca-card banca-card--selected" data-banca="FGV">
            <div class="banca-card__icon">FGV</div>
            <span class="text-label-md">FGV</span>
          </button>
          <button class="banca-card" data-banca="FCC">
            <div class="banca-card__icon">FCC</div>
            <span class="text-label-md">FCC</span>
          </button>
          <button class="banca-card" data-banca="CEBRASPE">
            <div class="banca-card__icon">CE</div>
            <span class="text-label-md">Cebraspe</span>
          </button>
        </div>
      </div>

      <!-- 2. Assuntos Select -->
      <div class="col-md-12" style="margin-top:var(--sp-md);">
        <h3 class="section-header__title mb-md" style="font-size:16px; text-transform:uppercase; letter-spacing:0.05em; color:var(--on-surface-variant); margin-bottom:12px;">2. Escolha o Assunto</h3>
        <div class="eng-subjects-grid" id="eng-subject-select">
          ${d.engenharia.assuntos.map((s, index) => `
            <button class="eng-subject-card ${index === 0 ? 'eng-subject-card--selected' : ''}" data-subject="${s.id}">
              ${icon(s.icone, false, 'eng-subject-card__icon')}
              <span class="eng-subject-card__name">${s.nome}</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- 3. Formula Display -->
      <div class="col-md-12" style="margin-top:var(--sp-md);">
        <div id="eng-formula-display">
          <!-- Conteúdo dinâmico injetado via JS -->
        </div>
      </div>
    </div>
  </div>
  `;
}

function renderInteractiveQuestion(q, type, idx) {
  const qId = q.id || `${type}-${idx}`;
  const headerText = type === 'prova'
    ? `<strong>Questão de Concurso:</strong> ${q.banca} — ${q.concurso} — ${q.cargo} (${q.ano})`
    : `<strong>Questão Inédita</strong>`;

  // Check solved history
  const resposta = APP_DATA.respostas && APP_DATA.respostas.find(r => r.questao_id === qId);
  let historyBadge = '';
  if (resposta) {
    if (resposta.acertou) {
      historyBadge = `
        <div class="solved-history-badge solved-history-badge--correct">
          <span class="material-symbols-outlined" style="font-size: 16px;">check_circle</span>
          Resolvida anteriormente: Você acertou!
        </div>
      `;
    } else {
      historyBadge = `
        <div class="solved-history-badge solved-history-badge--incorrect">
          <span class="material-symbols-outlined" style="font-size: 16px;">cancel</span>
          Resolvida anteriormente: Você errou!
        </div>
      `;
    }
  }

  return `
    <div class="question-container" data-q-id="${qId}" data-correct-letra="${q.correta}" style="margin-top: var(--sp-md); padding-bottom: var(--sp-md); border-bottom: 1px solid var(--outline-variant); margin-bottom: 24px;">
      ${historyBadge}
      <p class="text-body-md font-semibold mb-sm" style="line-height: 1.6; margin-bottom: var(--sp-sm);">
        ${headerText}
      </p>
      <p class="text-body-md" style="line-height: 1.6; margin-bottom: var(--sp-md); color: var(--on-surface);">${q.enunciado}</p>
      <div class="options-list space-y-xs">
        ${q.alternativas.map(a => `
          <button class="option-card" data-letra="${a.letra}">
            <span><strong>${a.letra})</strong> ${a.texto}</span>
            <div class="option-card__radio"></div>
          </button>
        `).join('')}
      </div>
      <div class="flex justify-between items-center mt-sm" style="margin-top: var(--sp-sm); display: flex;">
        <button class="btn btn--secondary btn-submit-question" disabled style="padding: 8px 16px; font-size: 13px; border-radius: var(--radius-md);">
          Submeter Resposta
        </button>
        <span class="result-badge text-label-sm hidden" style="font-weight:700;"></span>
      </div>
      <div class="explanation-box hidden" id="explanation-${qId}">
        <p class="text-label-sm font-bold uppercase text-secondary" style="margin-bottom: 4px;">Resolução Comentada</p>
        <p class="text-body-md" style="font-size: 14px; line-height: 1.5; color: var(--on-surface-variant);">${q.explicacao}</p>
      </div>
    </div>
  `;
}

function renderFormulaDetalhe(subjectId, formulaIndex, banca) {
  const d = APP_DATA;
  const subjectData = d.engenharia.assuntos.find(s => s.id === subjectId);
  if (!subjectData) return '<p class="text-error">Matéria não encontrada.</p>';

  const formulaData = subjectData.formulas[formulaIndex];
  if (!formulaData) return '<p class="text-error">Fórmula não encontrada.</p>';

  const isFree = APP_DATA.usuario && APP_DATA.usuario.tipo_plano === 'free';
  const examQuestions = isFree
    ? (formulaData.questoesProva && formulaData.questoesProva.length > 0 ? [formulaData.questoesProva[0]] : [])
    : (formulaData.questoesProva || []);

  const premiumSection = isFree
    ? `
      <div class="premium-blocking-card">
        <div class="premium-blocking-card__icon">
          <span class="material-symbols-outlined" style="font-size: 32px; font-variation-settings: 'FILL' 1;">workspace_premium</span>
        </div>
        <h4 class="premium-blocking-card__title">Conteúdo Adicional Bloqueado</h4>
        <p class="premium-blocking-card__text">
          Você está na versão gratuita. Assine o plano Premium para ter acesso ilimitado a todas as dicas de mestre, questões inéditas e questões adicionais de concursos!
        </p>
        <button class="btn btn--primary" id="btn-detail-upgrade" style="font-weight: bold; padding: 12px 24px; border-radius: var(--radius-md);">
          Desbloquear Tudo
        </button>
      </div>
    `
    : `
      <!-- 4. Dicas de Mestre -->
      <div class="eng-tip-box" style="padding: var(--sp-md); margin-bottom: 24px;">
        <span class="material-symbols-outlined" style="font-size: 28px; color: var(--secondary); margin-top:2px;">lightbulb</span>
        <div>
          <h4 class="text-label-md font-bold" style="font-size: 16px; margin-bottom: 4px; color: var(--on-secondary-fixed);">${formulaData.dicasMestre.titulo}</h4>
          <p class="text-body-md" style="font-size: 14px; color: var(--on-secondary-fixed); line-height:1.5;">${formulaData.dicasMestre.texto}</p>
        </div>
      </div>

      <!-- 5. Questões Inéditas -->
      <div class="detail-section">
        <h3 class="detail-section__title" style="border-bottom: 1px solid var(--outline-variant); padding-bottom: 8px;">${icon('add_circle')} Questões Inéditas Similares</h3>
        ${formulaData.questoesIneditas && formulaData.questoesIneditas.length > 0
          ? formulaData.questoesIneditas.map((q, idx) => renderInteractiveQuestion(q, 'inedita', idx)).join('')
          : '<p class="text-on-surface-variant">Nenhuma questão inédita cadastrada para este assunto.</p>'
        }
      </div>
    `;

  return `
  <div class="page-container space-y-lg">
    <!-- Back button -->
    <button class="btn--back" id="btn-back-to-eng">
      ${icon('arrow_back')} Voltar para Engenharia
    </button>

    <div class="mb-lg">
      <div class="breadcrumb" style="display:flex; align-items:center; gap:var(--sp-base); color:var(--on-surface-variant); font-size:14px; margin-bottom:var(--sp-base);">
        ${icon('engineering', false, '')}
        <span>Fórmulas > ${subjectData.nome} > ${formulaData.nome}</span>
      </div>
      <h2 class="text-headline-xl" style="margin-bottom: 8px;">${formulaData.nome}</h2>
      <p class="text-body-md text-on-surface-variant">${formulaData.descricao}</p>
    </div>

    <!-- 1. Resumo Técnico -->
    <div class="detail-section">
      <h3 class="detail-section__title">${icon('menu_book')} Resumo Técnico (Fontes Clássicas e Normas)</h3>
      <p class="technical-resumo">${formulaData.resumoTecnico}</p>
    </div>

    <!-- 2. Fórmula e Equação -->
    <div class="detail-section">
      <h3 class="detail-section__title">${icon('calculate')} Equação Principal</h3>
      <div class="eng-equation-box">
        ${formulaData.equacao}
      </div>
      <div style="margin-top: 12px; display:flex; align-items:center; gap:8px;">
        <span class="topic-badge" style="background:var(--secondary-container); color:var(--on-secondary-container); font-size:11px; padding:2px 8px; border-radius:var(--radius-full); font-weight:bold;">Dica da Banca ${banca}</span>
        <p class="text-body-md text-on-surface-variant" style="font-size:14px; margin:0;">${formulaData.bancaDica}</p>
      </div>
    </div>

    <!-- 3. Questões de Prova -->
    <div class="detail-section">
      <h3 class="detail-section__title" style="border-bottom: 1px solid var(--outline-variant); padding-bottom: 8px;">${icon('assignment')} Questões de Concurso (${banca})</h3>
      ${examQuestions.length > 0
        ? examQuestions.map((q, idx) => renderInteractiveQuestion(q, 'prova', idx)).join('')
        : '<p class="text-on-surface-variant">Nenhuma questão de prova cadastrada para esta banca.</p>'
      }
    </div>

    ${premiumSection}
  </div>
  `;
}

function renderLogin() {
  return `
  <div class="login-page-container" style="min-height: 100vh; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at top right, #001f5c, #000a1f); padding: 24px; font-family: 'Inter', sans-serif;">
    <div class="login-card" style="width: 100%; max-width: 420px; background: rgba(255, 255, 255, 0.05); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: var(--radius-lg); padding: 40px 32px; box-shadow: 0 20px 40px rgba(0,0,0,0.5); display: flex; flex-direction: column; gap: 24px; position: relative;">
      
      <div style="text-align: center;">
        <div style="width: 56px; height: 56px; border-radius: 16px; background: linear-gradient(135deg, var(--primary), var(--secondary)); display: inline-flex; align-items: center; justify-content: center; margin-bottom: 16px; box-shadow: 0 8px 16px rgba(0,35,111,0.4);">
          <span class="material-symbols-outlined" style="font-size: 32px; color: white;">menu_book</span>
        </div>
        <h2 id="auth-title" style="font-size: 28px; font-weight: 700; color: white; margin-bottom: 8px;">Bem-vindo</h2>
        <p id="auth-subtitle" style="font-size: 14px; color: rgba(255, 255, 255, 0.6); margin:0;">Entre com suas credenciais para continuar</p>
      </div>

      <form id="login-form" style="display: flex; flex-direction: column; gap: 20px;">
        <div id="name-field-group" style="display: none; flex-direction: column; gap: 8px;">
          <label for="login-name" style="font-size: 12px; font-weight: 600; color: rgba(255, 255, 255, 0.8); text-transform: uppercase; letter-spacing: 0.05em; text-align: left;">Nome Completo</label>
          <input type="text" id="login-name" placeholder="Seu nome" style="padding: 12px 16px; border-radius: var(--radius-md); border: 1px solid rgba(255, 255, 255, 0.15); background: rgba(0, 0, 0, 0.2); color: white; font-size: 14px; outline: none; transition: border-color 0.2s;" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='rgba(255,255,255,0.15)'">
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
          <label for="login-email" style="font-size: 12px; font-weight: 600; color: rgba(255, 255, 255, 0.8); text-transform: uppercase; letter-spacing: 0.05em; text-align: left;">E-mail</label>
          <input type="email" id="login-email" required placeholder="exemplo@email.com" style="padding: 12px 16px; border-radius: var(--radius-md); border: 1px solid rgba(255, 255, 255, 0.15); background: rgba(0, 0, 0, 0.2); color: white; font-size: 14px; outline: none; transition: border-color 0.2s;" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='rgba(255,255,255,0.15)'">
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
          <label for="login-password" style="font-size: 12px; font-weight: 600; color: rgba(255, 255, 255, 0.8); text-transform: uppercase; letter-spacing: 0.05em; text-align: left;">Senha</label>
          <input type="password" id="login-password" required placeholder="Sua senha" style="padding: 12px 16px; border-radius: var(--radius-md); border: 1px solid rgba(255, 255, 255, 0.15); background: rgba(0, 0, 0, 0.2); color: white; font-size: 14px; outline: none; transition: border-color 0.2s;" onfocus="this.style.borderColor='var(--primary)'" onblur="this.style.borderColor='rgba(255,255,255,0.15)'">
        </div>

        <button type="submit" class="btn btn--primary btn--cta" style="margin-top: 10px; padding: 14px; font-size: 15px; font-weight: 700; box-shadow: 0 4px 12px rgba(0,35,111,0.3); border-radius: var(--radius-md);">
          <span id="submit-btn-text">Entrar</span>
        </button>
      </form>

      <div style="text-align: center; margin-top: 8px;">
        <a href="#" id="toggle-auth-mode" style="font-size: 13px; color: var(--primary-fixed-dim); text-decoration: none; font-weight: 500; transition: opacity 0.2s;" onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'">Não tem conta? Cadastre-se</a>
      </div>

    </div>
  </div>
  `;
}


