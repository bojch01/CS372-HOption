import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './login';
import Register from './register';
import Navigation from './components/navigation';
import Overview from './pages/overview';
import Lessons from './pages/lessons';
import Lesson from './pages/lesson';
import Practice from './pages/practice';
import Quiz from './pages/quiz';
import Progress from './pages/progress';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/overview" element={
                    <>
                        <Navigation />
                        <Overview />
                    </>
                } />

                <Route path="/lessons" element={
                    <>
                        <Navigation />
                        <Lessons />
                    </>
                } />

                <Route path="/lessons/:id" element={
                    <>
                        <Navigation />
                        <Lesson />
                    </>
                } />

                <Route path="/lessons/:id/practice" element={
                    <>
                        <Navigation />
                        <Practice />
                    </>
                } />

                <Route path="/lessons/:id/final" element={
                    <>
                        <Navigation />
                        <Quiz />
                    </>
                } />

                <Route path="/progress" element={
                    <>
                        <Navigation />
                        <Progress />
                    </>
                } />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
