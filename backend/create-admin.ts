import { PrismaClient } from './src/generated/prisma'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function createAdminUser() {
  try {
    const email = 'moji1006@gmail.com'
    const password = '10062302'
    const name = 'momo10'
    
    // Check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email }
    })
    
    if (existingUser) {
      console.log('User already exists:')
      console.log(existingUser)
      return
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)
    
    // Create admin user
    const adminUser = await prisma.users.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'ADMIN',
        status: 'ACTIVE',
        updatedAt: new Date()
      }
    })
    
    console.log('Admin user created successfully:')
    console.log({
      id: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: adminUser.role,
      status: adminUser.status,
      createdAt: adminUser.createdAt
    })
    
  } catch (error) {
    console.error('Error creating admin user:', error)
  } finally {
    await prisma.$disconnect()
  }
}

// Run the function
createAdminUser()