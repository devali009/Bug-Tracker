
const request = require('supertest')
const bcrypt = require('bcrypt')

const app = require('../../app')
const User = require('../../database/models/user')
const sequelize = require('../../database/connection')

const testEmail = `auth.test@example.com`

let authToken

describe('Authentication Integration Tests', () => {

    beforeAll(async () => {
        await sequelize.authenticate()
    })

    afterAll(async () => {
        await User.destroy({
            where: { email: testEmail }
        })

        await sequelize.close()
    })

    test('should register a new user', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Integration Test User',
                email: testEmail,
                password: 'password123',
                user_type: 'dev'
            })

        expect(response.status).toBe(201)
        expect(response.body.status).toBe('success')
        expect(response.body.data.email).toBe(testEmail)

        expect(response.body.data).not.toHaveProperty('password')

        const user = await User.findOne({
            where: { email: testEmail }
        })

        expect(user).not.toBeNull()
        expect(user.password).not.toBe('password123')
        expect(await bcrypt.compare('password123', user.password)).toBe(true)
    })

    test('should reject duplicate registration', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Integration Test User',
                email: testEmail,
                password: 'password123',
                user_type: 'dev'
            })

        expect(response.status).toBe(409)
        expect(response.body.message).toBe('Email is already registered')
    })

    test('should log in with correct credentials', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testEmail,
                password: 'password123'
            })

        expect(response.status).toBe(200)
        expect(response.body.message).toBe('Login successful')
        expect(response.body.data.token).toBeDefined()

        authToken = response.body.data.token
    })

    test('should reject an incorrect password', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: testEmail,
                password: 'wrongpassword'
            })

        expect(response.status).toBe(401)
        expect(response.body.message).toBe('Invalid email or password')
    })

    test('should access profile with a valid token', async () => {
        const response = await request(app)
            .get('/api/auth/me')
            .set('Authorization', `Bearer ${authToken}`)

        expect(response.status).toBe(200)
        expect(response.body.status).toBe('success')
        expect(response.body.user.user_type).toBe('dev')
    })

    test('should reject profile access without a token', async () => {
        const response = await request(app)
            .get('/api/auth/me')

        expect(response.status).toBe(401)
        expect(response.body.message).toBe('Access token is required')
    })
})
