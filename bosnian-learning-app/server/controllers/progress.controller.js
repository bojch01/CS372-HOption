import { supabase } from '../lib/supabase.js';

//get progress for the logged-in user
export async function getProgress(req, res) {
    try {
        const userId = req.user.id;

        const { data, error } = await supabase
            .from('lesson_progress')
            .select('*')
            .eq('user_id', userId)
            .order('lesson_id', { ascending: true });

        if (error) {
            console.error('Could not retrieve progress:', error.message);
            return res.status(500).json({
                error: 'Could not retrieve lesson progress.'
            });
        }

        return res.status(200).json(data);
    } catch (error) {
        console.error('Progress retrieval error:', error.message);
        return res.status(500).json({
            error: 'An unexpected error occurred.'
        });
    }
}

//save progress for completed lesson
export async function saveProgress(req, res) {
    try {
        const userId = req.user.id;
        const { lesson_id, score, total_questions } = req.body;

        if (
            !Number.isInteger(lesson_id) ||
            lesson_id < 1 ||
            lesson_id > 6 ||
            !Number.isInteger(score) ||
            !Number.isInteger(total_questions) ||
            total_questions <= 0 ||
            score < 0 ||
            score > total_questions
        ) {
            return res.status(400).json({
                error: 'Invalid lesson progress data.'
            });
        }

        //only passing scores count as completed
        if (score / total_questions < 0.7) {
            return res.status(400).json({
                error: 'You must pass the final quiz to complete this lesson.'
            });
        }

        
        const { data: existingProgress, error: existingError } = await supabase
            .from('lesson_progress')
            .select('*')
            .eq('user_id', userId)
            .eq('lesson_id', lesson_id)
            .maybeSingle();

        if (existingError) {
            console.error('Could not retrieve existing progress:', existingError.message);
            return res.status(500).json({
                error: 'Could not retrieve existing lesson progress.'
            });
        }

        let data;

        //keep the existing score if it is better than the new score
        if (
            existingProgress &&
            score / total_questions <
            existingProgress.score / existingProgress.total_questions
        ) {
            data = existingProgress;
        } else {
            const { data: savedProgress, error } = await supabase
                .from('lesson_progress')
                .upsert(
                    {
                        user_id: userId,
                        lesson_id,
                        score,
                        total_questions,
                        completed_at: new Date().toISOString()
                    },
                    {
                        onConflict: 'user_id,lesson_id'
                    }
                )
                .select()
                .single();

            if (error) {
                console.error('Could not save progress:', error.message);
                return res.status(500).json({
                    error: 'Could not save lesson progress.'
                });
            }

            data = savedProgress;
        }


        return res.status(200).json({
            message: 'Lesson progress saved successfully.',
            progress: data
        });
    } catch (error) {
        console.error('Progress saving error:', error.message);
        return res.status(500).json({
            error: 'An unexpected error occurred.'
        });
    }
}


//record vocabulary word as viewed
export async function recordViewedWord(req, res) {
    try {
        const userId = req.user.id;
        const { lesson_id, word } = req.body;

        if (
            !Number.isInteger(lesson_id) ||
            lesson_id < 1 ||
            lesson_id > 6 ||
            typeof word !== 'string' ||
            !word.trim()
        ) {
            return res.status(400).json({
                error: 'Invalid vocabulary word data.'
            });
        }

        const { data, error } = await supabase
            .from('viewed_words')
            .upsert(
                {
                    user_id: userId,
                    lesson_id,
                    word: word.trim()
                },
                {
                    onConflict: 'user_id,lesson_id,word',
                    ignoreDuplicates: true
                }
            )
            .select();

        if (error) {
            console.error('Could not record viewed word:', error.message);
            return res.status(500).json({
                error: 'Could not record viewed word.'
            });
        }

        return res.status(200).json({
            message: 'Viewed word recorded successfully.'
        });
    } catch (error) {
        console.error('Viewed word error:', error.message);
        return res.status(500).json({
            error: 'An unexpected error occurred.'
        });
    }
}

//get total number of unique vocabulary words viewed
export async function getViewedWordCount(req, res) {
    try {
        const userId = req.user.id;

        const { count, error } = await supabase
            .from('viewed_words')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', userId);

        if (error) {
            console.error('Could not retrieve viewed words:', error.message);
            return res.status(500).json({
                error: 'Could not retrieve viewed words.'
            });
        }

        return res.status(200).json({
            words_studied: count
        });
    } catch (error) {
        console.error('Viewed word count error:', error.message);
        return res.status(500).json({
            error: 'An unexpected error occurred.'
        });
    }
}
