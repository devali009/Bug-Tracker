const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.user.user_type)) {
            return res.status(403).json({
                status: 'error',
                message: 'You do not have permission to access this resource'
            })
        }

        next()
    }
}

module.exports = authorizeRoles
