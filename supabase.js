// ============================================================
// FormulaPass — Supabase Client & Fallback Interface
// ============================================================

const SUPABASE_CONFIG = {
  url: "https://akjoosppmyvidydzqhte.supabase.co", // Preencha com a URL do seu projeto Supabase (ex: https://xxxx.supabase.co)
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFram9vc3BwbXl2aWR5ZHpxaHRlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0NzI3NDMsImV4cCI6MjA5NjA0ODc0M30.60PGbZoBvvxk1E8jZjNLdv_y1hoACNC-T7x3ye2bNxM" // Preencha com a Anon Key do seu projeto Supabase
};

let supabaseClient = null;

// Verifica se a biblioteca do Supabase foi carregada via CDN e se as chaves foram preenchidas
if (typeof supabase !== 'undefined' && SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
  try {
    supabaseClient = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
    console.log("⚡ Supabase inicializado com sucesso!");
  } catch (error) {
    console.error("❌ Falha ao inicializar o Supabase:", error);
  }
} else {
  console.log("ℹ️ Supabase não configurado ou CDN indisponível. Usando dados locais de data.js como fallback.");
}

const FormulaDB = {
  /**
   * Obtém os dados de perfil do usuário.
   */
  async getUsuario(usuarioId) {
    if (!supabaseClient) return APP_DATA.usuario;
    try {
      let query = supabaseClient.from('usuarios').select('*');
      if (usuarioId) {
        query = query.eq('id', usuarioId);
      }
      const { data, error } = await query.limit(1).single();
      if (error) throw error;
      return data;
    } catch (e) {
      console.warn("⚠️ Falha ao buscar usuário no Supabase. Usando dados locais:", e);
      return APP_DATA.usuario;
    }
  },

  /**
   * Obtém a lista de citações motivacionais.
   */
  async getCitacoes() {
    if (!supabaseClient) return APP_DATA.citacoes;
    try {
      const { data, error } = await supabaseClient
        .from('citacoes')
        .select('*');
      if (error) throw error;
      return data && data.length ? data : APP_DATA.citacoes;
    } catch (e) {
      console.warn("⚠️ Falha ao buscar citações no Supabase. Usando dados locais:", e);
      return APP_DATA.citacoes;
    }
  },

  /**
   * Obtém os insights e estatísticas por banca.
   */
  async getEstatisticas() {
    if (!supabaseClient) return APP_DATA.estatisticas;
    try {
      const { data, error } = await supabaseClient
        .from('estatisticas')
        .select('*')
        .limit(1)
        .single();
      if (error) throw error;
      return data;
    } catch (e) {
      console.warn("⚠️ Falha ao buscar estatísticas no Supabase. Usando dados locais:", e);
      return APP_DATA.estatisticas;
    }
  },

  /**
   * Obtém o banco de questões reais de simulados.
   */
  async getBancoQuestoes() {
    if (!supabaseClient) return APP_DATA.bancoQuestoes;
    try {
      const { data, error } = await supabaseClient
        .from('questoes')
        .select('*');
      if (error) throw error;
      return data && data.length ? data : APP_DATA.bancoQuestoes;
    } catch (e) {
      console.warn("⚠️ Falha ao buscar banco de questões no Supabase. Usando dados locais:", e);
      return APP_DATA.bancoQuestoes;
    }
  },

  /**
   * Obtém os dados de assuntos e fórmulas de Engenharia.
   */
  async getEngenharia() {
    if (!supabaseClient) return APP_DATA.engenharia;
    try {
      const { data, error } = await supabaseClient
        .from('engenharia')
        .select('*')
        .limit(1)
        .single();
      if (error) throw error;
      return data;
    } catch (e) {
      console.warn("⚠️ Falha ao buscar dados de engenharia no Supabase. Usando dados locais:", e);
      return APP_DATA.engenharia;
    }
  },

  /**
   * Realiza login do usuário com email e senha.
   */
  async login(email, senha) {
    if (!supabaseClient) {
      if (email === 'thiago@formulapass.com' && senha === '123') {
        return {
          id: 1,
          nome: "Thiago",
          iniciais: "TH",
          metaDiaria: 25,
          progressoSemanal: 68,
          moduloAtual: { titulo: "Engenharia Civil — Obras Hídricas", progresso: 58, proximaFormula: "Equação de Bernoulli" },
          email: "thiago@formulapass.com",
          senha: "123",
          tipo_plano: "premium"
        };
      }
      throw new Error("Usuário ou senha incorretos (Fallback)");
    }
    try {
      const { data, error } = await supabaseClient
        .from('usuarios')
        .select('*')
        .eq('email', email)
        .eq('senha', senha)
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("Usuário ou senha inválidos.");
      return data;
    } catch (e) {
      console.error("❌ Falha ao realizar login:", e);
      throw e;
    }
  },

  /**
   * Registra um novo usuário no banco com plano gratuito.
   */
  async cadastrar(nome, email, senha) {
    if (!supabaseClient) {
      const novoUsuario = {
        id: Math.floor(Math.random() * 1000) + 100,
        nome,
        iniciais: nome.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
        metaDiaria: 25,
        progressoSemanal: 0,
        moduloAtual: { titulo: "Engenharia Civil", progresso: 0, proximaFormula: "" },
        email,
        senha,
        tipo_plano: 'free'
      };
      return novoUsuario;
    }
    try {
      const iniciais = nome.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) || 'US';
      const { data, error } = await supabaseClient
        .from('usuarios')
        .insert([{
          nome,
          iniciais,
          metaDiaria: 25,
          progressoSemanal: 0,
          moduloAtual: { titulo: "Engenharia Civil", progresso: 0, proximaFormula: "" },
          email,
          senha,
          tipo_plano: 'free'
        }])
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (e) {
      console.error("❌ Falha ao cadastrar usuário:", e);
      throw e;
    }
  },

  /**
   * Atualiza o plano de um usuário.
   */
  async atualizarPlano(usuarioId, novoPlano) {
    if (!supabaseClient) return null;
    try {
      const { data, error } = await supabaseClient
        .from('usuarios')
        .update({ tipo_plano: novoPlano })
        .eq('id', usuarioId)
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (e) {
      console.error("❌ Falha ao atualizar plano:", e);
      throw e;
    }
  },

  /**
   * Salva a resposta de uma questão para o usuário logado.
   */
  async salvarResposta(usuarioId, questaoId, acertou) {
    if (!supabaseClient) {
      const key = `respostas_${usuarioId}`;
      let respostas = JSON.parse(localStorage.getItem(key) || '[]');
      const index = respostas.findIndex(r => r.questao_id === questaoId);
      if (index > -1) {
        respostas[index].acertou = acertou;
      } else {
        respostas.push({ questao_id: questaoId, acertou });
      }
      localStorage.setItem(key, JSON.stringify(respostas));
      return { usuario_id: usuarioId, questao_id: questaoId, acertou };
    }
    try {
      const { data, error } = await supabaseClient
        .from('respostas_usuarios')
        .upsert(
          { usuario_id: usuarioId, questao_id: questaoId, acertou: acertou },
          { onConflict: 'usuario_id,questao_id' }
        )
        .select();
      if (error) throw error;
      return data;
    } catch (e) {
      console.error("❌ Falha ao salvar resposta:", e);
      throw e;
    }
  },

  /**
   * Busca as respostas do usuário do banco.
   */
  async getRespostasUsuario(usuarioId) {
    if (!supabaseClient) {
      const key = `respostas_${usuarioId}`;
      return JSON.parse(localStorage.getItem(key) || '[]');
    }
    try {
      const { data, error } = await supabaseClient
        .from('respostas_usuarios')
        .select('*')
        .eq('usuario_id', usuarioId);
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.warn("⚠️ Falha ao buscar respostas do usuário:", e);
      return [];
    }
  }
};
