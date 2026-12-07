const User = require('../models/user')

const findByEmail = (email) => {
    return User.findOne({
        where: { email }
    })
}

const createUser = (userData) => {
    return User.create(userData)
}

module.exports = {
    findByEmail,
    createUser
}