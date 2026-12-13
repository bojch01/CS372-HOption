import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import lessons from '../data/lessons';
import practiceQuestions from '../data/practiceQuestions';

function PracticeQuiz() {
    const { id } = useParams();

    const lesson = lessons.find(
        (item) => item.id === Number(id)
    );

    const questions = practiceQuestions[id];

    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [score, setScore] = useState(0);
    const [finished, setFinished] = useState(false);

    if (!lesson || !questions) {
        return (
            <main className="quiz-page">
                <h1>Practice activity not found</h1>
                <Link to="/lessons">Back to Lessons</Link>
            </main>
        );
    }

    const currentQuestion = questions[currentIndex];
    const isCorrect = selectedAnswer === currentQuestion.answer;

    function selectAnswer(option) {
        if (selectedAnswer !== null) return;

        setSelectedAnswer(option);

        if (option === currentQuestion.answer) {
            setScore((previousScore) => previousScore + 1);
        }
    }

    function nextQuestion() {
        if (currentIndex === questions.length - 1) {
            setFinished(true);
        } else {
            setCurrentIndex((index) => index + 1);
            setSelectedAnswer(null);
        }
    }

    function restartQuiz() {
        setCurrentIndex(0);
        setSelectedAnswer(null);
        setScore(0);
        setFinished(false);
    }

    if (finished) {
        return (
            <main className="quiz-page">
                <section className="quiz-result">

                    <h1>Practice Complete!</h1>

                    <p>
                        You got {score} out of {questions.length} questions correct.
                    </p>

                    <h2>
                        {Math.round((score / questions.length) * 100)}%
                    </h2>

                    <button
                        className="lesson-button"
                        onClick={restartQuiz}
                    >
                        Try Again
                    </button>

                    <Link
                        to={`/lessons/${id}/final`}
                        className="lesson-button"
                    >
                        Take Quiz →
                    </Link>

                    <Link
                        to={`/lessons/${id}`}
                        className="back-link"
                    >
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
            <Link to={`/lessons/${id}`} className="back-link">
                ← Back to Flashcards
            </Link>

            <section className="quiz-container">
                <div className="quiz-heading">
                    <span className="lesson-label">PRACTICE ACTIVITY</span>
                    <h1>{lesson.title}</h1>
                    <p>Choose the correct answer.</p>
                </div>

                <div className="quiz-progress-info">
                    <span>Question {currentIndex + 1} of {questions.length}</span>
                    <strong>Score: {score}</strong>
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
                        {currentQuestion.options.map((option) => {
                            let answerClass = '';

                            if (selectedAnswer !== null) {
                                if (option === currentQuestion.answer) {
                                    answerClass = 'correct';
                                } else if (option === selectedAnswer) {
                                    answerClass = 'incorrect';
                                }
                            }

                            return (
                                <button
                                    key={option}
                                    className={`answer-option ${answerClass}`}
                                    onClick={() => selectAnswer(option)}
                                    disabled={selectedAnswer !== null}
                                >
                                    {option}
                                </button>
                            );
                        })}
                    </div>

                    {selectedAnswer !== null && (
                        <div className={`quiz-feedback ${isCorrect ? 'correct-feedback' : 'incorrect-feedback'}`}>
                            <strong>
                                {isCorrect ? 'Correct!' : 'Not quite!'}
                            </strong>

                            <p>
                                {isCorrect
                                    ? 'Great job!'
                                    : `The correct answer is "${currentQuestion.answer}".`}
                            </p>
                        </div>
                    )}

                    {selectedAnswer !== null && (
                        <button
                            className="lesson-button next-question-button"
                            onClick={nextQuestion}
                        >
                            {currentIndex === questions.length - 1
                                ? 'See Results'
                                : 'Next Question →'}
                        </button>
                    )}
                </div>
            </section>
        </main>
    );
}

export default PracticeQuiz;