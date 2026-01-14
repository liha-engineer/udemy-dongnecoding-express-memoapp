import fs from "fs"
import path from "path"
import { fileURLToPath } from "url";

const ensureDataFileExists = (relativePath) => (req, res, next) => {
    const __filename = fileURLToPath(import.meta.url)
    const __dirname = path.dirname(__filename)
    const fullPath = path.join(__dirname, "..", relativePath)

    if(!fs.existsSync(fullPath)) {
        fs.writeFileSync(fullPath, JSON.stringify([]), "utf8"
        )
    }

    next()
};

export default ensureDataFileExists
