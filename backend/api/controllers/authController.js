const AuthManager = require('../managers/authManager')

const {
    ErrorCodes,
    UserConstants
} = require('../../constants')

const register = async (req, res) => {
    try {
        const user = await AuthManager.register(req.body)

        return res.status(201).json({
            status: 'success',
            message: 'User registered successfully',
            data: {
                id: user.id,
                name: user.name,
                email: user.email,
                user_type: user.user_type,
                createdAt: user.createdAt
            }
        })

    } catch (error) {
        console.error('Registration error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            status: 'error',
            message: error.status
                ? error.message
                : UserConstants.MESSAGES.SIGN_UP_FAILED
        })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body

        const { user, token } = await AuthManager.login(email, password)

        return res.status(200).json({
            status: 'success',
            message: 'Login successful',
            data: {
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    user_type: user.user_type
                }
            }
        })

    } catch (error) {
        console.error('Login error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            status: 'error',
            message: error.status
                ? error.message
                : UserConstants.MESSAGES.LOGIN_FAILED
        })
    }
}

const getProfile = (req, res) => {
    return res.status(200).json({
        status: 'success',
        message: 'Authenticated successfully',
        user: req.user
    })
}

module.exports = {
    register,
    login,
    getProfile
}