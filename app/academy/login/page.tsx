"use client"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { signIn, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

const fieldClass =
  'w-full rounded-sm border border-border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:border-navy focus:outline-none focus:ring-2 focus:ring-navy/15'

export default function AcademyLoginPage() {
  const [formData, setFormData] = useState({
    studentId: '',
    password: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "authenticated") {
      const role = session?.user?.role
      if (role === "student") {
        router.push("/academy/student")
        return
      }
      if (role === "teacher") {
        router.push("/academy/teacher")
        return
      }
      if (role === "student_affairs") {
        router.push("/academy/student-affairs")
        return
      }
      router.push("/academy/portal")
    }
  }, [status, session, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (error) setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const csrfResponse = await fetch('/api/auth/csrf')
      const csrfData = await csrfResponse.json()
      
      const result = await signIn('credentials', {
        studentId: formData.studentId,
        password: formData.password,
        csrfToken: csrfData.csrfToken,
        redirect: false
      })

      if (result?.error) {
        setError('学号或密码错误')
      } else if (result?.ok) {
        window.location.reload()
      }
    } catch {
      setError('登录失败，请重试')
    } finally {
      setIsLoading(false)
    }
  }

  if (status === "loading" || status === "authenticated") {
    return (
      <div className="page-shell flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-navy border-t-transparent" />
          <p className="mt-4 text-sm text-muted">
            {status === "authenticated" ? '正在跳转...' : '正在检查登录状态...'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-shell relative flex min-h-[70vh] items-center justify-center py-16">
      <LoginBg />
      <div className="container-page relative w-full max-w-md">
        <div className="border border-border bg-surface p-8 sm:p-10">
          <div className="mb-8">
            <p className="eyebrow">Sign in</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">温城交乐队学院</h1>
            <p className="body-muted mt-2 text-sm">学生 / 教师 / 教务登录</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="studentId" className="mb-1.5 block text-sm font-medium text-ink">
                学号/工号
              </label>
              <input
                id="studentId"
                name="studentId"
                type="text"
                required
                value={formData.studentId}
                onChange={handleInputChange}
                className={fieldClass}
                placeholder="请输入学号或工号"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink">
                密码
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className={fieldClass}
                placeholder="请输入密码"
              />
            </div>

            {error && (
              <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-academy w-full disabled:opacity-50"
            >
              {isLoading ? '登录中...' : '登录'}
            </button>
          </form>

          <div className="mt-8 border-t border-border pt-6">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">测试账号</p>
            <div className="mt-3 space-y-1 text-xs text-muted">
              <p>学生：2025001 / 123456</p>
              <p>教师：T01 / 123456</p>
              <p>教务：dean / 123456</p>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-muted">
            还没有账号？{' '}
            <Link href="/academy/apply" className="font-medium text-navy hover:text-navy-soft">
              立即报名
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

function LoginBg() {
  const [bg, setBg] = useState<string | null>(null)
  useEffect(() => {
    fetch('/api/content-map').then(r => r.json()).then((json) => {
      const cm = json.success ? json.data : json
      setBg(cm?.studentPortal?.loginBg || null)
    }).catch(() => {})
  }, [])
  if (!bg) return null
  return (
    <div className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bg})` }} />
      <div className="absolute inset-0 bg-paper/80" />
    </div>
  )
}
