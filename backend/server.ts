import app from './src/index'

const port = parseInt(process.env.PORT || '3013')
const server = Bun.serve({
  port: port,
  fetch: app.fetch,
})

console.log(`Server is running on port ${port}`)