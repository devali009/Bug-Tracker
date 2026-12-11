const fs = require('fs/promises')
const path = require('path')
const { randomUUID } = require('crypto')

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

const getProfile = async (userId) => {
    const user = await UserHandler.findById(userId)

    if (!user) {
        throw { status: ErrorCodes.NOT_FOUND, message: 'User not found' }
    }

    return user
}

const updateProfile = async (userId, name, file) => {
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 255) {
        throw { status: ErrorCodes.BAD_REQUEST, message: 'Enter a name between 1 and 255 characters' }
    }

    const user = await getProfile(userId)
    const data = { name: name.trim() }

    if (!file) {
        return UserHandler.updateProfile(user, data)
    }

    const folder = path.join(__dirname, '../../uploads/profiles')
    const extension = file.mimetype.split('/')[1]
    const filename = randomUUID() + '.' + extension
    const filePath = path.join(folder, filename)
    const previousImage = user.image

    data.image = '/uploads/profiles/' + filename

    await fs.mkdir(folder, { recursive: true })

    try {
        await fs.writeFile(filePath, file.buffer)
        await UserHandler.updateProfile(user, data)
    } catch (error) {
        await fs.rm(filePath, { force: true }).catch(console.error)
        throw error
    }

    if (previousImage) {
        await fs.rm(path.join(folder, path.basename(previousImage)), { force: true }).catch(console.error)
    }

    return user
}

module.exports = {
    getProfile,
    updateProfile,
    register,
    login,
    refresh,
    logout
}