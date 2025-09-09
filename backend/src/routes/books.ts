import { Hono } from 'hono'
import { z } from 'zod'
import prisma from '../prisma'

const app = new Hono()

// Validation schemas
const createBookSchema = z.object({
  title: z.string().min(1),
  author: z.string().min(1),
  isbn: z.string().optional(),
  category: z.string().min(1),
  description: z.string().optional(),
  totalCopies: z.number().int().min(1).default(1),
  available: z.number().int().min(0).optional(),
})

const updateBookSchema = createBookSchema.partial()

// Get all books with optional filtering
app.get('/', async (c) => {
  try {
    const { search, available } = c.req.query()
    
    const where: any = {}
    
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
        { isbn: { contains: search, mode: 'insensitive' } }
      ]
    }
    
    if (available === 'true') {
      where.available = { gt: 0 }
    }

    const books = await prisma.books.findMany({
      where,
      select: {
        id: true,
        title: true,
        author: true,
        isbn: true,
        category: true,
        description: true,
        totalCopies: true,
        available: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { title: 'asc' }
    })

    return c.json(books)
  } catch (error: any) {
    console.error('Error fetching books:', error)
    return c.json({ error: 'Failed to fetch books' }, 500)
  }
})

// Get book by ID
app.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid book ID' }, 400)
  }

  try {
    const book = await prisma.books.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        author: true,
        isbn: true,
        category: true,
        description: true,
        totalCopies: true,
        available: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        borrows: {
          include: {
            users: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        },
        returns: {
          include: {
            users: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      }
    })

    if (!book) {
      return c.json({ error: 'Book not found' }, 404)
    }

    return c.json(book)
  } catch (error: any) {
    console.error('Error fetching book:', error)
    return c.json({ error: 'Failed to fetch book' }, 500)
  }
})

// Create new book
app.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const validatedData = createBookSchema.parse(body)

    const book = await prisma.books.create({
      data: {
        ...validatedData,
        available: validatedData.available || validatedData.totalCopies,
        updatedAt: new Date()
      },
      select: {
        id: true,
        title: true,
        author: true,
        isbn: true,
        category: true,
        description: true,
        totalCopies: true,
        available: true,
        status: true,
        createdAt: true,
      }
    })

    return c.json(book, 201)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.issues }, 400)
    }
    console.error('Error creating book:', error)
    return c.json({ error: 'Failed to create book' }, 500)
  }
})

// Update book
app.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid book ID' }, 400)
  }

  try {
    const body = await c.req.json()
    const validatedData = updateBookSchema.parse(body)

    const book = await prisma.books.update({
      where: { id },
      data: validatedData,
      select: {
        id: true,
        title: true,
        author: true,
        isbn: true,
        category: true,
        description: true,
        totalCopies: true,
        available: true,
        status: true,
        updatedAt: true,
      }
    })

    return c.json(book)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.issues }, 400)
    }
    console.error('Error updating book:', error)
    return c.json({ error: 'Failed to update book' }, 500)
  }
})

// Delete book
app.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid book ID' }, 400)
  }

  try {
    await prisma.books.delete({
      where: { id }
    })

    return c.json({ message: 'Book deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting book:', error)
    return c.json({ error: 'Failed to delete book' }, 500)
  }
})

export default app