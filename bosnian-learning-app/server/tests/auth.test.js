import { jest, describe, test, expect, beforeEach } from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcrypt';

const mockSupabase = {
    from: jest.fn()
};

jest.unstable_mockModule('../lib/supabase.js', () => ({
    supabase: mockSupabase
}));

process.env.JWT_SECRET = 'test-secret';

const { default: app } = await import('../app.js');

describe('User Registration Tests', () => {
    let queryBuilder;

    beforeEach(() => {
        jest.clearAllMocks();

        queryBuilder = {
            select: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis(),
            maybeSingle: jest.fn(),
            insert: jest.fn().mockReturnThis(),
            single: jest.fn()
        };

        mockSupabase.from.mockReturnValue(queryBuilder);
    });

    test('registers a new user successfully', async () => {
        queryBuilder.maybeSingle.mockResolvedValue({
            data: null,
            error: null
        });

        queryBuilder.single.mockResolvedValue({
            data: {
                id: 'user123',
                first_name: 'test',
                last_name: 'test',
                email: 'test@example.com'
            },
            error: null
        });

        const response = await request(app)
            .post('/auth/register')
            .send({
                first_name: 'test',
                last_name: 'test',
                email: 'test@example.com',
                password: 'test1234'
            });

        expect(response.status).toBe(201);
        expect(response.body.message).toBe('Account created successfully!');
        expect(response.body.user.email).toBe('test@example.com');
        expect(response.headers['set-cookie']).toBeDefined();

        expect(mockSupabase.from).toHaveBeenCalledWith('users');
        expect(queryBuilder.insert).toHaveBeenCalled();
    });

    test('rejects registration when required fields are missing', async () => {
        const response = await request(app)
            .post('/auth/register')
            .send({
                first_name: 'test',
                email: 'test@example.com'
            });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe(
            'Please complete all required fields.'
        );

        expect(mockSupabase.from).not.toHaveBeenCalled();
    });

    test('rejects a password shorter than eight characters', async () => {
        const response = await request(app)
            .post('/auth/register')
            .send({
                first_name: 'test',
                last_name: 'test',
                email: 'test@example.com',
                password: '1234567'
            });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe(
            'Password must be at least 8 characters.'
        );

        expect(mockSupabase.from).not.toHaveBeenCalled();
    });

    test('rejects an email that already exists', async () => {
        queryBuilder.maybeSingle.mockResolvedValue({
            data: { id: 'existing-user' },
            error: null
        });

        const response = await request(app)
            .post('/auth/register')
            .send({
                first_name: 'test',
                last_name: 'test',
                email: 'test@example.com',
                password: 'test1234'
            });

        expect(response.status).toBe(409);
        expect(response.body.error).toBe(
            'An account with this email already exists.'
        );

        expect(queryBuilder.insert).not.toHaveBeenCalled();
    });

    test('handles a Supabase lookup error', async () => {
        queryBuilder.maybeSingle.mockResolvedValue({
            data: null,
            error: { message: 'Database connection failed' }
        });

        const response = await request(app)
            .post('/auth/register')
            .send({
                first_name: 'test',
                last_name: 'test',
                email: 'test@example.com',
                password: 'test1234'
            });

        expect(response.status).toBe(500);
        expect(response.body.error).toBe(
            'Could not check existing accounts.'
        );

        expect(queryBuilder.insert).not.toHaveBeenCalled();
    });
});

describe('User Login Tests', () => {
    let queryBuilder;

    beforeEach(() => {
        jest.clearAllMocks();

        queryBuilder = {
            select: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis(),
            maybeSingle: jest.fn()
        };

        mockSupabase.from.mockReturnValue(queryBuilder);
    });

    test('logs in a user successfully', async () => {
        const passwordHash = await bcrypt.hash('test1234', 10);

        queryBuilder.maybeSingle.mockResolvedValue({
            data: {
                id: 'user123',
                first_name: 'test',
                last_name: 'test',
                email: 'test@example.com',
                password_hash: passwordHash
            },
            error: null
        });

        const response = await request(app)
            .post('/auth/login')
            .send({
                email: 'test@example.com',
                password: 'test1234'
            });

        expect(response.status).toBe(200);
        expect(response.body.message).toBe('Login successful.');
        expect(response.body.user.email).toBe('test@example.com');
        expect(response.body.user.id).toBe('user123');
        expect(response.body.user.password_hash).toBeUndefined();

        expect(response.headers['set-cookie']).toBeDefined();
        expect(mockSupabase.from).toHaveBeenCalledWith('users');
    });

    test('rejects login when credentials are missing', async () => {
        const response = await request(app)
            .post('/auth/login')
            .send({
                email: 'test@example.com'
            });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe(
            'Email and password are required.'
        );

        expect(mockSupabase.from).not.toHaveBeenCalled();
    });

    test('rejects login when the email does not exist', async () => {
        queryBuilder.maybeSingle.mockResolvedValue({
            data: null,
            error: null
        });

        const response = await request(app)
            .post('/auth/login')
            .send({
                email: 'unknown@example.com',
                password: 'test1234'
            });

        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Invalid email.');
    });

    test('rejects login when the password is incorrect', async () => {
        const passwordHash = await bcrypt.hash('correct123', 10);

        queryBuilder.maybeSingle.mockResolvedValue({
            data: {
                id: 'user123',
                first_name: 'test',
                last_name: 'test',
                email: 'test@example.com',
                password_hash: passwordHash
            },
            error: null
        });

        const response = await request(app)
            .post('/auth/login')
            .send({
                email: 'test@example.com',
                password: 'tests1234'
            });

        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Invalid password.');
    });

    test('handles a Supabase lookup error during login', async () => {
        queryBuilder.maybeSingle.mockResolvedValue({
            data: null,
            error: { message: 'Database connection failed' }
        });

        const response = await request(app)
            .post('/auth/login')
            .send({
                email: 'test@example.com',
                password: 'test1234'
            });

        expect(response.status).toBe(500);
        expect(response.body.error).toBe(
            'Could not log in at this time.'
        );
    });
});

describe('User Logout Tests', () => {

    test('logs out a user successfully', async () => {
        const response = await request(app)
            .post('/auth/logout');

        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            'Logged out successfully.'
        );

        expect(response.headers['set-cookie']).toBeDefined();

        const cookie = response.headers['set-cookie'].join(';');

        expect(cookie).toContain('token=');
        expect(cookie).toContain('Expires=Thu, 01 Jan 1970');
    });

    test('allows logout without an existing session', async () => {
        const response = await request(app)
            .post('/auth/logout');

        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            'Logged out successfully.'
        );
    });
});