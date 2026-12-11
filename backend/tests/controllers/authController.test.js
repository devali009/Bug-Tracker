const request = require('supertest')

jest.mock('../../api/managers/authManager', () => ({
    register: jest.fn(),
    login: jest.fn()
}))

const AuthManager = require('../../api/managers/authManager')
const app = require('../../app')

describe('Authentication Controller', () => {

    beforeEach(() => {
        jest.clearAllMocks()
    })

    test('should register a user successfully', async () => {
        AuthManager.register.mockResolvedValue({
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            user_type: 'dev',
            createdAt: new Date()
        })

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
                user_type: 'dev'
            })

        expect(response.status).toBe(201)
        expect(response.body.status).toBe('success')
        expect(response.body.data.email).toBe('test@example.com')
    })

    test('should log in a user successfully', async () => {
        AuthManager.login.mockResolvedValue({
            user: {
                id: 1,
                name: 'Test User',
                email: 'test@example.com',
                user_type: 'dev'
            },
            accessToken: 'fake-jwt-token',
            refreshToken: 'fake-refresh-token'
        })

        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'test@example.com',
                password: 'password123'
            })

        expect(response.status).toBe(200)
        expect(response.body.message).toBe('Login successful')
        expect(response.body.data.token).toBe('fake-jwt-token')
    })

    test('should handle registration errors', async () => {
        AuthManager.register.mockRejectedValue({
            status: 400,
            message: 'Email already exists'
        })

        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
                user_type: 'dev'
            })

        expect(response.status).toBe(400)
        expect(response.body.status).toBe('error')
        expect(response.body.message).toBe('Email already exists')
    })
})
