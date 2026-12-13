import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { API_URL } from '../config';
import lessons from '../data/lessons';
import vocabulary from '../data/vocab';

function Lesson() {
    const { id } = useParams();

    const lesson = lessons.find(
        (item) => item.id === Number(id)
    );

    const words = vocabulary[id];

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    const currentWord = words?.[currentIndex];

    useEffect(() => {
        async function recordWord() {
            try {
                const response = await fetch(
                    `${API_URL}/progress/viewed-word`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        credentials: 'include',
                        body: JSON.stringify({
                            lesson_id: Number(id),
                            word: currentWord.bosnian
                        })
                    }
                );

                if (!response.ok) {
                    console.error('Could not record viewed word.');
                }
            } catch (error) {
                console.error('Error recording viewed word:', error);
            }
        }

        if (currentWord) {
            recordWord();
        }
    }, [id, currentWord]);

    if (!lesson || !words) {
        return (
            <main className="lesson-page">
                <h1>Lesson not found</h1>
                <Link to="/lessons">Back to Lessons</Link>
            </main>
        );
    }

    function nextCard() {
        setCurrentIndex((index) => index + 1);
        setIsFlipped(false);
    }

    function previousCard() {
        setCurrentIndex((index) => index - 1);
        setIsFlipped(false);
    }

    return (
        <main className="lesson-page">
            <Link to="/lessons" className="back-link">
                ← Back to Lessons
            </Link>

            <section className="lesson-heading">
                <span className="lesson-label">
                    LESSON {String(lesson.id).padStart(2, '0')}
                </span>

                <h1>{lesson.title}</h1>

                <p>
                    Learn these Bosnian words before moving on
                    to the practice quiz.
                </p>
            </section>

            <section className="flashcard-section">
                <div className="flashcard-progress">
                    <span>Vocabulary</span>

                    <strong>
                        {currentIndex + 1} / {words.length}
                    </strong>
                </div>

                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${((currentIndex + 1) / words.length) * 100}%`
                        }}
                    />
                </div>

                <button
                    className={`flashcard ${isFlipped ? 'flipped' : ''}`}
                    onClick={() => setIsFlipped(!isFlipped)}
                >
                    <span className="flashcard-label">
                        {isFlipped ? 'ENGLISH' : 'BOSNIAN'}
                    </span>

                    <span className="flashcard-word">
                        {isFlipped
                            ? currentWord.english
                            : currentWord.bosnian}
                    </span>

                    <span className="flashcard-hint">
                        Click to flip the card
                    </span>
                </button>

                <div className="flashcard-controls">
                    <button
                        className="secondary-button"
                        onClick={previousCard}
                        disabled={currentIndex === 0}
                    >
                        ← Previous
                    </button>

                    {currentIndex < words.length - 1 ? (
                        <button
                            className="lesson-button"
                            onClick={nextCard}
                        >
                            Next →
                        </button>
                    ) : (
                        <Link
                            to={`/lessons/${id}/practice`}
                            className="lesson-button"
                        >
                            Start Practice Activity →
                        </Link>
                    )}
                </div>
            </section>
        </main>
    );
}

export default Lesson;