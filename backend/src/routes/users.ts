import { Hono } from 'hono'
import { z } from 'zod'
import prisma from '../prisma'
import { authMiddleware, adminMiddleware } from '../auth'

const app = new Hono()

// Apply auth middleware to all routes
app.use('*', authMiddleware)
app.use('*', adminMiddleware)

// Validation schemas
const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  password: z.string().min(6),
  role: z.enum(['ADMIN', 'USER']).optional(),
})

const updateUserSchema = createUserSchema.partial()

// Get all users
app.get('/', async (c) => {
  try {
    const users = await prisma.users.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' }
    })
    return c.json(users)
  } catch (error) {
    console.error('Error fetching users:', error)
    return c.json({ error: 'Failed to fetch users' }, 500)
  }
})

// Get user by ID
app.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400)
  }

  try {
    const user = await prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        borrows: {
          include: {
            books: {
              select: {
                id: true,
                title: true,
                author: true
              }
            }
          }
        },
        returns: {
          include: {
            books: {
              select: {
                id: true,
                title: true,
                author: true
              }
            },
            borrows: {
              select: {
                borrowDate: true,
                dueDate: true
              }
            }
          }
        }
      }
    })

    if (!user) {
      return c.json({ error: 'User not found' }, 404)
    }

    return c.json(user)
  } catch (error) {
    console.error('Error fetching user:', error)
    return c.json({ error: 'Failed to fetch user' }, 500)
  }
})

// Create new user
app.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const validatedData = createUserSchema.parse(body)

    // Check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email: validatedData.email }
    })

    if (existingUser) {
      return c.json({ error: 'User already exists' }, 409)
    }

    const user = await prisma.users.create({
      data: {
        ...validatedData,
        // In a real app, you should hash the password
        password: validatedData.password,
        updatedAt: new Date()
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
      }
    })

    return c.json(user, 201)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.issues }, 400)
    }
    console.error('Error creating user:', error)
    return c.json({ error: 'Failed to create user' }, 500)
  }
})

// Update user
app.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400)
  }

  try {
    const body = await c.req.json()
    const validatedData = updateUserSchema.parse(body)

    // Check if email is being changed and if it already exists
    if (validatedData.email) {
      const existingUser = await prisma.users.findUnique({
        where: { email: validatedData.email }
      })
      
      if (existingUser && existingUser.id !== id) {
        return c.json({ error: 'Email already exists' }, 409)
      }
    }

    const user = await prisma.users.update({
      where: { id },
      data: validatedData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        updatedAt: true,
      }
    })

    return c.json(user)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.issues }, 400)
    }
    console.error('Error updating user:', error)
    return c.json({ error: 'Failed to update user' }, 500)
  }
})

// Delete user
app.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid user ID' }, 400)
  }

  try {
    await prisma.users.delete({
      where: { id }
    })

    return c.json({ message: 'User deleted successfully' })
  } catch (error) {
    console.error('Error deleting user:', error)
    return c.json({ error: 'Failed to delete user' }, 500)
  }
})

export default app