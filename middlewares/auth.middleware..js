import jwt from "jsonwebtoken"

const authenticateUser = (req, res, next) => {
    const accessToken = req.cookies.token
    if(!accessToken) {
        return res.status(403).render("Unauthorized")
    }

    jwt.verify(accessToken, process.env.JWT_SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(403).send("Invalid Token!")
        }
        req.userId = decoded.userId
        next()
    })
}

export default authenticateUser