import { Hono } from 'hono'
import { z } from 'zod'
import prisma from '../prisma'

const app = new Hono()

// Validation schemas
const createReturnSchema = z.object({
  borrowId: z.number().int().min(1),
  condition: z.enum(['GOOD', 'DAMAGED', 'LOST']).default('GOOD'),
  fineAmount: z.number().int().min(0).default(0),
})

const updateReturnSchema = createReturnSchema.partial()

// Get all return records with optional filtering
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

    const returns = await prisma.returns.findMany({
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
        },
        borrows: {
          select: {
            borrowDate: true,
            dueDate: true,
            returnDate: true,
          }
        }
      },
      orderBy: { returnDate: 'desc' }
    })

    return c.json(returns)
  } catch (error: any) {
    console.error('Error fetching returns:', error)
    return c.json({ error: 'Failed to fetch return records' }, 500)
  }
})

// Get return record by ID
app.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid return ID' }, 400)
  }

  try {
    const returnRecord = await prisma.returns.findUnique({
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
        borrows: {
          include: {
            users: {
              select: {
                id: true,
                name: true,
                email: true,
              }
            }
          }
        }
      }
    })

    if (!returnRecord) {
      return c.json({ error: 'Return record not found' }, 404)
    }

    return c.json(returnRecord)
  } catch (error: any) {
    console.error('Error fetching return:', error)
    return c.json({ error: 'Failed to fetch return record' }, 500)
  }
})

// Create new return record
app.post('/', async (c) => {
  try {
    const body = await c.req.json()
    console.log('Create return - Request body:', body)
    const validatedData = createReturnSchema.parse(body)
    console.log('Create return - Validated data:', validatedData)

    // Check if borrow record exists and is not already returned
    const borrow = await prisma.borrows.findUnique({
      where: { id: validatedData.borrowId },
      include: { returns: true }
    })

    console.log('Create return - Borrow record:', borrow)

    if (!borrow) {
      return c.json({ error: 'Borrow record not found' }, 404)
    }

    if (borrow.returns) {
      return c.json({ error: 'Book has already been returned' }, 400)
    }

    if (borrow.status === 'RETURNED') {
      return c.json({ error: 'Book has already been returned' }, 400)
    }

    // Create return record and update related records
        const returnRecord = await prisma.$transaction(async (tx) => {
          // Create return record
          const newReturn = await tx.returns.create({
            data: {
              borrowId: validatedData.borrowId,
              userId: borrow.userId,
              bookId: borrow.bookId,
              condition: validatedData.condition,
              fineAmount: validatedData.fineAmount,
              status: 'COMPLETED',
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
              },
              borrows: {
                select: {
                  borrowDate: true,
                  dueDate: true,
                }
              }
            }
          })
    
          // Update borrow record status
          await tx.borrows.update({
            where: { id: validatedData.borrowId },
            data: {
              status: 'RETURNED',
              returnDate: new Date(),
            }
          })
    
          // Update book availability
          await tx.books.update({
            where: { id: borrow.bookId },
            data: {
              available: { increment: 1 }
            }
          })
    
          return newReturn
        })

    return c.json(returnRecord, 201)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      console.error('Create return - Validation error:', error.issues)
      return c.json({ error: error.issues }, 400)
    }
    console.error('Create return - Error:', error)
    return c.json({ error: 'Failed to create return record' }, 500)
  }
})

// Update return record
app.put('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid return ID' }, 400)
  }

  try {
    const body = await c.req.json()
    const validatedData = updateReturnSchema.parse(body)

    const returnRecord = await prisma.returns.update({
      where: { id },
      data: validatedData,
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
        },
        borrows: {
          select: {
            borrowDate: true,
            dueDate: true,
            returnDate: true,
          }
        }
      }
    })

    return c.json(returnRecord)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return c.json({ error: error.issues }, 400)
    }
    console.error('Error updating return:', error)
    return c.json({ error: 'Failed to update return record' }, 500)
  }
})

// Delete return record
app.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'))
  
  if (isNaN(id)) {
    return c.json({ error: 'Invalid return ID' }, 400)
  }

  try {
    const returnRecord = await prisma.returns.findUnique({
      where: { id },
      include: { borrows: true }
    })

    if (!returnRecord) {
      return c.json({ error: 'Return record not found' }, 404)
    }

    await prisma.$transaction(async (tx) => {
      // Delete return record
      await tx.returns.delete({
        where: { id }
      })

      // Update borrow record status back to BORROWED
      await tx.borrows.update({
        where: { id: returnRecord.borrowId },
        data: {
          status: 'BORROWED',
          returnDate: null,
        }
      })

      // Update book availability (decrement since we're undoing the return)
      await tx.books.update({
        where: { id: returnRecord.bookId },
        data: {
          available: { decrement: 1 }
        }
      })
    })

    return c.json({ message: 'Return record deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting return:', error)
    return c.json({ error: 'Failed to delete return record' }, 500)
  }
})

export default app