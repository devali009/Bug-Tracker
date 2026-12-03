
const bcrypt = require('bcrypt')
const Password = require('../../helpers/password')

describe('Password Helper', () => {
    test('should hash a password', async () => {
        const hashedPassword = await Password.hashPassword('password123')

        expect(hashedPassword).not.toBe('password123')
        expect(await bcrypt.compare('password123', hashedPassword)).toBe(true)
    })

    test('should compare a correct password', async () => {
        const hashedPassword = await Password.hashPassword('password123')

        const result = await Password.comparePassword(
            'password123',
            hashedPassword
        )

        expect(result).toBe(true)
    })

    test('should reject an incorrect password', async () => {
        const hashedPassword = await Password.hashPassword('password123')

        const result = await Password.comparePassword(
            'wrongpassword',
            hashedPassword
        )

        expect(result).toBe(false)
    })
})
