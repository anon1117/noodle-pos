import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// connect db
const pool = await mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "noodle",
  password: process.env.DB_PASSWORD || "noodlepass",
  database: process.env.DB_NAME || "noodle_pos",
});

// สร้างออเดอร์
app.post("/orders", async (req, res) => {
  const { table_id, items } = req.body;
  const [result] = await pool.query(
    "INSERT INTO orders (table_id, status) VALUES (?, 'pending')",
    [table_id]
  );
  const orderId = result.insertId;

  for (let item of items) {
    await pool.query(
      "INSERT INTO order_items (order_id, product_id, qty) VALUES (?, ?, ?)",
      [orderId, item.product_id, item.qty]
    );
  }

  res.json({ success: true, orderId });
});

// ดึงออเดอร์ทั้งหมด
app.get("/orders", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM orders ORDER BY id DESC");
  res.json(rows);
});

app.listen(5000, () => console.log("Backend running on port 5000"));
