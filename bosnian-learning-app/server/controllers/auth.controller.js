import bcrypt from 'bcrypt';
import { supabase } from '../lib/supabase.js';
import jwt from 'jsonwebtoken';

//creates cookie
function setAuthCookie(res, token) {
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 1000,
        path: '/'
    });
}
//signing up
async function register(req, res) {
    try {
        const { first_name, last_name, email, password } = req.body;

        if (!first_name || !last_name || !email || !password) {
            return res.status(400).json({
                error: 'Please complete all required fields.'
            });
        }

        const fixedEmail = email.trim().toLowerCase();

        if (password.length < 8) {
            return res.status(400).json({
                error: 'Password must be at least 8 characters.'
            });
        }

        //checks if user already exists
        const { data: existingUser, error: lookupError } = await supabase
            .from('users')
            .select('id')
            .eq('email', fixedEmail)
            //supabase specfic
            //ensures only one row is returned at most
            .maybeSingle();

        if (lookupError) {
            console.error('User lookup failed:', lookupError.message);
            return res.status(500).json({
                error: 'Could not check existing accounts.'
            });
        }

        if (existingUser) {
            return res.status(409).json({
                error: 'An account with this email already exists.'
            });
        }

        //10 salt rounds
        const password_hash = await bcrypt.hash(password, 10);

        //insert user into supabase
        const { data: user, error: insertError } = await supabase
            .from('users')
            .insert({
                first_name: first_name.trim(),
                last_name: last_name.trim(),
                email: fixedEmail,
                password_hash
            })
            .select('id, first_name, last_name, email')
            //returns one row exactly
            .single();

        if (insertError) {
            console.error('User registration failed:', insertError.message);
            return res.status(500).json({
                error: 'Could not create account.'
            });
        }
        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is not configured.');
            return res.status(500).json({
                error: 'Server configuration error.'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { sub: String(user.id) },
            process.env.JWT_SECRET,
            { expiresIn: '1hr' }
        );

        setAuthCookie(res, token);


        return res.status(201).json({
            message: 'Account created successfully!',
            user
        });
    } catch (error) {
        console.error('Registration error:', error.message);
        return res.status(500).json({
            error: 'An unexpected error occurred.'
        });
    }
}
//logging in
async function login(req, res) {
    try {
        const { email, password } = req.body;

        
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                error: 'Email and password are required.'
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error('JWT_SECRET is not configured.');
            return res.status(500).json({
                error: 'Server configuration error.'
            });
        }

        const fixedEmail = email.trim().toLowerCase();

        //searches for existing user
        const { data: user, error } = await supabase
            .from('users')
            .select('id, first_name, last_name, email, password_hash')
            .eq('email', fixedEmail)
            .maybeSingle();

        if (error) {
            console.error('Login lookup failed:', error.message);
            return res.status(500).json({
                error: 'Could not log in at this time.'
            });
        }

        if (!user) {
            return res.status(401).json({
                error: 'Invalid email.'
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                error: 'Invalid password.'
            });
        }
    
        //generates JWT token
        const token = jwt.sign(
            { sub: String(user.id) },
            process.env.JWT_SECRET,
            { expiresIn: '1hr' }
        );

        setAuthCookie(res, token);

        return res.status(200).json({
            message: 'Login successful.',
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error.message);
        return res.status(500).json({
            error: 'An unexpected error occurred.'
        });
    }
}

function logout(req, res) {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/'
    });

    return res.status(200).json({
        message: 'Logged out successfully.'
    });
}

export { register, login, logout };