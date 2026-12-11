const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const apiRoutes = require("./api/routes")
const path = require('path')
const cookieParser = require('cookie-parser')

const app = express()

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))

app.use(cookieParser())

app.use(helmet())
app.use(express.json())

app.use('/uploads/profiles', express.static(path.join(__dirname, 'uploads/profiles'), {
    setHeaders: (res) => res.setHeader('Cross-Origin-Resource-Policy', 'same-site')
}))

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.use('/api', apiRoutes)

module.exports = app