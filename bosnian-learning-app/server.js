import app from './server/app.js';
import express from 'express';

const server = express();
server.use(app);

export default app;