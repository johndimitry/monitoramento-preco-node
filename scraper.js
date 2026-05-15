const axios = require("axios");
const cheerio = require("cheerio");

// Headers para simular um navegador real e evitar bloqueio
const headers = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
  "Accept-Encoding": "gzip, deflate, br",
  Connection: "keep-alive",
};

// =====================
// Detecta qual loja é a URL
// =====================
function detectarLoja(url) {
  if (url.includes("amazon.com.br") || url.includes("amazon.com")) return "Amazon";
  if (url.includes("mercadolivre.com.br")) return "Mercado Livre";
  if (url.includes("magazineluiza.com.br") || url.includes("magalu.com")) return "Magazine Luiza";
  if (url.includes("americanas.com.br")) return "Americanas";
  if (url.includes("casasbahia.com.br")) return "Casas Bahia";
  return "Outro";
}

// =====================
// Extrai preço de texto
// Ex: "R$ 1.299,90" → 1299.90
// =====================
function extrairPreco(texto) {
  if (!texto) return null;
  // Remove tudo que não seja número, vírgula ou ponto
  const limpo = texto.replace(/[^\d.,]/g, "");
  // Formato brasileiro: 1.299,90
  const match = limpo.match(/(\d{1,3}(?:\.\d{3})*(?:,\d{2})?)/);
  if (!match) return null;
  const valor = parseFloat(match[0].replace(/\./g, "").replace(",", "."));
  return isNaN(valor) ? null : valor;
}

// =====================
// Scraper para Amazon
// =====================
async function scrapeAmazon($, url) {
  // Amazon tem vários seletores possíveis dependendo da região
  const seletoresPreco = [
    ".a-price .a-offscreen",
    "#priceblock_ourprice",
    "#priceblock_dealprice",
    ".a-price-whole",
    "#apex_offerDisplay_desktop .a-price .a-offscreen",
  ];

  let precoTexto = null;
  for (const seletor of seletoresPreco) {
    precoTexto = $(seletor).first().text().trim();
    if (precoTexto) break;
  }

  const nome =
    $("#productTitle").text().trim() ||
    $("h1.a-size-large").text().trim() ||
    "Produto Amazon";

  const imagem =
    $("#landingImage").attr("src") ||
    $("#imgBlkFront").attr("src") ||
    null;

  return {
    nome: nome.substring(0, 255),
    preco: extrairPreco(precoTexto),
    imagem,
    loja: "Amazon",
  };
}

// =====================
// Scraper para Mercado Livre
// =====================
async function scrapeMercadoLivre($, url) {
  const seletoresPreco = [
    ".andes-money-amount__fraction",
    ".price-tag-fraction",
    ".ui-pdp-price__second-line .andes-money-amount__fraction",
  ];

  let precoTexto = null;
  for (const seletor of seletoresPreco) {
    precoTexto = $(seletor).first().text().trim();
    if (precoTexto) break;
  }

  // Pega centavos se existir
  const centavos = $(".andes-money-amount__cents").first().text().trim();
  const precoCompleto = precoTexto
    ? `${precoTexto},${centavos || "00"}`
    : null;

  const nome =
    $(".ui-pdp-title").text().trim() ||
    $("h1.ui-pdp-title").text().trim() ||
    "Produto Mercado Livre";

  const imagem =
    $(".ui-pdp-gallery__figure img").first().attr("src") ||
    $("figure.ui-pdp-gallery__figure img").attr("data-src") ||
    null;

  return {
    nome: nome.substring(0, 255),
    preco: extrairPreco(precoCompleto),
    imagem,
    loja: "Mercado Livre",
  };
}

// =====================
// Scraper para Magazine Luiza
// =====================
async function scrapeMagalu($, url) {
  const precoTexto =
    $('[data-testid="price-value"]').first().text().trim() ||
    $(".sc-dcJsrY").first().text().trim() ||
    $('[class*="price"]').first().text().trim();

  const nome =
    $("h1").first().text().trim() ||
    $('[data-testid="heading-product-title"]').text().trim() ||
    "Produto Magazine Luiza";

  const imagem = $('[data-testid="image-selected-thumbnail"]').attr("src") || null;

  return {
    nome: nome.substring(0, 255),
    preco: extrairPreco(precoTexto),
    imagem,
    loja: "Magazine Luiza",
  };
}

// =====================
// Scraper genérico (fallback)
// Tenta vários padrões comuns de e-commerce
// =====================
async function scrapeGenerico($, url) {
  // Tenta encontrar preço por padrões comuns
  const seletoresPreco = [
    '[class*="price"]',
    '[class*="preco"]',
    '[class*="valor"]',
    '[itemprop="price"]',
    '[data-price]',
    ".product-price",
    ".offer-price",
    "#price",
  ];

  let precoTexto = null;
  for (const seletor of seletoresPreco) {
    const texto = $(seletor).first().text().trim();
    if (texto && texto.includes("R$")) {
      precoTexto = texto;
      break;
    }
    // Tenta atributo
    const attrPrice = $(seletor).first().attr("data-price") ||
                      $(seletor).first().attr("content");
    if (attrPrice) {
      precoTexto = attrPrice;
      break;
    }
  }

  const nome =
    $("h1").first().text().trim() ||
    $('[itemprop="name"]').text().trim() ||
    $("title").text().trim() ||
    "Produto";

  const imagem =
    $('[itemprop="image"]').attr("src") ||
    $(".product-image img").attr("src") ||
    null;

  return {
    nome: nome.substring(0, 255),
    preco: extrairPreco(precoTexto),
    imagem,
    loja: detectarLoja(url),
  };
}

// =====================
// FUNÇÃO PRINCIPAL
// =====================
async function scrapePreco(url) {
  try {
    const response = await axios.get(url, {
      headers,
      timeout: 15000,
      maxRedirects: 5,
    });

    const $ = cheerio.load(response.data);
    const loja = detectarLoja(url);

    let resultado;

    switch (loja) {
      case "Amazon":
        resultado = await scrapeAmazon($, url);
        break;
      case "Mercado Livre":
        resultado = await scrapeMercadoLivre($, url);
        break;
      case "Magazine Luiza":
        resultado = await scrapeMagalu($, url);
        break;
      default:
        resultado = await scrapeGenerico($, url);
    }

    console.log(`🔍 Scraped [${resultado.loja}]: ${resultado.nome} → R$ ${resultado.preco}`);
    return resultado;

  } catch (err) {
    console.error(`❌ Erro ao scrape ${url}:`, err.message);
    return null;
  }
}

module.exports = { scrapePreco, detectarLoja };