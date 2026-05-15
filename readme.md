📊 Price Monitor — Plataforma de Monitoramento de Preços
Sistema completo de rastreamento de preços com alertas automáticos via Email e Telegram.

🗂️ Estrutura de Pastas
price-monitor/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js          # Conexão MySQL
│   │   ├── middlewares/
│   │   │   └── auth.js        # JWT middleware
│   │   ├── routes/
│   │   │   ├── auth.js        # Login / Cadastro
│   │   │   ├── products.js    # CRUD de produtos rastreados
│   │   │   └── alerts.js      # Gerenciar alertas
│   │   ├── services/
│   │   │   ├── scraper.js     # Web scraping (cheerio)
│   │   │   ├── notifier.js    # Email + Telegram
│   │   │   └── scheduler.js   # Cron jobs
│   │   └── server.js          # Entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── index.html             # Dashboard principal
│   ├── login.html
│   ├── cadastro.html
│   ├── produto.html           # Adicionar produto
│   ├── style.css
│   └── script.js
└── banco.sql                  # Schema do banco

🚀 Como rodar
1. Banco de dados
bashmysql -u root -p < banco.sql
2. Backend
bashcd backend
npm install
cp .env.example .env
# Edite o .env com suas credenciais
npm run dev
3. Frontend
Abra o frontend/index.html no navegador (ou use Live Server no VS Code).

⚙️ Variáveis de ambiente (.env)
DB_HOST=localhost
DB_USER=root
DB_PASS=sua_senha
DB_NAME=price_monitor

JWT_SECRET=seu_secret_aqui

EMAIL_USER=seu@gmail.com
EMAIL_PASS=sua_senha_app_gmail

TELEGRAM_TOKEN=token_do_bot
TELEGRAM_CHAT_ID=seu_chat_id

PORT=3000
Como obter o token do Telegram:

Abra o Telegram e procure por @BotFather
Digite /newbot e siga as instruções
Copie o token e cole no .env
Mande uma mensagem pro seu bot e acesse:
https://api.telegram.org/bot<TOKEN>/getUpdates
para pegar o chat_id

Como obter senha de app do Gmail:

Acesse myaccount.google.com
Segurança → Verificação em duas etapas (ative)
Senhas de app → Gerar nova senha
Cole essa senha no EMAIL_PASS do .env


📌 Como usar o sistema

Crie uma conta em cadastro.html
Faça login em login.html
No dashboard, clique em "Adicionar Produto"
Cole a URL do produto (suporte: Amazon, Mercado Livre, genérico)
Defina o preço-alvo (ex: R$ 150,00)
Escolha como quer ser notificado (Email e/ou Telegram)
O sistema verifica os preços automaticamente a cada hora
Quando o preço cair abaixo do alvo, você recebe o alerta!


🛠️ Tecnologias
CamadaTecnologiaBackendNode.js + ExpressBanco de dadosMySQLScrapingAxios + CheerioAutenticaçãoJWT + BcryptCron Jobsnode-cronEmailNodemailer (Gmail)Telegramnode-telegram-bot-apiFrontendHTML + CSS + JS + Bootstrap 5GráficosChart.