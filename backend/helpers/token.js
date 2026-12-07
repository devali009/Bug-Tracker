const jwt = require('jsonwebtoken')

const getLoginToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            user_type: user.user_type
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1h'
        }
    )
}

module.exports = {
    getLoginToken
}