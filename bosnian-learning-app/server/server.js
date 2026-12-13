import 'dotenv/config';
import app from './app.js';

const REQUIRED_ENV = [
    'SUPABASE_URL',
    'SUPABASE_SECRET_KEY',
    'JWT_SECRET'
];

const missing = REQUIRED_ENV.filter((name) => !process.env[name]);

if (missing.length > 0) {
    console.error(`Missing ${missing.join(', ')} in server/.env.`);
    process.exit(1);
}

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is listening at http://localhost:${PORT}`);
});
