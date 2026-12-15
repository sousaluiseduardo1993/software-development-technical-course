CREATE DATABASE IF NOT EXISTS mundofitnessdb DEFAULT CHARACTER SET utf8mb4;
USE mundofitnessdb;

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  status_conta ENUM('active','blocked','soft_deleted') NOT NULL DEFAULT 'active',
  status_conta_motivo VARCHAR(255) NULL,
  bloqueada_em DATETIME NULL,
  soft_deleted_em DATETIME NULL,
  purge_agendado_em DATETIME NULL,
  restaurada_em DATETIME NULL,
  email_pendente VARCHAR(160) NULL,
  senha_hash VARCHAR(255) NOT NULL,
  telefone VARCHAR(30) NULL,
  idioma VARCHAR(16) NOT NULL DEFAULT 'pt-BR',
  fuso_horario VARCHAR(64) NOT NULL DEFAULT 'America/Sao_Paulo',
  token_versao INT NOT NULL DEFAULT 0,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_usuarios_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS tokens_redefinicao_senha (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expira_em DATETIME NOT NULL,
  usado TINYINT(1) NOT NULL DEFAULT 0,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_tokens_redefinicao_hash (token_hash),
  INDEX idx_tokens_redefinicao_usuario (usuario_id, usado, expira_em),
  CONSTRAINT fk_tokens_redefinicao_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS tokens_confirmacao_email (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  novo_email VARCHAR(160) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expira_em DATETIME NOT NULL,
  usado TINYINT(1) NOT NULL DEFAULT 0,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_tokens_confirmacao_hash (token_hash),
  INDEX idx_tokens_confirmacao_usuario (usuario_id, usado, expira_em),
  CONSTRAINT fk_tokens_confirmacao_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS sessoes_usuario (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  jti CHAR(36) NOT NULL,
  dispositivo VARCHAR(120) NULL,
  navegador VARCHAR(80) NULL,
  ip VARCHAR(64) NULL,
  user_agent VARCHAR(512) NULL,
  ultimo_acesso DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revogada_em DATETIME NULL,
  motivo_revogacao VARCHAR(100) NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sessoes_usuario_jti (jti),
  INDEX idx_sessoes_usuario (usuario_id, revogada_em, ultimo_acesso),
  CONSTRAINT fk_sessoes_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS auditoria_login (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  dispositivo VARCHAR(120) NULL,
  navegador VARCHAR(80) NULL,
  ip VARCHAR(64) NULL,
  localizacao VARCHAR(120) NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'OK',
  data_login DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_auditoria_login_usuario (usuario_id, data_login),
  CONSTRAINT fk_auditoria_login_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS auditoria_admin (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_usuario_id BIGINT UNSIGNED NOT NULL,
  alvo_usuario_id BIGINT UNSIGNED NULL,
  acao VARCHAR(80) NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'SUCESSO',
  ip VARCHAR(64) NULL,
  user_agent VARCHAR(512) NULL,
  detalhes_json JSON NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_auditoria_admin_admin_data (admin_usuario_id, criado_em),
  INDEX idx_auditoria_admin_alvo_data (alvo_usuario_id, criado_em),
  INDEX idx_auditoria_admin_acao_data (acao, criado_em),
  CONSTRAINT fk_auditoria_admin_admin
    FOREIGN KEY (admin_usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_auditoria_admin_alvo
    FOREIGN KEY (alvo_usuario_id) REFERENCES usuarios(id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS admin_step_up_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admin_usuario_id BIGINT UNSIGNED NOT NULL,
  admin_jti VARCHAR(64) NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expira_em DATETIME NOT NULL,
  revogado_em DATETIME NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_admin_step_up_token_hash (token_hash),
  INDEX idx_admin_step_up_usuario_sessao (admin_usuario_id, admin_jti, expira_em),
  INDEX idx_admin_step_up_expiracao (expira_em),
  CONSTRAINT fk_admin_step_up_usuario
    FOREIGN KEY (admin_usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS habitos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  horario TIME NULL,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_habitos_usuario (usuario_id, criado_em, id),
  INDEX idx_habitos_usuario_ativo (usuario_id, ativo),
  CONSTRAINT fk_habitos_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS treinos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  tipo VARCHAR(120) NOT NULL,
  grupo_muscular VARCHAR(120) NULL,
  duracao_min INT NOT NULL DEFAULT 0,
  data_hora DATETIME NULL,
  observacao TEXT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_treinos_usuario_data (usuario_id, data_hora, id),
  CONSTRAINT fk_treinos_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS refeicoes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  tipo_refeicao VARCHAR(80) NULL,
  descricao TEXT NULL,
  calorias INT NOT NULL DEFAULT 0,
  data_hora DATETIME NULL,
  observacao TEXT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_refeicoes_usuario_data (usuario_id, data_hora, id),
  CONSTRAINT fk_refeicoes_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS hidratacao_diaria (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  data DATE NOT NULL,
  meta_diaria_ml INT NOT NULL DEFAULT 2000,
  consumido_ml INT NOT NULL DEFAULT 0,
  quantidade_ml INT NOT NULL DEFAULT 0,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_hidratacao_diaria_usuario_data (usuario_id, data),
  INDEX idx_hidratacao_diaria_usuario (usuario_id),
  CONSTRAINT fk_hidratacao_diaria_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS hidratacao_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  data_hora DATETIME NOT NULL,
  quantidade_ml INT NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_hidratacao_logs_usuario_data (usuario_id, data_hora),
  CONSTRAINT fk_hidratacao_logs_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS agenda_eventos (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  descricao TEXT NULL,
  data_evento DATE NOT NULL,
  hora_evento TIME NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_agenda_eventos_usuario_data_hora (usuario_id, data_evento, hora_evento, id),
  CONSTRAINT fk_agenda_eventos_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS notificacoes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  categoria VARCHAR(40) NOT NULL DEFAULT 'produto',
  titulo VARCHAR(160) NOT NULL,
  mensagem TEXT NOT NULL,
  tipo VARCHAR(80) NOT NULL,
  origem_modulo VARCHAR(60) NULL,
  origem_id BIGINT UNSIGNED NULL,
  chave_dedupe VARCHAR(191) NULL,
  lida TINYINT(1) NOT NULL DEFAULT 0,
  data_envio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_notificacoes_usuario_envio (usuario_id, data_envio, id),
  INDEX idx_notificacoes_usuario_lida (usuario_id, lida),
  INDEX idx_notificacoes_usuario_categoria (usuario_id, categoria),
  INDEX idx_notificacoes_usuario_tipo (usuario_id, tipo),
  UNIQUE KEY uq_notificacoes_usuario_chave_dedupe (usuario_id, chave_dedupe),
  CONSTRAINT fk_notificacoes_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS conta_planos (
  usuario_id BIGINT UNSIGNED PRIMARY KEY,
  nivel ENUM('free','trial','pro') NOT NULL DEFAULT 'free',
  ciclo ENUM('monthly','yearly') NOT NULL DEFAULT 'monthly',
  status ENUM('active','canceled','past_due') NOT NULL DEFAULT 'active',
  fim_teste DATETIME NULL,
  quota_json JSON NOT NULL,
  uso_json JSON NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_conta_planos_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS conta_preferencias_notificacao (
  usuario_id BIGINT UNSIGNED PRIMARY KEY,
  canais_json JSON NOT NULL,
  categorias_json JSON NOT NULL,
  frequencia ENUM('instant','daily','weekly') NOT NULL DEFAULT 'instant',
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_conta_preferencias_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS conta_seguranca (
  usuario_id BIGINT UNSIGNED PRIMARY KEY,
  possui_2fa TINYINT(1) NOT NULL DEFAULT 0,
  codigos_recuperacao_json JSON NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_conta_seguranca_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS cobranca_perfis (
  usuario_id BIGINT UNSIGNED PRIMARY KEY,
  metodo_pagamento_mascara VARCHAR(120) NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cobranca_perfis_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS cobranca_faturas (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  data_fatura DATE NOT NULL,
  valor_centavos INT NOT NULL DEFAULT 0,
  moeda CHAR(3) NOT NULL DEFAULT 'BRL',
  status ENUM('paid','pending','trial','canceled') NOT NULL DEFAULT 'pending',
  descricao VARCHAR(255) NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_cobranca_faturas_usuario_data (usuario_id, data_fatura),
  CONSTRAINT fk_cobranca_faturas_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;



