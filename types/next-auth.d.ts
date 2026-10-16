import NextAuth from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      name: string
      email: string
      studentId: string
      major: string
      level: number
      role: string
      permissions: string[]
    }
  }

  interface User {
    id: string
    name: string
    studentId: string
    major: string
    level: number
    role: string
    permissions: string[]
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    studentId: string
    major: string
    level: number
    role: string
    permissions: string[]
  }
}
