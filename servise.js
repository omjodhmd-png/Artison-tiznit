const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

// ---------------------
// PostgreSQL Connection
// ---------------------
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "sertiznit",
  password: "Admin123", // 🔴 عوّضها بالباسوورد ديالك من بعد
  port: 5432,
});





// ---------------------
// ROUTES
// ---------------------

// 1. Add Artisan
app.post("/artisans", async (req, res) => {
  try {
    const { name, profession, phone, email, city, rating, description } = req.body;

    const query = `
      INSERT INTO artisans (name, profession, phone, email, city, rating, description)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    const values = [name, profession, phone, email, city, rating, description];

    const result = await pool.query(query, values);

    res.status(201).json({
      message: "Artisan added successfully",
      artisan: result.rows[0],
    });
  } catch (error) {
    console.error("Error adding artisan:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// 2. Get all artisans
app.get("/artisans", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM artisans ORDER BY id ASC;");
    res.json(result.rows);
  } catch (error) {
    console.error("Error fetching artisans:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// 3. Get artisan by ID
app.get("/artisans/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM artisans WHERE id = $1;", [req.params.id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Artisan not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching artisan:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// 4. Update artisan
app.put("/artisans/:id", async (req, res) => {
  try {
    const { name, profession, phone, email, city, rating, description } = req.body;

    const query = `
      UPDATE artisans
      SET 
        name = $1,
        profession = $2,
        phone = $3,
        email = $4,
        city = $5,
        rating = $6,
        description = $7,
        updated_at = NOW()
      WHERE id = $8
      RETURNING *;
    `;

    const values = [name, profession, phone, email, city, rating, description, req.params.id];

    const result = await pool.query(query, values);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Artisan not found" });
    }

    res.json({
      message: "Artisan updated successfully",
      artisan: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating artisan:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// 5. Delete artisan
app.delete("/artisans/:id", async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM artisans WHERE id = $1 RETURNING *;", [
      req.params.id,
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Artisan not found" });
    }

    res.json({ message: "Artisan deleted successfully" });
  } catch (error) {
    console.error("Error deleting artisan:", error);
    res.status(500).json({ error: "Server error" });
  }
});


const createTable = async ()=>{
  const query = `CREATE TABLE  IF NOT EXISTS test(
    id SERIAL PRIMARY KEY,
    name varchar(255)
  
  )`
  await pool.query(query)
}
createTable()

// ---------------------
// SERVER START
// ---------------------
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
