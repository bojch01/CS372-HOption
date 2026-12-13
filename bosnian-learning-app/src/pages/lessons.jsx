import { Link } from 'react-router-dom';
import lessons from '../data/lessons';
import vocabulary from '../data/vocab';

function Lessons() {
    return (
        <main className="lessons-page">
            <section className="lessons-header">
                <p className="eyebrow">START LEARNING</p>
                <h1>Explore Lessons</h1>
                <p>
                    Build your Bosnian vocabulary one lesson at a time.
                    Choose a topic below to get started!
                </p>
            </section>

            <section className="lessons-grid">
                {lessons.map((lesson) => (
                    <div className="lesson-card" key={lesson.id}>
                        

                        <span className="lesson-level">
                            {lesson.level}
                        </span>

                        <h2>
                            Lesson {lesson.id}: {lesson.title}
                        </h2>

                        <p>{lesson.description}</p>

                        <p className="vocabulary-count">
                            {vocabulary[lesson.id]?.length || 0} words
                        </p>

                        <Link
                            to={`/lessons/${lesson.id}`}
                            className="lesson-button"
                        >
                            Start Lesson →
                        </Link>
                    </div>
                ))}
            </section>
        </main>
    );
}

export default Lessons;
