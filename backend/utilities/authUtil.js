const { ErrorCodes, UserConstants } = require('../constants')
const Password = require('../helpers/password')

const validateSignUpRequest = (data) => {
    const { name, email, password, user_type } = data

    if (!name || !email || !password || !user_type) {
        throw {
            status: ErrorCodes.BAD_REQUEST,
            message: 'All fields are required'
        }
    }

    const allowedRoles = Object.values(UserConstants.ROLES)

    if (!allowedRoles.includes(user_type)) {
        throw {
            status: ErrorCodes.BAD_REQUEST,
            message: 'Invalid user type'
        }
    }

    if (password.length < 8) {
        throw {
            status: ErrorCodes.BAD_REQUEST,
            message: 'Password must be at least 8 characters long'
        }
    }
}

const validateUserForSignUp = (user) => {
    if (user) {
        throw {
            status: ErrorCodes.CONFLICT,
            message: 'Email is already registered'
        }
    }
}

const validateLoginRequest = (email, password) => {
    if (!email || !password) {
        throw {
            status: ErrorCodes.BAD_REQUEST,
            message: 'Email and password are required'
        }
    }
}

const validateUserToAuthenticate = (user) => {
    if (!user) {
        throw {
            status: ErrorCodes.UNAUTHORIZED,
            message: 'Invalid email or password'
        }
    }
}

const createHashedPassword = async (password) => {
    return Password.hashPassword(password)
}

module.exports = {
    validateSignUpRequest,
    validateUserForSignUp,
    validateLoginRequest,
    validateUserToAuthenticate,
    createHashedPassword
}