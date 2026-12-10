const UserHandler = require('../../database/handlers/userHandler')
const AuthUtil = require('../../utilities/authUtil')
const Password = require('../../helpers/password')
const Token = require('../../helpers/token')
const { ErrorCodes } = require('../../constants')

const register = async (data) => {
    AuthUtil.validateSignUpRequest(data)

    const existingUser = await UserHandler.findByEmail(data.email)

    AuthUtil.validateUserForSignUp(existingUser)

    const hashedPassword = await AuthUtil.createHashedPassword(data.password)

    return UserHandler.createUser({
        ...data,
        password: hashedPassword
    })
}

const login = async (email, password) => {
    AuthUtil.validateLoginRequest(email, password)

    const user = await UserHandler.findByEmail(email)

    AuthUtil.validateUserToAuthenticate(user)

    const passwordMatched = await Password.comparePassword(
        password,
        user.password
    )

    if (!passwordMatched) {
        throw {
            status: ErrorCodes.UNAUTHORIZED,
            message: 'Invalid email or password'
        }
    }

    const accessToken = Token.generateAccessToken(user)
    const refreshToken = Token.generateRefreshToken(user)

    const hashedRefreshToken = Token.hashRefreshToken(refreshToken)

    await UserHandler.updateRefreshToken(user.id, hashedRefreshToken)

    return { user, accessToken, refreshToken }
}

const refresh = async (refreshToken) => {
    if (!refreshToken) {
        throw {
            status: ErrorCodes.UNAUTHORIZED,
            message: 'Refresh token is required'
        }
    }

    let decoded

    try {
        decoded = Token.verifyRefreshToken(refreshToken)
    } catch (error) {
        throw {
            status: ErrorCodes.UNAUTHORIZED,
            message: 'Invalid or expired refresh token'
        }
    }

    const user = await UserHandler.findById(decoded.id)

    if (!user || !user.refresh_token) {
        throw {
            status: ErrorCodes.UNAUTHORIZED,
            message: 'Invalid refresh token'
        }
    }

    const hashedRefreshToken = Token.hashRefreshToken(refreshToken)

    if (hashedRefreshToken !== user.refresh_token) {
        throw {
            status: ErrorCodes.UNAUTHORIZED,
            message: 'Refresh token is no longer valid'
        }
    }

    const newAccessToken = Token.generateAccessToken(user)
    const newRefreshToken = Token.generateRefreshToken(user)

    const newHashedRefreshToken = Token.hashRefreshToken(newRefreshToken)

    await UserHandler.updateRefreshToken(
        user.id,
        newHashedRefreshToken
    )

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
    }
}

const logout = async (refreshToken) => {
    if (refreshToken) {
        try {
            const decoded = Token.verifyRefreshToken(refreshToken)

            const user = await UserHandler.findById(decoded.id)

            if (user) {
                const hashedRefreshToken = Token.hashRefreshToken(refreshToken)

                if (user.refresh_token === hashedRefreshToken) {
                    await UserHandler.updateRefreshToken(user.id, null)
                }
            }
        } catch (error) {
        }
    }
}

module.exports = {
    register,
    login,
    refresh,
    logout
}