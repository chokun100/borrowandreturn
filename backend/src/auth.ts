import { Hono } from 'hono'
import { z } from 'zod'
import * as jwt from 'jsonwebtoken'
import * as bcrypt from 'bcryptjs'
import prisma from './prisma'

const app = new Hono()

// JWT secret - ใน production ควรใช้ environment variable
const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required')
}

// Validation schemas
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  role: z.enum(['ADMIN', 'USER']).optional().default('USER'),
})

// Login endpoint
app.post('/login', async (c) => {
  try {
    const body = await c.req.json()
    const validatedData = loginSchema.parse(body)

    // Find user by email
    const user = await prisma.users.findUnique({
      where: { email: validatedData.email }
    })

    if (!user) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    // ตรวจสอบ password ด้วย bcrypt
    const isPasswordValid = await bcrypt.compare(validatedData.password, user.password)
    
    if (!isPasswordValid) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    // Create JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return c.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      }
    })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.issues }, 400)
    }
    console.error('Login error:', error)
    return c.json({ error: 'Login failed' }, 500)
  }
})

// Register endpoint
app.post('/register', async (c) => {
  try {
    const body = await c.req.json()
    const validatedData = registerSchema.parse(body)

    // Check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email: validatedData.email }
    })

    if (existingUser) {
      return c.json({ error: 'User already exists' }, 409)
    }

    // Hash password ก่อนบันทึก
    const hashedPassword = await bcrypt.hash(validatedData.password, 12)

    // Create new user
    const user = await prisma.users.create({
      data: {
        email: validatedData.email,
        password: hashedPassword,
        name: validatedData.name,
        role: validatedData.role,
        updatedAt: new Date()
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      }
    })

    // Create JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return c.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      }
    }, 201)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.issues }, 400)
    }
    console.error('Registration error:', error)
    return c.json({ error: 'Registration failed' }, 500)
  }
})

// Verify token middleware
export const authMiddleware = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Authorization header required' }, 401)
  }

  const token = authHeader.substring(7)

  try {
    const payload = jwt.verify(token, JWT_SECRET) as any
    c.set('user', payload)
    await next()
  } catch (error) {
    return c.json({ error: 'Invalid or expired token' }, 401)
  }
}

// Admin middleware
export const adminMiddleware = async (c: any, next: any) => {
  const user = c.get('user')
  
  if (user.role !== 'ADMIN') {
    return c.json({ error: 'Admin access required' }, 403)
  }

  await next()
}

app.get('/greet', (c) => {
  const name = c.req.query('name') || 'World'
  return c.json({
    message: `Hello, ${name}!`,
    timestamp: new Date().toISOString()
  })
})

export default app