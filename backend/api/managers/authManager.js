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

    const token = Token.getLoginToken(user)

    return { user, token }
}

module.exports = {
    register,
    login
}