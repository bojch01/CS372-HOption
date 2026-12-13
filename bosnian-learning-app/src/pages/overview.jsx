import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import lessons from '../data/lessons';
import { API_URL } from '../config'; 

function Overview() {
    const [progress, setProgress] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        async function fetchProgress() {
            try {
                const response = await fetch(`${API_URL}/progress`, {
                    method: 'GET',
                    credentials: 'include'
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || 'Could not retrieve your progress.'
                    );
                }

                setProgress(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchProgress();
    }, []);

    const completedCount = progress.length;

    const overallProgress = Math.round(
        (completedCount / lessons.length) * 100
    );

    const nextLesson = lessons.find(
        (lesson) =>
            !progress.some(
                (item) =>
                    Number(item.lesson_id) === Number(lesson.id)
            )
    );

    return (
        <main className="home-page">
            <section className="welcome-section">
                <p className="eyebrow">YOUR BOSNIAN LEARNING JOURNEY</p>

                <h1>Dobro došli!</h1>

                <p className="welcome-description">
                    Welcome! Ready to learn something new today?
                </p>

                <Link to="/lessons" className="primary-button">
                    Explore Lessons
                </Link>
            </section>

            <section className="progress-section">
                <div>
                    <h2>Your Progress</h2>
                    <p>Keep learning, one lesson at a time!</p>
                </div>

                <div className="progress-card">
                    <div className="progress-info">
                        <span>Lessons completed</span>
                        <strong>
                            {loading ? '...' : `${completedCount} / ${lessons.length}`}
                        </strong>
                    </div>

                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{
                                width: `${loading ? 0 : overallProgress}%`
                            }}
                        />
                    </div>

                    {loading ? (
                        <p>Loading your progress...</p>
                    ) : error ? (
                        <p>Could not load your progress: {error}</p>
                    ) : completedCount === lessons.length ? (
                        <p>Congratulations! You've completed all six lessons!</p>
                    ) : completedCount === 0 ? (
                        <p>You're just getting started. You can do it!</p>
                    ) : (
                        <p>
                            You've completed {completedCount} of {lessons.length} lessons.
                            Keep up the great work!
                        </p>
                    )}
                </div>
            </section>

            <section className="continue-section">
                <h2>
                    {loading
                        ? 'Your Learning Journey'
                        : nextLesson
                            ? 'Continue Learning'
                            : 'All Lessons Completed!'}
                </h2>

                <div className="featured-lesson">

                    <div className="featured-lesson-info">
                        {nextLesson ? (
                            <>
                                <span className="lesson-label">
                                    LESSON {String(nextLesson.id).padStart(2, '0')}
                                </span>

                                <h3>{nextLesson.title}</h3>

                                <p>
                                    {nextLesson.description}
                                </p>
                            </>
                        ) : (
                            <>

                                <h3>You've finished every lesson!</h3>

                                <p>
                                    You can revisit your lessons and practice
                                    what you've learned.
                                </p>
                            </>
                        )}
                    </div>

                    {loading ? (
                        <span>Loading...</span>
                    ) : nextLesson ? (
                        <Link
                            to={`/lessons/${nextLesson.id}`}
                            className="secondary-button"
                        >
                            {completedCount === 0 ? 'Start' : 'Continue'}
                        </Link>
                    ) : (
                        <Link to="/lessons" className="secondary-button">
                            Review
                        </Link>
                    )}
                </div>
            </section>
        </main>
    );
}

export default Overview;
