import dns from "node:dns";


if (process.env.NODE_ENV === "development") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}
import { betterAuth } from 'better-auth'
import { mongodbAdapter } from 'better-auth/adapters/mongodb'
import { MongoClient } from 'mongodb'



const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017'
const globalForMongo = globalThis
const client = globalForMongo.__mygymMongoClient || new MongoClient(uri)

if (!globalForMongo.__mygymMongoClient) {
  globalForMongo.__mygymMongoClient = client
  if (process.env.MONGODB_URI) {
    client.connect().catch((error) => {
      console.error('MongoDB connection error for Better Auth:', error)
    })
  }
}

const db = client.db('mygym_db')

const socialProviders =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
      }
    : undefined

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  ...(socialProviders ? { socialProviders } : {}),
  user: {
    additionalFields: {
      role: {
        type: 'string',
        defaultValue: 'user',
        input: true,
      },
      status: {
        type: 'string',
        defaultValue: 'active',
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: user.role === 'trainer' ? 'trainer' : 'user',
            status: 'active',
          },
        }),
      },
    },
  },
})
