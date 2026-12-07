const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const apiRoutes = require("./api/routes")
const path = require('path')

const app = express()

app.use(cors())
app.use(helmet())
app.use(express.json())

app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.use('/api', apiRoutes)

module.exports = app