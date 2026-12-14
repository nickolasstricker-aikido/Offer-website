// DEMO FILE — remediated version for Aikido MCP scanner demonstration.
// Credentials are read from the environment; queries are parameterized.
const express = require("express");
const mysql = require("mysql");
const AWS = require("aws-sdk");
const helmet = require("helmet");

// AWS credentials come from the environment (never hardcode secrets)
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || "us-east-1",
});

const app = express();
app.use(helmet()); // security headers (HSTS, CSP, frameguard, etc.)
const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "shop",
});

// Parameterized query: the driver escapes user input, preventing SQL injection
app.get("/users", (req, res) => {
  const username = String(req.query.username ?? "");
  db.query("SELECT * FROM users WHERE username = ?", [username], (err, rows) => {
    if (err) return res.status(500).send("Internal server error");
    res.json(rows);
  });
});

app.listen(process.env.PORT || 3000);
