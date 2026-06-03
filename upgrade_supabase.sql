-- ============================================================
-- SQL Script: Atualização de Banco para Autenticação e Respostas
-- Cole este script diretamente no 'SQL Editor' do Supabase para atualizar seu banco existente
-- ============================================================

-- 1. Adicionar novas colunas na tabela de usuarios
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS email VARCHAR(100) UNIQUE;
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS senha VARCHAR(100);
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS tipo_plano VARCHAR(20) DEFAULT 'free';

-- 2. Atualizar o usuário padrão Thiago
UPDATE public.usuarios 
SET email = 'thiago@formulapass.com', 
    senha = '123', 
    tipo_plano = 'premium'
WHERE nome = 'Thiago';

-- 3. Criar tabela de respostas de usuários
CREATE TABLE IF NOT EXISTS public.respostas_usuarios (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES public.usuarios(id) ON DELETE CASCADE,
    questao_id VARCHAR(100) NOT NULL,
    acertou BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_usuario_questao UNIQUE (usuario_id, questao_id)
);

-- 4. Ajustar permissões e desabilitar RLS (Row Level Security) para permitir leitura/escrita da Anon Key
ALTER TABLE public.respostas_usuarios DISABLE ROW LEVEL SECURITY;
GRANT ALL ON public.respostas_usuarios TO anon;
GRANT ALL ON public.respostas_usuarios TO authenticated;
