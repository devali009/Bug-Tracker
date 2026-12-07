const express = require("express")
const router = express.Router()
const authRoutes = require('./authRoutes')
const projectRoutes = require('./projectRoutes')

router.get('/health', (req, res) => {
    res.json({
        status: "Success",
        message: "Bug Tracker API is running!"   
    })
})

router.use('/auth', authRoutes)
router.use('/projects', projectRoutes)

module.exports = router
