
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

        const token = Token.getLoginToken(user)

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        expect(decoded.id).toBe(1)
        expect(decoded.user_type).toBe('dev')
    })

    test('should generate a token that expires in one hour', () => {
        const token = Token.getLoginToken({
            id: 1,
            user_type: 'dev'
        })

        const decoded = jwt.decode(token)

        expect(decoded.exp - decoded.iat).toBe(3600)
    })
})
