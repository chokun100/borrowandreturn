import { Hono } from 'hono'
import { z } from 'zod'
import prisma from '../prisma'

const app = new Hono()

// Validation schemas
const createBorrowSchema = z.object({
  bookId: z.number().int().min(1),
  userId: z.number().int().min(1),
  dueDate: z.string().datetime(),
})

const updateBorrowSchema = z.object({
  status: z.enum(['BORROWED', 'RETURNED', 'OVERDUE']).optional(),
  returnDate: z.string().datetime().optional(),
})

// Get all borrow records with optional filtering
app.get('/', async (c) => {
  try {
    const { status, userId, bookId } = c.req.query()
    
    const where: any = {}
    
    if (status) {
      where.status = status
    }
    
    if (userId) {
      where.userId = parseInt(userId)
    }
    
    if (bookId) {
      where.bookId = parseInt(bookId)
    }

    const borrows = await prisma.borrows.findMany({
      where,
      include: {
        books: {
          select: {
            id: true,
            title: true,
            author: true,
          }
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        }
      },
      orderBy: { borrowDate: 'desc' }
    })

    return c.json(borrows)
  } catch (error: any) {
    console.error('Error fetching borrows:', error)
    return c.json({ error: 'Failed to fetch borrow records' }, 500)
  }
})

// Get borrow record by ID
app.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid borrow ID' }, 400)
  }

  try {
    const borrow = await prisma.borrows.findUnique({
      where: { id },
      include: {
        books: {
          select: {
            id: true,
            title: true,
            author: true,
            isbn: true,
            category: true,
          }
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          }
        },
        returns: true
      }
    })

    if (!borrow) {
      return c.json({ error: 'Borrow record not found' }, 404)
    }

    return c.json(borrow)
  } catch (error: any) {
    console.error('Error fetching borrow:', error)
    return c.json({ error: 'Failed to fetch borrow record' }, 500)
  }
})

// Create new borrow record
app.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const validatedData = createBorrowSchema.parse(body)

    // Check if book is available
    const book = await prisma.books.findUnique({
      where: { id: validatedData.bookId }
    })

    if (!book) {
      return c.json({ error: 'Book not found' }, 404)
    }

    if (book.available <= 0) {
      return c.json({ error: 'Book is not available for borrowing' }, 400)
    }

    // Check if user exists
    const user = await prisma.users.findUnique({
      where: { id: validatedData.userId }
    })

    if (!user) {
      return c.json({ error: 'User not found' }, 404)
    }

    // Create borrow record and update book availability
    const borrow = await prisma.$transaction(async (tx) => {
      const newBorrow = await tx.borrows.create({
        data: {
          bookId: validatedData.bookId,
          userId: validatedData.userId,
          dueDate: new Date(validatedData.dueDate),
          updatedAt: new Date()
        },
        include: {
          books: {
            select: {
              id: true,
              title: true,
              author: true,
            }
          },
          users: {
            select: {
              id: true,
              name: true,
              email: true,
            }
          }
        }
      })

      // Update book availability
      await tx.books.update({
        where: { id: validatedData.bookId },
        data: {
          available: { decrement: 1 }
        }
      })

      return newBorrow
    })

    return c.json(borrow, 201)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.issues }, 400)
    }
    console.error('Error creating borrow:', error)
    return c.json({ error: 'Failed to create borrow record' }, 500)
  }
})

// Update borrow record
app.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid borrow ID' }, 400)
  }

  try {
    const body = await c.req.json()
    const validatedData = updateBorrowSchema.parse(body)

    const borrow = await prisma.borrows.update({
      where: { id },
      data: validatedData.returnDate 
        ? { ...validatedData, returnDate: new Date(validatedData.returnDate) }
        : validatedData,
      include: {
        books: {
          select: {
            id: true,
            title: true,
            author: true,
          }
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        }
      }
    })

    return c.json(borrow)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.issues }, 400)
    }
    console.error('Error updating borrow:', error)
    return c.json({ error: 'Failed to update borrow record' }, 500)
  }
})

// Delete borrow record
app.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid borrow ID' }, 400)
  }

  try {
    const borrow = await prisma.borrows.findUnique({
      where: { id },
      include: { returns: true }
    })

    if (!borrow) {
      return c.json({ error: 'Borrow record not found' }, 404)
    }

    if (borrow.returns) {
      return c.json({ error: 'Cannot delete borrow record with associated return' }, 400)
    }

    await prisma.$transaction(async (tx) => {
      await tx.borrows.delete({
        where: { id }
      })

      // Restore book availability if not returned
      if (borrow.status === 'BORROWED') {
        await tx.books.update({
          where: { id: borrow.bookId },
          data: {
            available: { increment: 1 }
          }
        })
      }
    })

    return c.json({ message: 'Borrow record deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting borrow:', error)
    return c.json({ error: 'Failed to delete borrow record' }, 500)
  }
})

export default app