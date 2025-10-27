import express from "express";
import bodyParser from "body-parser";
import { swaggerUi, swaggerSpec } from "./swaggerConfig.js";
import db from "./db.js";
import offlineCache from "./offlineCache.js";

const app = express();
app.use(bodyParser.json());

// Setup Swagger route
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Amina
 *     responses:
 *       201:
 *         description: User created successfully
 */
app.post("/users", (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  try {
    const stmt = db.prepare("INSERT INTO users (name) VALUES (?)");
    const result = stmt.run(name);
    res.status(201).json({ id: result.lastInsertRowid, name });
  } catch (err) {
    offlineCache.cacheRequest({ type: "user", payload: req.body });
    console.log("User cached offline");

    res.status(500).json({ message: "Server error" });
  }
});

/**
 * @swagger
 * /progress:
 *   post:
 *     summary: Save user progress
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user_id:
 *                 type: integer
 *               lesson:
 *                 type: string
 *               score:
 *                 type: number
 *             example:
 *               user_id: 1
 *               lesson: Math 1
 *               score: 90
 *     responses:
 *       201:
 *         description: Progress saved
 */
app.post("/progress", (req, res) => {
  const { user_id, lesson, score } = req.body;
  if (!user_id || !lesson || !score)
    return res.status(400).json({ error: "Missing fields" });

  try {
    const stmt = db.prepare(
      "INSERT INTO progress (user_id, lesson, score) VALUES (?, ?, ?)"
    );
    const result = stmt.run(user_id, lesson, score);
    res
      .status(201)
      .json({ id: result.lastInsertRowid, user_id, lesson, score });
  } catch (err) {
    offlineCache.cacheRequest({ type: "progress", payload: req.body });
    console.log("Progress cached offline");

    res.status(500).json({ message: "Server error" });
  }
});

/**
 * @swagger
 * /progress:
 *   get:
 *     summary: Get all user progress
 *     responses:
 *       200:
 *         description: List of progress records
 */
app.get("/progress", (req, res) => {
  const rows = db
    .prepare(
      "SELECT progress.id, users.name, lesson, score FROM progress JOIN users ON progress.user_id = users.id"
    )
    .all();
  res.json(rows);
});

/**
 * @swagger
 * /sync:
 *   post:
 *     summary: Sync cached offline data to the server
 *     description: Pushes all locally cached requests (users or progress) to the database.
 *     responses:
 *       200:
 *         description: Offline cache synced successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "✅ Offline cache synced successfully"
 */

app.post("/sync", (req, res) => {
  const cached = offlineCache.getCachedRequests();
  if (!cached.length)
    return res.json({ message: "No cached requests to sync" });

  for (const entry of cached) {
    if (entry.type === "user") {
      const stmt = db.prepare("INSERT INTO users (name) VALUES (?)");
      stmt.run(entry.payload.name);
    } else if (entry.type === "progress") {
      const { user_id, lesson, score } = entry.payload;
      const stmt = db.prepare(
        "INSERT INTO progress (user_id, lesson, score) VALUES (?, ?, ?)"
      );
      stmt.run(user_id, lesson, score);
    }
  }

  offlineCache.clearCache();
  res.json({ message: "✅ Offline cache synced successfully" });
});

app.listen(3000, () =>
  console.log("✅ Server running on http://localhost:3000")
);
