// ============================================================
// FormulaPass — SPA Router & Interactions
// ============================================================

(function() {
  'use strict';

  // ── Routes ─────────────────────────────────────────────────
  const ROUTES = {
    'login':        { render: renderLogin,         icon: '',          label: 'Acesso' },
    'inicio':       { render: renderHome,         icon: 'home',      label: 'Início' },
    'estatisticas': { render: renderEstatisticas,  icon: 'analytics', label: 'Estatísticas' },
    'dicas':        { render: renderDicas,         icon: 'lightbulb', label: 'Dicas' },
    'engenharia':   { render: renderEngenharia,    icon: 'engineering', label: 'Engenharia' },
    'perfil':       { render: renderPerfil,        icon: 'person',    label: 'Perfil' },
  };

  const DEFAULT_ROUTE = 'inicio';
  let currentRoute = null;

  // ── DOM References ─────────────────────────────────────────
  const mainEl = document.getElementById('app-main');
  const navItems = document.querySelectorAll('.nav-item');

  // ── Navigation ─────────────────────────────────────────────
  function getRouteFromHash() {
    const hash = window.location.hash.replace('#', '');
    return ROUTES[hash] ? hash : DEFAULT_ROUTE;
  }

  async function navigate(route) {
    // Auth Check
    const loggedUserStr = localStorage.getItem('usuario');
    let loggedUser = null;
    if (loggedUserStr) {
      try {
        loggedUser = JSON.parse(loggedUserStr);
        APP_DATA.usuario = loggedUser;
      } catch (e) {}
    }

    if (!loggedUser && route !== 'login') {
      localStorage.setItem('redirect_after_login', route);
      route = 'login';
    }

    if (route === 'login' && loggedUser) {
      route = DEFAULT_ROUTE;
    }

    if (route === currentRoute) return;
    currentRoute = route;

    // Update URL hash
    window.location.hash = route;

    // Toggle bottom navigation and app header
    const bottomNav = document.getElementById('bottom-nav');
    const appHeader = document.getElementById('app-header');
    if (route === 'login') {
      if (bottomNav) bottomNav.style.display = 'none';
      if (appHeader) appHeader.style.display = 'none';
    } else {
      if (bottomNav) bottomNav.style.display = 'flex';
      if (appHeader) appHeader.style.display = 'flex';
      
      // Update avatar initials
      const avatarEl = document.getElementById('user-avatar');
      if (avatarEl && loggedUser) {
        avatarEl.textContent = loggedUser.iniciais || 'FP';
      }
    }

    // Render premium loading state
    mainEl.innerHTML = `
      <div class="loading-state" style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding: 64px 16px; gap: 16px; min-height: 50vh;">
        <div class="loading-spinner" style="width: 40px; height: 40px; border: 4px solid var(--surface-container-high); border-top-color: var(--primary); border-radius: 50%; animation: spin 1s linear infinite;"></div>
        <p style="color: var(--on-surface-variant); font-size: 14px; font-weight: 500;">Carregando...</p>
      </div>
      <style>
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      </style>
    `;

    // Fetch data from database asynchronously (with fallback)
    try {
      if (loggedUser && !APP_DATA.respostas) {
        APP_DATA.respostas = await FormulaDB.getRespostasUsuario(loggedUser.id);
      }

      if (route === 'inicio') {
        const [usuario, citacoes] = await Promise.all([
          loggedUser ? FormulaDB.getUsuario(loggedUser.id) : null,
          FormulaDB.getCitacoes()
        ]);
        if (usuario) {
          APP_DATA.usuario = usuario;
          localStorage.setItem('usuario', JSON.stringify(usuario));
        }
        if (citacoes) APP_DATA.citacoes = citacoes;
      } else if (route === 'estatisticas') {
        const estatisticas = await FormulaDB.getEstatisticas();
        if (estatisticas) APP_DATA.estatisticas = estatisticas;
      } else if (route === 'dicas') {
        const questoes = await FormulaDB.getBancoQuestoes();
        if (questoes) APP_DATA.bancoQuestoes = questoes;
      } else if (route === 'engenharia') {
        const engenharia = await FormulaDB.getEngenharia();
        if (engenharia) APP_DATA.engenharia = engenharia;
      }
    } catch (error) {
      console.error(`Erro ao carregar dados da rota '${route}':`, error);
    }

    // Render page
    const page = ROUTES[route];
    mainEl.innerHTML = page.render();

    // Update nav
    navItems.forEach(item => {
      const itemRoute = item.dataset.route;
      if (itemRoute === route) {
        item.classList.add('nav-item--active');
        item.querySelector('.material-symbols-outlined').style.fontVariationSettings = "'FILL' 1";
      } else {
        item.classList.remove('nav-item--active');
        item.querySelector('.material-symbols-outlined').style.fontVariationSettings = "'FILL' 0";
      }
    });

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Initialize page interactions
    requestAnimationFrame(() => {
      initPageInteractions(route);
    });
  }

  // ── Page-specific Interactions ─────────────────────────────
  function initPageInteractions(route) {
    // Animate progress bars
    animateProgressBars();

    // Page-specific
    switch (route) {
      case 'login':
        initLoginInteractions();
        break;
      case 'perfil':
        initPerfilInteractions();
        break;
      case 'dicas':
        initDicasInteractions();
        break;
      case 'engenharia':
        initEngenhariaInteractions();
        break;
    }

    // Global: Card press effect
    initCardPressEffect();
  }

  function animateProgressBars() {
    const bars = document.querySelectorAll('.progress-bar__fill[data-width]');
    bars.forEach((bar, i) => {
      const targetWidth = bar.dataset.width;
      bar.style.width = '0';
      setTimeout(() => {
        bar.style.width = targetWidth;
      }, 100 + (i * 80));
    });
  }

  // ── Premium Actions & Modals ───────────────────────────────
  async function triggerPremiumUpgrade() {
    const u = APP_DATA.usuario;
    if (!u) return;
    try {
      const updated = await FormulaDB.atualizarPlano(u.id, 'premium');
      if (updated) {
        APP_DATA.usuario = updated;
        localStorage.setItem('usuario', JSON.stringify(updated));
        showPremiumSuccessModal();
      } else {
        // Fallback
        u.tipo_plano = 'premium';
        localStorage.setItem('usuario', JSON.stringify(u));
        showPremiumSuccessModal();
      }
    } catch (err) {
      alert('Erro ao atualizar plano: ' + err.message);
    }
  }

  function showPremiumSuccessModal() {
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'premium-modal-overlay';
    modalOverlay.innerHTML = `
      <div class="premium-modal" style="text-align: center;">
        <div style="width: 72px; height: 72px; border-radius: 50%; background: var(--primary-fixed); color: var(--on-primary-fixed); display: inline-flex; align-items: center; justify-content: center; margin-bottom: 8px;">
          <span class="material-symbols-outlined" style="font-size: 40px; font-variation-settings: 'FILL' 1;">workspace_premium</span>
        </div>
        <h3 class="text-headline-md" style="color: var(--primary); font-weight: 700;">Parabéns!</h3>
        <p class="text-body-md text-on-surface-variant">Você agora é um assinante <strong>Premium</strong>! Acesso ilimitado a todas as fórmulas, questões e simulados liberado.</p>
        <button class="btn btn--primary" id="btn-close-upgrade-modal" style="width: 100%; padding: 12px; margin-top: 10px; font-weight: bold;">
          Começar a Estudar
        </button>
      </div>
    `;
    document.body.appendChild(modalOverlay);
    
    document.getElementById('btn-close-upgrade-modal').addEventListener('click', () => {
      modalOverlay.remove();
      currentRoute = null;
      navigate(window.location.hash.replace('#', '') || DEFAULT_ROUTE);
    });
  }

  function showUpgradePromptModal(message) {
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'premium-modal-overlay';
    modalOverlay.innerHTML = `
      <div class="premium-modal" style="text-align: center;">
        <div style="width: 72px; height: 72px; border-radius: 50%; background: var(--secondary-fixed); color: var(--on-secondary-fixed); display: inline-flex; align-items: center; justify-content: center; margin-bottom: 8px;">
          <span class="material-symbols-outlined" style="font-size: 40px; color: var(--secondary);">lock</span>
        </div>
        <h3 class="text-headline-md" style="color: var(--primary); font-weight: 700;">Recurso Premium</h3>
        <p class="text-body-md text-on-surface-variant">${message || 'Este recurso está disponível apenas para assinantes do plano Premium.'}</p>
        <div style="display: flex; flex-direction: column; gap: 12px; margin-top: 10px; width: 100%;">
          <button class="btn btn--primary" id="btn-modal-upgrade" style="width: 100%; padding: 12px; font-weight: bold;">
            Fazer Upgrade para Premium
          </button>
          <button class="btn btn--outline" id="btn-modal-cancel" style="width: 100%; padding: 12px;">
            Cancelar
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modalOverlay);

    document.getElementById('btn-modal-upgrade').addEventListener('click', () => {
      modalOverlay.remove();
      triggerPremiumUpgrade();
    });

    document.getElementById('btn-modal-cancel').addEventListener('click', () => {
      modalOverlay.remove();
    });
  }

  // ── Auth Interactions ──────────────────────────────────────
  function initLoginInteractions() {
    const loginForm = document.getElementById('login-form');
    const toggleAuthModeBtn = document.getElementById('toggle-auth-mode');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const nameFieldGroup = document.getElementById('name-field-group');
    const submitBtnText = document.getElementById('submit-btn-text');
    
    if (!loginForm) return;

    let isSignUp = false;

    if (toggleAuthModeBtn) {
      toggleAuthModeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isSignUp = !isSignUp;
        if (isSignUp) {
          authTitle.textContent = 'Criar Conta';
          authSubtitle.textContent = 'Cadastre-se no FormulaPass para começar';
          nameFieldGroup.style.display = 'flex';
          nameFieldGroup.querySelector('input').setAttribute('required', 'true');
          submitBtnText.textContent = 'Criar Conta';
          toggleAuthModeBtn.textContent = 'Já tem uma conta? Entrar';
        } else {
          authTitle.textContent = 'Bem-vindo de volta';
          authSubtitle.textContent = 'Entre com suas credenciais para continuar';
          nameFieldGroup.style.display = 'none';
          nameFieldGroup.querySelector('input').removeAttribute('required');
          submitBtnText.textContent = 'Entrar';
          toggleAuthModeBtn.textContent = 'Não tem conta? Cadastre-se';
        }
      });
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('login-email').value.trim();
      const senha = document.getElementById('login-password').value.trim();
      const submitButton = loginForm.querySelector('button[type="submit"]');

      if (submitButton) submitButton.disabled = true;

      try {
        let usuario;
        if (isSignUp) {
          const nome = document.getElementById('login-name').value.trim();
          usuario = await FormulaDB.cadastrar(nome, email, senha);
          alert('Cadastro realizado com sucesso! Bem-vindo(a).');
        } else {
          usuario = await FormulaDB.login(email, senha);
        }

        // Store user in localStorage
        localStorage.setItem('usuario', JSON.stringify(usuario));
        APP_DATA.usuario = usuario;

        // Fetch user's history of answers
        const respostas = await FormulaDB.getRespostasUsuario(usuario.id);
        APP_DATA.respostas = respostas;

        // Update header avatar
        const avatarEl = document.getElementById('user-avatar');
        if (avatarEl) {
          avatarEl.textContent = usuario.iniciais || 'FP';
        }

        // Redirect
        const redirectRoute = localStorage.getItem('redirect_after_login') || DEFAULT_ROUTE;
        localStorage.removeItem('redirect_after_login');
        navigate(redirectRoute);

      } catch (err) {
        alert(err.message || 'Erro ao autenticar. Verifique seus dados.');
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    });
  }

  // ── Profile Interactions ───────────────────────────────────
  function initPerfilInteractions() {
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('usuario');
        localStorage.removeItem('redirect_after_login');
        APP_DATA.usuario = null;
        APP_DATA.respostas = null;
        navigate('login');
      });
    }

    const pricingGrid = document.querySelector('.pricing-grid');
    if (pricingGrid) {
      const upgradeBtns = pricingGrid.querySelectorAll('.btn');
      upgradeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const u = APP_DATA.usuario;
          if (u && u.tipo_plano === 'premium') {
            alert('Você já possui o plano Premium ativo!');
            return;
          }
          triggerPremiumUpgrade();
        });
      });
    }
  }

  // ── Dicas/Simulado Interactions ────────────────────────────
  function initDicasInteractions() {
    const upgradeBtn = document.getElementById('btn-dicas-upgrade');
    if (upgradeBtn) {
      upgradeBtn.addEventListener('click', () => {
        triggerPremiumUpgrade();
      });
      return;
    }

    const questions = document.querySelectorAll('.dicas-question-container');
    questions.forEach(qContainer => {
      const qId = qContainer.dataset.qId;
      const correctLetra = qContainer.dataset.correctLetra;
      const optionBtns = qContainer.querySelectorAll('.option-btn');
      const resultBadge = qContainer.querySelector('.result-badge');
      const gabaritoText = qContainer.querySelector('.gabarito-text');

      let submitted = false;

      optionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          if (submitted) return;
          submitted = true;

          const selectedLetra = btn.dataset.letra;
          const acertou = selectedLetra === correctLetra;

          // Highlight options
          optionBtns.forEach(opt => {
            const l = opt.dataset.letra;
            if (l === correctLetra) {
              opt.style.backgroundColor = 'var(--success-bg)';
              opt.style.color = 'var(--success-text)';
              opt.style.borderColor = 'var(--success-border)';
            } else if (l === selectedLetra) {
              opt.style.backgroundColor = '#ffebee';
              opt.style.color = '#c62828';
              opt.style.borderColor = '#ef5350';
            }
          });

          // Show feedback badge
          if (resultBadge) {
            resultBadge.classList.remove('hidden');
            if (acertou) {
              resultBadge.textContent = 'Correto!';
              resultBadge.style.color = 'var(--success-text)';
            } else {
              resultBadge.textContent = 'Incorreto!';
              resultBadge.style.color = 'var(--error)';
            }
          }

          // Show gabarito
          if (gabaritoText) {
            gabaritoText.classList.remove('hidden');
          }

          // Save answer to database
          const usuarioId = APP_DATA.usuario ? APP_DATA.usuario.id : 1;
          FormulaDB.salvarResposta(usuarioId, qId, acertou).then(() => {
            if (!APP_DATA.respostas) APP_DATA.respostas = [];
            const existingIdx = APP_DATA.respostas.findIndex(r => r.questao_id === qId);
            if (existingIdx > -1) {
              APP_DATA.respostas[existingIdx].acertou = acertou;
            } else {
              APP_DATA.respostas.push({ questao_id: qId, acertou });
            }
          }).catch(err => {
            console.error("Falha ao salvar resposta:", err);
          });
        });
      });
    });
  }

  // ── Engenharia Interactions ────────────────────────────────
  let activeEngBanca = 'FGV';
  let activeEngSubject = 'estruturas';

  function initEngenhariaInteractions() {
    const bancaContainer = document.getElementById('eng-banca-select');
    const subjectContainer = document.getElementById('eng-subject-select');
    const displayContainer = document.getElementById('eng-formula-display');

    if (!bancaContainer || !subjectContainer || !displayContainer) return;

    const bancaBtns = bancaContainer.querySelectorAll('.banca-card');
    const subjectBtns = subjectContainer.querySelectorAll('.eng-subject-card');

    function renderFormulaDisplay() {
      const subjectData = APP_DATA.engenharia.assuntos.find(s => s.id === activeEngSubject);
      if (!subjectData) {
        displayContainer.innerHTML = '<p class="text-on-surface-variant">Selecione um assunto válido.</p>';
        return;
      }

      const isFree = APP_DATA.usuario && APP_DATA.usuario.tipo_plano === 'free';

      displayContainer.innerHTML = `
        <div class="formula-display-container">
          <div class="section-header" style="margin-bottom: var(--sp-base);">
            <h4 class="text-headline-md text-primary" style="font-size:20px;">
              Fórmulas de ${subjectData.nome} para a banca ${activeEngBanca}
            </h4>
            <span class="text-label-sm text-on-surface-variant uppercase">Clique na fórmula para detalhes</span>
          </div>
          <div class="space-y-md" style="display:flex; flex-direction:column; gap:16px;">
            ${subjectData.formulas.map((f, idx) => {
              const locked = isFree && idx > 0;
              return `
                <div class="eng-formula-card card ${locked ? 'locked-formula-card' : 'card--pressable'}" data-formula-idx="${idx}" data-locked="${locked}">
                  <div class="flex justify-between items-start mb-sm flex-wrap gap-xs">
                    <h5 class="text-label-md font-bold text-primary" style="font-size:16px; display:flex; align-items:center; gap:6px;">
                      ${f.nome}
                      ${locked ? '<span class="material-symbols-outlined" style="font-size:16px; color:var(--secondary);">lock</span>' : ''}
                    </h5>
                    <div style="display:flex; gap:6px; align-items:center;">
                      ${locked ? '<span class="locked-badge-indicator">Premium</span>' : '<span class="topic-badge" style="background:var(--primary-fixed); color:var(--on-primary-fixed); font-size:11px; padding:2px 8px; border-radius:var(--radius-full);">Engenharia</span>'}
                      <span class="material-symbols-outlined" style="font-size:16px; color:var(--outline);">chevron_right</span>
                    </div>
                  </div>
                  <p class="text-body-md text-on-surface-variant mb-sm" style="font-size:14px;">${f.descricao}</p>
                  <div class="eng-equation-box">
                    ${f.equacao}
                  </div>
                  <div class="eng-tip-box">
                    <span class="material-symbols-outlined eng-tip-box__icon">lightbulb</span>
                    <div>
                      <strong>Dica para ${activeEngBanca}:</strong> ${f.bancaDica}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      // Setup click events on formula cards to navigate to detail
      const formulaCards = displayContainer.querySelectorAll('.eng-formula-card');
      formulaCards.forEach(card => {
        card.addEventListener('click', () => {
          const formulaIndex = parseInt(card.dataset.formulaIdx, 10);
          const isLocked = card.dataset.locked === 'true';
          if (isLocked) {
            showUpgradePromptModal('Desbloqueie todas as fórmulas de engenharia assinando o plano Premium.');
          } else {
            navigateToFormulaDetail(activeEngSubject, formulaIndex, activeEngBanca);
          }
        });
      });
    }

    // Capture initial selection states
    const initialSelectedBancaBtn = bancaContainer.querySelector('.banca-card--selected');
    if (initialSelectedBancaBtn) {
      activeEngBanca = initialSelectedBancaBtn.dataset.banca;
    }
    const initialSelectedSubjectBtn = subjectContainer.querySelector('.eng-subject-card--selected');
    if (initialSelectedSubjectBtn) {
      activeEngSubject = initialSelectedSubjectBtn.dataset.subject;
    }

    renderFormulaDisplay();

    bancaBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        bancaBtns.forEach(b => b.classList.remove('banca-card--selected'));
        btn.classList.add('banca-card--selected');
        activeEngBanca = btn.dataset.banca;
        renderFormulaDisplay();
      });
    });

    subjectBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        subjectBtns.forEach(s => s.classList.remove('eng-subject-card--selected'));
        btn.classList.add('eng-subject-card--selected');
        activeEngSubject = btn.dataset.subject;
        renderFormulaDisplay();
      });
    });
  }

  function navigateToFormulaDetail(subjectId, formulaIndex, banca) {
    const mainEl = document.getElementById('app-main');
    if (!mainEl) return;

    // Render detailed page HTML
    mainEl.innerHTML = renderFormulaDetalhe(subjectId, formulaIndex, banca);

    // Initialize detailed page interactions
    initFormulaDetalheInteractions(subjectId, formulaIndex, banca);
  }

  function initFormulaDetalheInteractions(subjectId, formulaIndex, banca) {
    // Back button
    const backBtn = document.getElementById('btn-back-to-eng');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        const mainEl = document.getElementById('app-main');
        if (mainEl) {
          mainEl.innerHTML = renderEngenharia();
          initEngenhariaInteractions();
        }
      });
    }

    // Upgrade banner click
    const detailUpgradeBtn = document.getElementById('btn-detail-upgrade');
    if (detailUpgradeBtn) {
      detailUpgradeBtn.addEventListener('click', () => {
        triggerPremiumUpgrade();
      });
    }

    // Question resolution interaction
    const questions = document.querySelectorAll('.question-container');
    questions.forEach(qContainer => {
      const qId = qContainer.dataset.qId;
      const correctLetra = qContainer.dataset.correctLetra;
      const optionCards = qContainer.querySelectorAll('.option-card');
      const submitBtn = qContainer.querySelector('.btn-submit-question');
      const resultBadge = qContainer.querySelector('.result-badge');
      const explanation = document.getElementById(`explanation-${qId}`);

      let selectedLetra = null;
      let submitted = false;

      optionCards.forEach(option => {
        option.addEventListener('click', () => {
          if (submitted) return;

          // Deselect all
          optionCards.forEach(o => o.classList.remove('option-card--selected'));

          // Select this one
          option.classList.add('option-card--selected');
          selectedLetra = option.dataset.letra;

          // Enable submit
          if (submitBtn) {
            submitBtn.removeAttribute('disabled');
          }
        });
      });

      if (submitBtn) {
        submitBtn.addEventListener('click', () => {
          if (!selectedLetra || submitted) return;

          submitted = true;
          submitBtn.setAttribute('disabled', 'true');

          const acertou = selectedLetra === correctLetra;

          // Highlight correct and incorrect options
          optionCards.forEach(option => {
            const l = option.dataset.letra;
            if (l === correctLetra) {
              option.classList.remove('option-card--selected');
              option.classList.add('option-card--correct');
            } else if (l === selectedLetra) {
              option.classList.remove('option-card--selected');
              option.classList.add('option-card--incorrect');
            }
          });

          // Show feedback badge
          if (resultBadge) {
            resultBadge.classList.remove('hidden');
            if (acertou) {
              resultBadge.textContent = 'Correto!';
              resultBadge.style.color = 'var(--success-text)';
            } else {
              resultBadge.textContent = `Incorreto (Gabarito: ${correctLetra})`;
              resultBadge.style.color = 'var(--error)';
            }
          }

          // Show explanation
          if (explanation) {
            explanation.classList.remove('hidden');
          }

          // Save answer to database
          const usuarioId = APP_DATA.usuario ? APP_DATA.usuario.id : 1;
          FormulaDB.salvarResposta(usuarioId, qId, acertou).then(() => {
            if (!APP_DATA.respostas) APP_DATA.respostas = [];
            const existingIdx = APP_DATA.respostas.findIndex(r => r.questao_id === qId);
            if (existingIdx > -1) {
              APP_DATA.respostas[existingIdx].acertou = acertou;
            } else {
              APP_DATA.respostas.push({ questao_id: qId, acertou });
            }
          }).catch(err => {
            console.error("Falha ao salvar resposta no banco:", err);
          });
        });
      }
    });
  }




  function initCardPressEffect() {
    const pressable = document.querySelectorAll('.card--pressable, .banca-card, .formula-item');
    pressable.forEach(el => {
      el.addEventListener('mousedown', () => {
        el.style.transform = 'scale(0.97)';
        el.style.transition = 'transform 100ms ease';
      });
      el.addEventListener('mouseup', () => {
        el.style.transform = 'scale(1)';
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = 'scale(1)';
      });
      // Touch support
      el.addEventListener('touchstart', () => {
        el.style.transform = 'scale(0.97)';
        el.style.transition = 'transform 100ms ease';
      }, { passive: true });
      el.addEventListener('touchend', () => {
        el.style.transform = 'scale(1)';
      }, { passive: true });
    });
  }

  // ── Event Listeners ────────────────────────────────────────
  // Nav clicks
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const route = item.dataset.route;
      navigate(route);
    });
  });

  // Hash change (back/forward)
  window.addEventListener('hashchange', () => {
    navigate(getRouteFromHash());
  });

  // ── Init ───────────────────────────────────────────────────
  navigate(getRouteFromHash());

})();
