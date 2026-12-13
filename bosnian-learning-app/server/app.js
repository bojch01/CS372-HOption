import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes.js';
import progressRoutes from './routes/progress.routes.js';

const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));         
app.use(express.json());  
app.use(cookieParser());

app.get('/', (req, res) => res.send('Hello, Ucimo!'));

app.use('/auth', authRoutes);

app.use('/progress', progressRoutes);

export default app;