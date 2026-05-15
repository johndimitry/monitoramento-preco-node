CREATE DATABASE IF NOT EXISTS price_monitor;
USE price_monitor;

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  telegram_chat_id VARCHAR(50) DEFAULT NULL,
  notif_email BOOLEAN DEFAULT TRUE,
  notif_telegram BOOLEAN DEFAULT FALSE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de produtos rastreados
CREATE TABLE IF NOT EXISTS produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  nome VARCHAR(255) NOT NULL,
  url TEXT NOT NULL,
  preco_atual DECIMAL(10,2) DEFAULT NULL,
  preco_alvo DECIMAL(10,2) NOT NULL,
  preco_minimo DECIMAL(10,2) DEFAULT NULL,
  preco_maximo DECIMAL(10,2) DEFAULT NULL,
  imagem_url TEXT DEFAULT NULL,
  loja VARCHAR(100) DEFAULT 'Desconhecida',
  ativo BOOLEAN DEFAULT TRUE,
  ultima_verificacao TIMESTAMP NULL DEFAULT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Histórico de preços (para gráficos)
CREATE TABLE IF NOT EXISTS historico_precos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  produto_id INT NOT NULL,
  preco DECIMAL(10,2) NOT NULL,
  capturado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE
);

-- Alertas enviados
CREATE TABLE IF NOT EXISTS alertas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  produto_id INT NOT NULL,
  usuario_id INT NOT NULL,
  preco_na_hora DECIMAL(10,2) NOT NULL,
  canal VARCHAR(50) NOT NULL,  -- 'email' ou 'telegram'
  enviado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- Índices para performance
CREATE INDEX idx_produtos_usuario ON produtos(usuario_id);
CREATE INDEX idx_historico_produto ON historico_precos(produto_id);
CREATE INDEX idx_historico_data ON historico_precos(capturado_em);