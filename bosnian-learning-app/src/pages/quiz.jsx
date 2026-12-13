import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { API_URL } from '../config';
import lessons from '../data/lessons';
import quizQuestions from '../data/quizQuestions';

function Quiz() {
    const { id } = useParams();

    const lesson = lessons.find(
        (item) => item.id === Number(id)
    );

    const questions = quizQuestions[id];

    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [score, setScore] = useState(0);
    const [finished, setFinished] = useState(false);
    const [savingProgress, setSavingProgress] = useState(false);
    const [saveError, setSaveError] = useState('');

    if (!lesson || !questions) {
        return (
            <main className="quiz-page">
                <h1>Final quiz not found</h1>
                <Link to="/lessons">Back to Lessons</Link>
            </main>
        );
    }

    const currentQuestion = questions[currentIndex];

    async function nextQuestion() {
        const updatedScore =
            score + (selectedAnswer === currentQuestion.answer ? 1 : 0);

        setScore(updatedScore);

        if (currentIndex === questions.length - 1) {
            const passedScore = Math.ceil(questions.length * 0.7);

            if (updatedScore >= passedScore) {
                setSavingProgress(true);
                setSaveError('');

                try {
                    const response = await fetch(`${API_URL}/progress`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        credentials: 'include',
                        body: JSON.stringify({
                            lesson_id: Number(id),
                            score: updatedScore,
                            total_questions: questions.length
                        })
                    });

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.error || 'Could not save progress.');
                    }
                } catch (error) {
                    setSaveError(error.message);
                } finally {
                    setSavingProgress(false);
                }
            }

            setFinished(true);
            return;
        }

        setCurrentIndex((index) => index + 1);
        setSelectedAnswer(null);
    }

    function restartQuiz() {
        setCurrentIndex(0);
        setSelectedAnswer(null);
        setScore(0);
        setFinished(false);
    }

    
    if (finished) {
        const percentage = Math.round(
            (score / questions.length) * 100
        );

        const passedScore = Math.ceil(questions.length * 0.7);
        const passed = score >= passedScore;

        return (
            <main className="quiz-page">
                <section className="quiz-result">

                    <h1>
                        {passed ? 'Lesson Passed!' : 'Keep Practicing!'}
                    </h1>

                    <p>{lesson.title}</p>

                    <h2>{percentage}%</h2>

                    <p>
                        You answered {score} out of {questions.length} questions correctly.
                    </p>

                    <p>
                        {passed
                            ? 'Great work! You passed the final quiz.'
                            : `You need ${passedScore} correct answers to pass. Try again!`}
                    </p>

                    {saveError && (
                        <p className="incorrect-feedback">
                            Your quiz result was recorded, but progress could not be saved:
                            {saveError}
                        </p>
                    )}

                    {!saveError && passed && (
                        <p className="correct-feedback">
                            Your progress has been saved!
                        </p>
                    )}

                    <button
                        className="lesson-button"
                        onClick={restartQuiz}
                    >
                        Try Again
                    </button>

                    <Link to={`/lessons/${id}`} className="back-link">
                        Review Flashcards
                    </Link>

                    <Link to="/lessons" className="back-link">
                        Back to Lessons
                    </Link>
                </section>
            </main>
        );
    }

    return (
        <main className="quiz-page">
            <Link to={`/lessons/${id}/practice`} className="back-link">
                ← Back to Practice Quiz
            </Link>

            <section className="quiz-container">
                <div className="quiz-heading">
                    <span className="lesson-label">QUIZ</span>
                    <h1>{lesson.title}</h1>
                    <p>Test what you have learned.</p>
                </div>

                <div className="quiz-progress-info">
                    <span>
                        Question {currentIndex + 1} of {questions.length}
                    </span>
                </div>

                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${((currentIndex + 1) / questions.length) * 100}%`
                        }}
                    />
                </div>

                <div className="question-card">
                    <h2>{currentQuestion.question}</h2>

                    <div className="answer-options">
                        {currentQuestion.options.map((option) => (
                            <button
                                key={option}
                                className={`answer-option ${
                                    selectedAnswer === option ? 'selected' : ''
                                }`}
                                onClick={() => setSelectedAnswer(option)}
                            >
                                {option}
                            </button>
                        ))}
                    </div>

                    <button
                        className="lesson-button next-question-button"
                        onClick={nextQuestion}
                        disabled={selectedAnswer === null || savingProgress}
                    >
                        {savingProgress
                            ? 'Saving Progress...'
                            : currentIndex === questions.length - 1
                            ? 'Finish Quiz'
                            : 'Next Question →'}
                    </button>
                </div>
            </section>
        </main>
    );
}

export default Quiz;
