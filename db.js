const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "",
  database: process.env.DB_NAME || "price_monitor",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Testa a conexão ao iniciar
pool.getConnection()
  .then((conn) => {
    console.log("✅ MySQL conectado com sucesso!");
    conn.release();
  })
  .catch((err) => {
    console.error("❌ Erro ao conectar no MySQL:", err.message);
    process.exit(1);
  });

module.exports = pool;