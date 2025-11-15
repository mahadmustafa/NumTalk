import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { dbRun, dbGet, dbAll } from './database';
import { User, LoginRequest, RegisterRequest } from './types';

const JWT_SECRET = 'numtalk-secret-key-change-in-production';

export class AuthService {
  async register(userData: RegisterRequest): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const { username, password } = userData;

    console.log(`Attempting to register user: ${username}`);

    // Check if user exists
    const existingUser = await dbGet<{ id: number }>('SELECT id FROM users WHERE username = ?', [username]);
    
    if (existingUser) {
      console.log(`User ${username} already exists`);
      throw new Error('User already exists');
    }

    // Hash password and create user
    const hashedPassword = await bcrypt.hash(password, 12);
    
    console.log(`Creating user: ${username}`);
    const result = await dbRun(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username, hashedPassword]
    );

    console.log('Insert result:', result);

    if (!result.lastID) {
      throw new Error('Failed to create user - no ID returned');
    }

    const userInfo: Omit<User, 'password'> = {
      id: result.lastID,
      username,
      created_at: new Date().toISOString()
    };

    const token = jwt.sign(
      { userId: userInfo.id, username: userInfo.username }, 
      JWT_SECRET, 
      { expiresIn: '24h' }
    );

    console.log(`Successfully registered user: ${username} with ID: ${userInfo.id}`);
    return { user: userInfo, token };
  }

  async login(credentials: LoginRequest): Promise<{ user: Omit<User, 'password'>; token: string }> {
    const { username, password } = credentials;

    console.log(`Attempting login for user: ${username}`);

    const user = await dbGet<any>('SELECT * FROM users WHERE username = ?', [username]);
    
    if (!user) {
      console.log(`User ${username} not found in database`);
      throw new Error('User not found');
    }

    console.log(`Found user: ${user.username}, ID: ${user.id}`);

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      console.log(`Invalid password for user: ${username}`);
      throw new Error('Invalid password');
    }

    const userInfo: Omit<User, 'password'> = {
      id: user.id,
      username: user.username,
      created_at: user.created_at
    };

    const token = jwt.sign(
      { userId: userInfo.id, username: userInfo.username }, 
      JWT_SECRET, 
      { expiresIn: '24h' }
    );
    
    console.log(`Login successful for user: ${username}`);
    return { user: userInfo, token };
  }

  verifyToken(token: string): { userId: number; username: string } {
    try {
      return jwt.verify(token, JWT_SECRET) as { userId: number; username: string };
    } catch (error) {
      console.error('Token verification failed:', error);
      throw new Error('Invalid token');
    }
  }
}