import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { hello } from './test'
import prisma from './prisma'
import users from './routes/users'
import books from './routes/books'
import borrows from './routes/borrows'
import returns from './routes/returns'
import auth from './auth'

const app = new Hono()

// Apply CORS middleware to allow all origins
app.use('*', cors({ origin: '*' }))

// Mount routes
app.route('/api/auth', auth)
app.route('/api/users', users)
app.route('/api/books', books)
app.route('/api/borrows', borrows)
app.route('/api/returns', returns)

// Health check and example routes
app.get('/', async (c) => {
  // ตัวอย่างการใช้งาน Prisma client
  const users = await prisma.users.findMany()
  return c.json({ message: hello, users })
})

app.get('/greet', (c) => {
  return c.text('Hello from the new greet route!')
})

export default app
