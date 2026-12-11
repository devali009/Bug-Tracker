const express = require('express')

const {
    register,
    login,
    getProfile,
    updateProfile,
    refresh,
    logout
} = require('../controllers/authController')

const authenticateToken = require('../middleware/authenticateToken')

const uploadProfileImage = require('../middleware/uploadImage')('image')

const router = express.Router()

router.post('/register', register)

router.post('/login', login)

router.post('/refresh', refresh)

router.post('/logout', logout)

router.get('/me', authenticateToken, getProfile)
router.patch('/me', authenticateToken, uploadProfileImage, updateProfile)

module.exports = router