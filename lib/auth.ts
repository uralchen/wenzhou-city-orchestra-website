import NextAuth, { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from '@/lib/db/prisma'
import { assertProductionEnv } from '@/lib/env'

assertProductionEnv()

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        studentId: { label: "学号", type: "text" },
        password: { label: "密码", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.studentId || !credentials?.password) {
          return null
        }

        // 首先尝试查找新的User模型（管理员、教务处等）
        const user = await prisma.user.findUnique({
          where: { username: credentials.studentId },
          include: { role: { include: { permissions: true } } }
        })

        if (user) {
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.passwordHash
          )

          if (isPasswordValid) {
            return {
              id: user.id.toString(),
              name: user.name,
              studentId: user.username,
              major: "",
              level: 1,
              role: user.role?.name || "student",
              permissions: user.role?.permissions?.map(p => p.permission) || []
            } as any
          }
        }

        // 如果新User模型中没有找到，尝试查找学生
        const student = await prisma.student.findUnique({
          where: { studentId: credentials.studentId }
        })

        if (student) {
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            student.passwordHash
          )

          if (isPasswordValid) {
            return {
              id: student.id.toString(),
              name: student.name,
              studentId: student.studentId,
              major: student.major || "",
              level: student.level || 1,
              role: "student",
              permissions: []
            } as any
          }
        }

        // 如果学生不存在或密码错误，尝试查找教师
        const teacher = await prisma.teacher.findUnique({
          where: { teacherId: credentials.studentId }
        })

        if (teacher) {
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            teacher.passwordHash
          )

          if (isPasswordValid) {
            return {
              id: teacher.id.toString(),
              name: teacher.name,
              studentId: teacher.teacherId,
              major: teacher.department || "",
              level: 1,
              role: "teacher",
              permissions: []
            } as any
          }
        }

        return null
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.studentId = user.studentId
        token.major = user.major
        token.level = user.level
        token.role = user.role
        token.permissions = user.permissions
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub || ""
        session.user.studentId = token.studentId || ""
        session.user.major = token.major || ""
        session.user.level = token.level || 1
        session.user.role = token.role || "student"
        session.user.permissions = token.permissions || []
      }
      return session
    }
  },
  jwt: {
    maxAge: 60 * 60 * 24, // 24 hours
  },
  session: {
    strategy: "jwt" as const,
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/academy/login"
  },
  // HTTP 内测阶段不能开 Secure Cookie，否则浏览器会丢弃会话（登录后“没反应”）
  useSecureCookies: (process.env.NEXTAUTH_URL || '').startsWith('https://'),
  secret: process.env.NEXTAUTH_SECRET
}
