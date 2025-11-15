import express from 'express';
import cors from 'cors';
import { dbGet, dbAll } from './database';
import { AuthService } from './auth';
import { CalculationService } from './calculations';
import { CreateCalculationRequest, LoginRequest, RegisterRequest } from './types';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Create service instances
const authService = new AuthService();
const calculationService = new CalculationService();

// Auth middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const user = authService.verifyToken(token);
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Debug route to create users
app.post('/api/debug/create-user', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    // Check if user exists
    const existingUser = await dbGet<any>('SELECT id, username FROM users WHERE username = ?', [username]);

    if (existingUser) {
      return res.json({ 
        message: 'User already exists', 
        user: existingUser 
      });
    }

    // Create new user
    const result = await authService.register({ username, password });
    
    res.json({ 
      message: 'User created successfully', 
      user: result.user 
    });
    
  } catch (error: any) {
    console.error('Debug create user error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Debug route to list all users
app.get('/api/debug/users', async (req, res) => {
  try {
    const users = await dbAll<any>('SELECT id, username, created_at FROM users');
    res.json({ users });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Auth routes
app.post('/api/register', async (req, res) => {
  try {
    const userData: RegisterRequest = req.body;
    const result = await authService.register(userData);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const credentials: LoginRequest = req.body;
    const result = await authService.login(credentials);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Calculation routes
app.get('/api/calculations', async (req, res) => {
  try {
    const calculations = await calculationService.getCalculationTree();
    res.json(calculations);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/calculations', authenticateToken, async (req: any, res) => {
  try {
    const calculationData: CreateCalculationRequest = req.body;
    const calculation = await calculationService.createCalculation(req.user.userId, calculationData);
    res.json(calculation);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/calculations/tree', async (req, res) => {
  try {
    const calculations = await calculationService.getCalculationTree();
    res.json(calculations);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});