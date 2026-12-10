const express = require('express')

const {
    register,
    login,
    getProfile,
    refresh,
    logout
} = require('../controllers/authController')

const authenticateToken = require('../middleware/authenticateToken')

const router = express.Router()

router.post('/register', register)

router.post('/login', login)

router.post('/refresh', refresh)

router.post('/logout', logout)

router.get('/me', authenticateToken, getProfile)

module.exports = router