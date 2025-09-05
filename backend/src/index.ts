import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { hello } from './test'
import prisma from './prisma'

const app = new Hono()

// Apply CORS middleware to allow all origins
app.use('*', cors({ origin: '*' }))

app.get('/', async (c) => {
  // ตัวอย่างการใช้งาน Prisma client
  const users = await prisma.user.findMany()
  return c.json({ message: hello, users })
})

app.get('/greet', (c) => {
  return c.text('Hello from the new greet route!')
})

export default app
