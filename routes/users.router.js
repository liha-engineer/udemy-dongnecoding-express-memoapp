import express from "express";
import path from "path";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import fs from "fs";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import dotenv from "dotenv";
import ensureDataFileExists from "../middlewares/ensureFile.middleware.js";

dotenv.config();

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, "..", "data", "users.json");
router.use(ensureDataFileExists("data/users.json"));

router.get("/login", (req, res) => {
  res.render("users/login");
});

router.post("/login", (req, res) => {
  const { username, password } = req.body;
  const users = JSON.parse(fs.readFileSync(DATA_FILE));
  const user = users.find((u) => u.username === username);

  if (user && bcrypt.compareSync(password, user.password)) {
    const accessToken = jwt.sign(
      {
        userId: user.id,
      },
      process.env.JWT_SECRET_KEY,
    );
    res.cookie("token", accessToken, {httpOnly : true}).redirect("/memos")
  } else {
    res.render("users/login", {
      error: "Invalid ID or password",
    });
  }
});

router.get("/register", (req, res) => {
  res.render("users/register");
});

router.post("/register", (req, res) => {
  const { username, password } = req.body;
  const users = JSON.parse(fs.readFileSync(DATA_FILE));
  const existingUser = users.find((u) => u.username === username);
  if (existingUser) {
    return res.render("users/register", { error: "User already exists" });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const newUser = {
    id: uuidv4(),
    username,
    password: hashedPassword,
  };

  users.push(newUser);
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
  res.redirect("login");
});

router.post("/logout", (req, res) => {
    res.clearCookie("token").redirect("login")

})

export default router;
