import { jest, describe, test, expect, beforeEach } from '@jest/globals';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const mockSupabase = {
    from: jest.fn()
};

jest.unstable_mockModule('../lib/supabase.js', () => ({
    supabase: mockSupabase
}));

process.env.JWT_SECRET = 'test-secret';

const { default: app } = await import('../app.js');

const token = jwt.sign(
    { sub: 'user123' },
    process.env.JWT_SECRET
);

const authCookie = `token=${token}`;

describe('Lesson Progress Tests', () => {
    let queryBuilder;

    beforeEach(() => {
        jest.clearAllMocks();

        queryBuilder = {
            select: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis(),
            order: jest.fn(),
            upsert: jest.fn().mockReturnThis(),
            single: jest.fn(),
            maybeSingle: jest.fn().mockResolvedValue({
                data: null,
                error: null
            })
        };

        mockSupabase.from.mockReturnValue(queryBuilder);
    });

    // GET progress tests

    test('retrieves lesson progress successfully', async () => {
        queryBuilder.order.mockResolvedValue({
            data: [
                {
                    user_id: 'user123',
                    lesson_id: 1,
                    score: 8,
                    total_questions: 10
                },
                {
                    user_id: 'user123',
                    lesson_id: 2,
                    score: 9,
                    total_questions: 10
                }
            ],
            error: null
        });

        const response = await request(app)
            .get('/progress')
            .set('Cookie', authCookie);

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);
        expect(response.body[0].lesson_id).toBe(1);
        expect(response.body[1].lesson_id).toBe(2);

        expect(mockSupabase.from).toHaveBeenCalledWith('lesson_progress');
        expect(queryBuilder.eq).toHaveBeenCalledWith('user_id', 'user123');
        expect(queryBuilder.order).toHaveBeenCalledWith(
            'lesson_id',
            { ascending: true }
        );
    });

    test('returns an empty array when the user has no progress', async () => {
        queryBuilder.order.mockResolvedValue({
            data: [],
            error: null
        });

        const response = await request(app)
            .get('/progress')
            .set('Cookie', authCookie);

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

    test('handles a Supabase error when retrieving progress', async () => {
        queryBuilder.order.mockResolvedValue({
            data: null,
            error: { message: 'Database connection failed' }
        });

        const response = await request(app)
            .get('/progress')
            .set('Cookie', authCookie);

        expect(response.status).toBe(500);
        expect(response.body.error).toBe(
            'Could not retrieve lesson progress.'
        );
    });


    test('saves lesson progress successfully', async () => {
        queryBuilder.single.mockResolvedValue({
            data: {
                user_id: 'user123',
                lesson_id: 1,
                score: 8,
                total_questions: 10
            },
            error: null
        });

        const response = await request(app)
            .post('/progress')
            .set('Cookie', authCookie)
            .send({
                lesson_id: 1,
                score: 8,
                total_questions: 10
            });

        expect(response.status).toBe(200);
        expect(response.body.message).toBe(
            'Lesson progress saved successfully.'
        );
        expect(response.body.progress.lesson_id).toBe(1);
        expect(queryBuilder.maybeSingle).toHaveBeenCalled();

        expect(mockSupabase.from).toHaveBeenCalledWith('lesson_progress');
        expect(queryBuilder.upsert).toHaveBeenCalledWith(
            expect.objectContaining({
                user_id: 'user123',
                lesson_id: 1,
                score: 8,
                total_questions: 10
            }),
            { onConflict: 'user_id,lesson_id' }
        );
    });

    test('rejects invalid lesson progress data', async () => {
        const response = await request(app)
            .post('/progress')
            .set('Cookie', authCookie)
            .send({
                lesson_id: 7,
                score: 8,
                total_questions: 10
            });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe(
            'Invalid lesson progress data.'
        );

        expect(mockSupabase.from).not.toHaveBeenCalled();
    });

    test('rejects a score below 70 percent', async () => {
        const response = await request(app)
            .post('/progress')
            .set('Cookie', authCookie)
            .send({
                lesson_id: 1,
                score: 6,
                total_questions: 10
            });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe(
            'You must pass the final quiz to complete this lesson.'
        );

        expect(mockSupabase.from).not.toHaveBeenCalled();
    });

    test('handles a Supabase error when saving progress', async () => {
        queryBuilder.single.mockResolvedValue({
            data: null,
            error: { message: 'Database connection failed' }
        });

        const response = await request(app)
            .post('/progress')
            .set('Cookie', authCookie)
            .send({
                lesson_id: 1,
                score: 8,
                total_questions: 10
            });

        expect(response.status).toBe(500);
        expect(response.body.error).toBe(
            'Could not save lesson progress.'
        );
    });

    // Authentication tests

    test('rejects a request without an authentication cookie', async () => {
        const response = await request(app)
            .get('/progress');

        expect(response.status).toBe(401);
        expect(response.body.error).toBe(
            'Authentication required. Please log in.'
        );

        expect(mockSupabase.from).not.toHaveBeenCalled();
    });

    test('rejects a request with an invalid authentication token', async () => {
        const response = await request(app)
            .get('/progress')
            .set('Cookie', 'token=invalid-token');

        expect(response.status).toBe(403);
        expect(response.body.error).toBe(
            'Invalid or expired token.'
        );

        expect(mockSupabase.from).not.toHaveBeenCalled();
    });
});
