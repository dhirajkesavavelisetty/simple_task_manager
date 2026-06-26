import express from "express";
import cors from "cors";
import sql from "./db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const PORT = process.env.PORT || 5001;
const app=express();
app.use(express.json());

app.use(cors({
  origin: [
    "http://localhost:3000",
    process.env.FRONTEND_URL
  ],
  credentials: true
}));


const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "dev_secret"
    );

    req.userId = decoded.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};


app.post("/auth/register", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const existingUser = await sql`
    SELECT id FROM users WHERE email = ${email}
  `;

  if (existingUser.length > 0) {
    return res.status(400).json({
      error: "User already exists"
    });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await sql`
        INSERT INTO users (email, password_hash)
        VALUES (${email}, ${passwordHash})
        RETURNING id, email
    `;

    res.json({
      message: "User created",
      user: result[0],
    });
  } catch (err) {
    res.status(500).json({ error: "User registration failed" });
  }
});

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    const result = await sql`
      SELECT id, email, password_hash
      FROM users
      WHERE email = ${email}
    `;

    if (result.length === 0) {
      return res.status(400).json({ error: "User not found" });
    }

    const user = result[0];
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return res.status(400).json({ error: "Invalid password" });
    }

    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || "dev_secret",
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
      },
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Login failed",
    });
  }
});

/* app.get("/tasks", (req, res) => {
  res.json(tasks);
});
*/
app.get("/tasks", authMiddleware, async (req, res) => {
  try {
    const tasks = await sql`
      SELECT *
      FROM tasks
      WHERE user_id = ${req.userId}
      ORDER BY created_at DESC
    `;

    res.status(200).json(tasks);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

/* app.post("/tasks", (req, res) => {
    const newTask = {
        id: Date.now(),
        title: req.body.title,
        dueDate: req.body.dueDate,
        dueTime: req.body.dueTime,
        completed: false,
        createdAt: new Date().toISOString(),
        userId: null,
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});
*/
app.post("/tasks", authMiddleware, async (req, res) => {
  try {
    const { title, dueDate, dueTime } = req.body;

    const newTask = await sql`
      INSERT INTO tasks (
        title,
        due_date,
        due_time,
        user_id
      )
      VALUES (
        ${title},
        ${dueDate},
        ${dueTime},
        ${req.userId}
      )
      RETURNING *
    `;

    res.status(201).json(newTask[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

/* app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    return res.status(404).json({
      message: "Task not found",
    });
  }
  tasks.splice(index, 1);
  res.status(200).json({
    message: "Task deleted",
  });
});
*/
app.delete("/tasks/:id", authMiddleware, async (req, res) => {
  try {
    const id = Number(req.params.id);

    const deleted = await sql`
      DELETE FROM tasks
      WHERE id = ${id}
      AND user_id = ${req.userId}
      RETURNING *
    `;

    if (deleted.length === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.status(200).json({
      message: "Task deleted",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

/* app.patch("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find((task) => task.id === id);

  if (!task) {
    return res.status(404).json({
      message: "Task not found",
    });
  }

  if (req.body.completed !== undefined){task.completed = req.body.completed;}
  if (req.body.title !== undefined){task.title = req.body.title;}
  if (req.body.dueDate !== undefined){task.dueDate = req.body.dueDate;}
  if (req.body.dueTime !== undefined){task.dueTime = req.body.dueTime;}

  res.status(200).json(task);
});
*/
app.patch("/tasks/:id", authMiddleware, async (req, res) => {
  try {
    const id = Number(req.params.id);

    const { completed=null, title=null, dueDate=null, dueTime=null } = req.body;

    const updatedTask = await sql`
      UPDATE tasks
      SET
        completed = COALESCE(${completed}, completed),
        title = COALESCE(${title}, title),
        due_date = COALESCE(${dueDate}, due_date),
        due_time = COALESCE(${dueTime}, due_time)
      WHERE id = ${id}
      AND user_id = ${req.userId}
      RETURNING *
    `;

    if (updatedTask.length === 0) {
      return res.status(404).json({
        message: "Task not found or unauthorized",
      });
    }

    res.status(200).json(updatedTask[0]);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database error",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});