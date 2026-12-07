const AuthUtil = require('../../utilities/authUtil')

describe('Authentication Utilities', () => {

    test('should accept valid registration data', () => {
        expect(() => AuthUtil.validateSignUpRequest({
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123',
            user_type: 'dev'
        })).not.toThrow()
    })

    test('should reject missing registration fields', () => {
        expect(() => AuthUtil.validateSignUpRequest({
            name: 'Test User',
            email: 'test@example.com'
        })).toThrow('All fields are required')
    })

    test('should reject an invalid user role', () => {
        expect(() => AuthUtil.validateSignUpRequest({
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123',
            user_type: 'admin'
        })).toThrow('Invalid user type')
    })

    test('should reject a short password', () => {
        expect(() => AuthUtil.validateSignUpRequest({
            name: 'Test User',
            email: 'test@example.com',
            password: '123',
            user_type: 'dev'
        })).toThrow('Password must be at least 8 characters long')
    })

    test('should reject an already registered user', () => {
        expect(() => AuthUtil.validateUserForSignUp({
            id: 1,
            email: 'test@example.com'
        })).toThrow('Email is already registered')
    })

    test('should reject login without credentials', () => {
        expect(() => AuthUtil.validateLoginRequest(
            'test@example.com',
            ''
        )).toThrow('Email and password are required')
    })

    test('should reject login when user does not exist', () => {
        expect(() => AuthUtil.validateUserToAuthenticate(null))
            .toThrow('Invalid email or password')
    })

    test('should accept an existing user during authentication', () => {
        expect(() => AuthUtil.validateUserToAuthenticate({
            id: 1,
            email: 'test@example.com'
        })).not.toThrow()
    })
})
