import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import lessons from '../data/lessons';
import './progress.css';
import { API_URL } from '../config';

function Progress() {
    const [progress, setProgress] = useState([]);
    const [wordsStudied, setWordsStudied] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Retrieve the logged-in user's saved progress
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

                const wordsResponse = await fetch(
                    `${API_URL}/progress/viewed-words`,
                    {
                        method: 'GET',
                        credentials: 'include'
                    }
                );

                const wordsData = await wordsResponse.json();

                if (!wordsResponse.ok) {
                    throw new Error(
                        wordsData.error || 'Could not retrieve viewed words.'
                    );
                }

                setWordsStudied(wordsData.words_studied);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchProgress();
    }, []);

    // Count completed lessons
    const completedCount = progress.length;

    const overallProgress = Math.round(
        (completedCount / lessons.length) * 100
    );

    // Calculate the average of each lesson's best score
    const bestScoreAverage = progress.length > 0
        ? Math.round(
            progress.reduce((total, item) => {
                return total + (item.score / item.total_questions) * 100;
            }, 0) / progress.length
        )
        : 0;

    if (loading) {
        return (
            <main className="progress-page">
                <h1>My Progress</h1>
                <p>Loading your progress...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="progress-page">
                <h1>My Progress</h1>
                <p className="incorrect-feedback">
                    Could not load your progress: {error}
                </p>
            </main>
        );
    }

    return (
        <main className="progress-page">
            <section className="progress-header">
                <p className="eyebrow">YOUR LEARNING JOURNEY</p>
                <h1>My Progress</h1>
                <p>
                    Keep track of what you've learned and how far
                    you've come in your Bosnian journey.
                </p>
            </section>

            {/* Three compact stat cards, side by side */}
            <div className="stats-grid">
                <section className="stat-card">
                    <span className="stat-label">OVERALL COMPLETION</span>
                    <p className="stat-value">{overallProgress}%</p>
                    <p className="stat-note">
                        {completedCount} of {lessons.length} lessons completed
                    </p>
                    <div className="progress-bar stat-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${overallProgress}%` }}
                        />
                    </div>
                </section>

                <section className="stat-card">
                    <span className="stat-label">VOCABULARY LEARNED</span>
                    <p className="stat-value">{wordsStudied}</p>
                    <p className="stat-note">Unique Bosnian words studied</p>
                </section>

                <section className="stat-card">
                    <span className="stat-label">BEST-SCORE AVERAGE</span>
                    <p className="stat-value">{bestScoreAverage}%</p>
                    <p className="stat-note">
                        Average across {completedCount} completed lessons
                    </p>
                </section>
            </div>

            <section className="lesson-progress-section">
                <div className="section-heading">
                    <div>
                        <h2>Lesson Progress</h2>
                        <p>See how you're doing in each lesson.</p>
                    </div>

                    <Link to="/lessons" className="secondary-button">
                        Explore Lessons
                    </Link>
                </div>

                <div className="lesson-progress-list">
                    {lessons.map((lesson) => {
                        const lessonProgress = progress.find(
                            (item) =>
                                Number(item.lesson_id) === Number(lesson.id)
                        );

                        const isCompleted = Boolean(lessonProgress);

                        return (
                            <div
                                className="lesson-progress-card"
                                key={lesson.id}
                            >
                                

                                <div className="progress-lesson-info">
                                    <span className="lesson-label">
                                        LESSON {String(lesson.id).padStart(2, '0')}
                                    </span>

                                    <h3>{lesson.title}</h3>

                                    <div className="progress-bar lesson-progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: isCompleted ? '100%' : '0%'
                                            }}
                                        />
                                    </div>

                                    {isCompleted && (
                                        <p>
                                            Score: {lessonProgress.score}/
                                            {lessonProgress.total_questions}
                                        </p>
                                    )}
                                </div>

                                <div className="lesson-progress-status">
                                    {isCompleted ? (
                                        <span className="completed-status">
                                            Completed ✓
                                        </span>
                                    ) : (
                                        <span className="not-started-status">
                                            Not completed
                                        </span>
                                    )}

                                    <Link
                                        to={`/lessons/${lesson.id}`}
                                        className="progress-view-link"
                                    >
                                        {isCompleted ? 'Review' : 'Start'} →
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </main>
    );
}

export default Progress;