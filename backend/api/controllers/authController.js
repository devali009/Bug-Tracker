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

        const { user, accessToken, refreshToken } =
            await AuthManager.login(email, password)

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/api/auth'
        })

        return res.status(200).json({
            status: 'success',
            message: 'Login successful',
            data: {
                token: accessToken,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    user_type: user.user_type,
                    image: user.image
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

const refresh = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken

        const tokens = await AuthManager.refresh(refreshToken)

        res.cookie('refreshToken', tokens.refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/api/auth'
        })

        return res.status(200).json({
            status: 'success',
            message: 'Token refreshed successfully',
            data: {
                token: tokens.accessToken
            }
        })

    } catch (error) {
        console.error('Refresh token error:', error)

        return res.status(
            error.status || ErrorCodes.INTERNAL_SERVER_ERROR
        ).json({
            status: 'error',
            message: error.status
                ? error.message
                : 'Could not refresh token'
        })
    }
}

const logout = async (req, res) => {
    try {
        await AuthManager.logout(req.cookies.refreshToken)

        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: false,
            sameSite: 'lax',
            path: '/api/auth'
        })

        return res.status(200).json({
            status: 'success',
            message: 'Logged out successfully'
        })

    } catch (error) {
        console.error('Logout error:', error)

        return res.status(500).json({
            status: 'error',
            message: 'Could not log out'
        })
    }
}

const profileResponse = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    user_type: user.user_type,
    image: user.image,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
})

const getProfile = async (req, res) => {
    try {
        const user = await AuthManager.getProfile(req.user.id)

        return res.status(200).json({
            status: 'success',
            message: 'Authenticated successfully',
            user: profileResponse(user)
        })
    } catch (error) {
        return res.status(error.status || ErrorCodes.INTERNAL_SERVER_ERROR).json({
            status: 'error',
            message: error.status ? error.message : 'Unable to load profile'
        })
    }
}

const updateProfile = async (req, res) => {
    try {
        const user = await AuthManager.updateProfile(req.user.id, req.body?.name, req.file)

        return res.status(200).json({
            status: 'success',
            user: profileResponse(user)
        })
    } catch (error) {
        return res.status(error.status || ErrorCodes.INTERNAL_SERVER_ERROR).json({
            status: 'error',
            message: error.status ? error.message : 'Unable to update profile'
        })
    }
}

module.exports = {
    register,
    login,
    getProfile,
    updateProfile,
    refresh,
    logout
}
