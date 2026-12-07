
const jwt = require('jsonwebtoken')
const authenticateToken = require('../../api/middleware/authenticateToken')

describe('Authentication Middleware', () => {
    let req
    let res
    let next

    beforeEach(() => {
        process.env.JWT_SECRET = 'test-secret'

        req = {
            headers: {}
        }

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        }

        next = jest.fn()
    })

    test('should reject a request without a token', () => {
        authenticateToken(req, res, next)

        expect(res.status).toHaveBeenCalledWith(401)
        expect(res.json).toHaveBeenCalledWith({
            status: 'error',
            message: 'Access token is required'
        })
        expect(next).not.toHaveBeenCalled()
    })

    test('should reject an invalid authorization header', () => {
        req.headers.authorization = 'Bearer'

        authenticateToken(req, res, next)

        expect(res.status).toHaveBeenCalledWith(401)
        expect(res.json).toHaveBeenCalledWith({
            status: 'error',
            message: 'Invalid authorization header'
        })
        expect(next).not.toHaveBeenCalled()
    })

    test('should reject an invalid token', () => {
        req.headers.authorization = 'Bearer invalid-token'

        authenticateToken(req, res, next)

        expect(res.status).toHaveBeenCalledWith(401)
        expect(res.json).toHaveBeenCalledWith({
            status: 'error',
            message: 'Invalid or expired token'
        })
        expect(next).not.toHaveBeenCalled()
    })

    test('should reject an expired token', () => {
        const token = jwt.sign(
            { id: 1, user_type: 'dev' },
            process.env.JWT_SECRET,
            { expiresIn: '-1s' }
        )

        req.headers.authorization = `Bearer ${token}`

        authenticateToken(req, res, next)

        expect(res.status).toHaveBeenCalledWith(401)
        expect(res.json).toHaveBeenCalledWith({
            status: 'error',
            message: 'Invalid or expired token'
        })
        expect(next).not.toHaveBeenCalled()
    })

    test('should accept a valid token and attach user information', () => {
        const token = jwt.sign(
            { id: 1, user_type: 'dev' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )

        req.headers.authorization = `Bearer ${token}`

        authenticateToken(req, res, next)

        expect(req.user.id).toBe(1)
        expect(req.user.user_type).toBe('dev')
        expect(next).toHaveBeenCalledTimes(1)
        expect(res.status).not.toHaveBeenCalled()
    })
})
