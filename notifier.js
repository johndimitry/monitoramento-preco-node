const nodemailer = require("nodemailer");
require("dotenv").config();

// =====================
// CONFIGURAÇÃO EMAIL (Gmail)
// =====================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Senha de App do Google
  },
});

// =====================
// CONFIGURAÇÃO TELEGRAM
// =====================
let telegramBot = null;

function getTelegramBot() {
  if (!telegramBot && process.env.TELEGRAM_TOKEN) {
    try {
      const TelegramBot = require("node-telegram-bot-api");
      telegramBot = new TelegramBot(process.env.TELEGRAM_TOKEN, { polling: false });
      console.log("✅ Telegram Bot inicializado");
    } catch (err) {
      console.warn("⚠️ Telegram não disponível:", err.message);
    }
  }
  return telegramBot;
}

// =====================
// ENVIAR EMAIL
// =====================
async function enviarEmail({ destinatario, produto, precoAtual, precoAlvo }) {
  const desconto = (((precoAlvo - precoAtual) / precoAlvo) * 100).toFixed(1);
  const economia = (precoAlvo - precoAtual).toFixed(2).replace(".", ",");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Segoe UI', sans-serif; background: #f5f5f5; margin: 0; padding: 0; }
        .container { max-width: 560px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
        .header { background: #0f0f0f; padding: 32px; text-align: center; }
        .header h1 { color: white; font-size: 22px; margin: 0; letter-spacing: 2px; }
        .badge { background: #22c55e; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; display: inline-block; margin-top: 8px; }
        .body { padding: 32px; }
        .produto-nome { font-size: 18px; font-weight: 600; color: #111; margin-bottom: 20px; line-height: 1.4; }
        .precos { display: flex; gap: 16px; margin-bottom: 24px; }
        .preco-box { flex: 1; padding: 16px; border-radius: 8px; text-align: center; }
        .preco-box.atual { background: #dcfce7; border: 2px solid #22c55e; }
        .preco-box.alvo { background: #f3f4f6; border: 2px solid #e5e7eb; }
        .preco-label { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #666; }
        .preco-valor { font-size: 24px; font-weight: 700; color: #111; margin-top: 4px; }
        .preco-box.atual .preco-valor { color: #16a34a; }
        .economia { background: #fef9c3; border-left: 4px solid #eab308; padding: 12px 16px; border-radius: 0 8px 8px 0; margin-bottom: 24px; font-size: 14px; }
        .btn { display: block; text-align: center; background: #0f0f0f; color: white; text-decoration: none; padding: 14px 24px; border-radius: 8px; font-weight: 600; letter-spacing: 1px; margin-bottom: 24px; }
        .footer { background: #f9fafb; padding: 20px 32px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #f0f0f0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💰 PRICE MONITOR</h1>
          <span class="badge">ALERTA DE PREÇO</span>
        </div>
        <div class="body">
          <p style="color:#666; font-size:14px; margin-bottom:12px;">O produto que você está monitorando atingiu o preço alvo!</p>
          <div class="produto-nome">${produto.nome}</div>
          <div class="precos">
            <div class="preco-box atual">
              <div class="preco-label">Preço Atual</div>
              <div class="preco-valor">R$ ${Number(precoAtual).toFixed(2).replace(".", ",")}</div>
            </div>
            <div class="preco-box alvo">
              <div class="preco-label">Seu Alvo</div>
              <div class="preco-valor">R$ ${Number(precoAlvo).toFixed(2).replace(".", ",")}</div>
            </div>
          </div>
          <div class="economia">
            🎉 Você economiza <strong>R$ ${economia}</strong> (${desconto}% abaixo do seu alvo!)
          </div>
          <a href="${produto.url}" class="btn">Ver produto agora →</a>
          <p style="font-size:12px; color:#9ca3af; text-align:center;">
            Os preços podem variar. Acesse o link para confirmar o valor atual.
          </p>
        </div>
        <div class="footer">
          Price Monitor • Você recebeu este email porque cadastrou um alerta de preço.
        </div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"Price Monitor 📊" <${process.env.EMAIL_USER}>`,
    to: destinatario,
    subject: `🔥 Alerta! "${produto.nome.substring(0, 50)}..." está por R$ ${Number(precoAtual).toFixed(2).replace(".", ",")}`,
    html,
  });

  console.log(`📧 Email enviado para ${destinatario}`);
}

// =====================
// ENVIAR TELEGRAM
// =====================
async function enviarTelegram({ chatId, produto, precoAtual, precoAlvo }) {
  const bot = getTelegramBot();
  if (!bot || !chatId) {
    console.warn("⚠️ Telegram não configurado ou chat_id ausente.");
    return;
  }

  const economia = (precoAlvo - precoAtual).toFixed(2).replace(".", ",");
  const desconto = (((precoAlvo - precoAtual) / precoAlvo) * 100).toFixed(1);

  const mensagem = `
💰 *ALERTA DE PREÇO — Price Monitor*

📦 *${produto.nome.substring(0, 100)}*

✅ Preço atual: *R$ ${Number(precoAtual).toFixed(2).replace(".", ",")}*
🎯 Seu alvo: R$ ${Number(precoAlvo).toFixed(2).replace(".", ",")}
💸 Economia: *R$ ${economia} (${desconto}% abaixo do alvo!)*

🛒 [Ver produto agora](${produto.url})

_Os preços podem variar. Confira o link para o valor atual._
  `.trim();

  await bot.sendMessage(chatId, mensagem, {
    parse_mode: "Markdown",
    disable_web_page_preview: false,
  });

  console.log(`📱 Telegram enviado para chat_id ${chatId}`);
}

// =====================
// NOTIFICAR (decide o canal)
// =====================
async function notificar({ usuario, produto, precoAtual }) {
  const erros = [];

  if (usuario.notif_email) {
    try {
      await enviarEmail({
        destinatario: usuario.email,
        produto,
        precoAtual,
        precoAlvo: produto.preco_alvo,
      });
    } catch (err) {
      erros.push(`Email: ${err.message}`);
      console.error("❌ Erro ao enviar email:", err.message);
    }
  }

  if (usuario.notif_telegram && usuario.telegram_chat_id) {
    try {
      await enviarTelegram({
        chatId: usuario.telegram_chat_id,
        produto,
        precoAtual,
        precoAlvo: produto.preco_alvo,
      });
    } catch (err) {
      erros.push(`Telegram: ${err.message}`);
      console.error("❌ Erro ao enviar Telegram:", err.message);
    }
  }

  if (erros.length > 0) {
    throw new Error(erros.join(" | "));
  }
}

module.exports = { notificar, enviarEmail, enviarTelegram };