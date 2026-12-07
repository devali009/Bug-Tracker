
const { User } = require('../../database/models')

describe('User Model', () => {
    test('should create a valid user instance', async () => {
        const user = User.build({
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123',
            user_type: 'dev'
        })

        await expect(user.validate()).resolves.toBe(user)
    })

    test('should reject an invalid email', async () => {
        const user = User.build({
            name: 'Test User',
            email: 'invalid-email',
            password: 'password123',
            user_type: 'dev'
        })

        await expect(user.validate()).rejects.toThrow()
    })

    test('should accept a valid user role', async () => {
        const user = User.build({
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123',
            user_type: 'dev'
        })

        await expect(user.validate()).resolves.toBe(user)
    })

    test('should reject a user without a name', async () => {
        const user = User.build({
            email: 'test@example.com',
            password: 'password123',
            user_type: 'dev'
        })

        await expect(user.validate()).rejects.toThrow()
    })
})
