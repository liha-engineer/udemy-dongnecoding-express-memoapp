import express from "express";
import path from "path";
import fs, { writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import ensureDataFileExists from "../middlewares/ensureFile.middleware.js";
import authenticateUser from "../middlewares/auth.middleware..js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, "..", "data", "memos.json");
router.use(ensureDataFileExists("data/memos.json"));

router.get("/", (req, res) => {
  const memos = JSON.parse(fs.readFileSync(DATA_FILE));
  const searchQuery = req.query.search;

  let filteredMemos = memos;

  if (searchQuery) {
    filteredMemos = memos.filter(
      (memo) =>
        memo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        memo.content.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }

  const authError = Boolean(req.query.authError) === true;
  res.render("memos/index", { memos: filteredMemos, authError });
});

router.get("/add", (req, res) => {
  res.render("memos/add");
});

router.post("/add", authenticateUser, (req, res) => {
  const { title, content } = req.body;
  const userId = req.userId;
  const memos = JSON.parse(fs.readFileSync(DATA_FILE));

  if (userId) {
    const newMemo = { id: uuidv4(), title, content, userId }
    memos.push(newMemo);
    (fs, writeFileSync(DATA_FILE, JSON.stringify(memos, null, 2)));
    res.status(201).redirect("/memos");
  } else {
    return res.status(403).render("unauthorized");
  }
});

router.get("/edit/:id", authenticateUser, (req, res) => {
  const memos = JSON.parse(fs.readFileSync(DATA_FILE));
  const memoIndex = memos.findIndex((memo) => memo.id === req.params.id);

  if (memoIndex !== -1 && memos[memoIndex].userId === req.userId) {
    res.render("memos/edit", { memo: memos[memoIndex] });
  } else {
    if (memoIndex >= 0) {
      res.redirect("/memos?authError=true");
    } else {
      return res.status(403).render("notfound");
    }
  }
});

router.post("/edit/:id", authenticateUser, (req, res) => {
  const { title, content } = req.body;
  const userId = req.userId;
  let memos = JSON.parse(fs.readFileSync(DATA_FILE));

  const index = memos.findIndex(
    (memo) => memo.id === req.params.id && memo.userId === userId,
  );
  if (index !== -1) {
    memos[index] = { ...memos[index], title, content };
    fs.writeFileSync(DATA_FILE, JSON.stringify(memos, null, 2));
    res.redirect("/memos");
  } else {
    res.redirect("/memos?authError=true");
  }
});

router.post("/delete/:id", authenticateUser, (req, res) => {
    let memos = JSON.parse(fs.readFileSync(DATA_FILE))
    const memoIndex = memos.findIndex((memo) => memo.id === req.params.id)

    if(memoIndex !== -1 && memos[memoIndex].userId === req.userId) {
        memos.splice(memoIndex,1)
        fs.writeFileSync(DATA_FILE, JSON.stringify(memos, null, 2))
        res.redirect("/memos")
    } else {
        res.redirect("/memos?authError=true")
    }

})

export default router;
