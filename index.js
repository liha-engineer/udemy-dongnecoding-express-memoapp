import express from "express"
import path from "path"
import cookieParser from "cookie-parser"
import dotenv from "dotenv"
import { fileURLToPath } from "url"
import userRoutes from "./routes/users.router.js"
import memoRoutes from "./routes/memos.router.js"

dotenv.config()

const app = express()
const PORT = process.env.PORT

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.join(path.dirname(__filename), "views")

app.set("view engine","ejs")
app.set("views", path.join(__dirname), "views")

app.use(express.json())
app.use(express.urlencoded({extended:true}))
app.use(cookieParser())


app.use("/users", userRoutes)
app.use("/memos", memoRoutes)

app.use((req, res, next) => {
    res.status(404).send("Page not found")
})

app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).send("Internal Server Error")
})

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`)
})