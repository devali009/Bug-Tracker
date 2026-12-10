const User = require('../models/user')

const findByEmail = (email) => {
    return User.findOne({
        where: { email }
    })
}

const findById = (id) => {
    return User.findByPk(id)
}

const createUser = (userData) => {
    return User.create(userData)
}

const updateRefreshToken = async (userId, refreshToken) => {
    return User.update(
        { refresh_token: refreshToken },
        { where: { id: userId } }
    )
}

module.exports = {
    findByEmail,
    findById,
    createUser,
    updateRefreshToken
}