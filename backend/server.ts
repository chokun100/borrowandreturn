import app from './src/index'

const port = 3014 // Use a different port to avoid conflicts
const server = Bun.serve({
  port: port,
  fetch: app.fetch,
})

console.log(`Server is running on port ${port}`)
console.log(`API available at http://localhost:${port}/api`)