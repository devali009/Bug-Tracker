
const jwt = require('jsonwebtoken')
const Token = require('../../helpers/token')

describe('Token Helper', () => {
    beforeAll(() => {
        process.env.JWT_SECRET = 'test-secret'
    })

    test('should generate a valid JWT', () => {
        const user = {
            id: 1,
            user_type: 'dev'
        }

        const token = Token.generateAccessToken(user)

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        expect(decoded.id).toBe(1)
        expect(decoded.user_type).toBe('dev')
    })

    test('should generate a token that expires in 15 minutes', () => {
        const token = Token.generateAccessToken({
            id: 1,
            user_type: 'dev'
        })

        const decoded = jwt.decode(token)

        expect(decoded.exp - decoded.iat).toBe(900)
    })
})
