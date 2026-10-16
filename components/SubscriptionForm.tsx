"use client"

import { useState } from 'react'
import { ApiClientError, apiFetch } from '@/lib/api/client'
import TurnstileWidget from '@/components/inquiry/TurnstileWidget'

interface SubscriptionFormProps {
  className?: string
}

export default function SubscriptionForm({ className = "" }: SubscriptionFormProps) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [turnstileToken, setTurnstileToken] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email || !emailRegex.test(email)) {
      setError('请输入有效的邮箱地址')
      return
    }

    if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !turnstileToken) {
      setError('请完成人机验证')
      return
    }

    setLoading(true)

    try {
      await apiFetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, turnstileToken }),
      })
      setSuccess(true)
      setEmail('')
      setTimeout(() => {
        setSuccess(false)
      }, 3000)
    } catch (err) {
      console.error('Subscription error:', err)
      setError(err instanceof ApiClientError ? err.message : '网络错误，请稍后再试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`w-full ${className}`}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="请输入您的邮箱地址"
            className="h-11 w-full rounded-sm border border-white/20 bg-white/5 px-4 text-sm text-paper placeholder:text-paper/40 focus:border-brass focus:outline-none focus:ring-1 focus:ring-brass"
            disabled={loading || success}
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading || success}
          className="inline-flex h-11 items-center justify-center rounded-sm bg-brass px-6 text-sm font-medium text-ink transition-colors hover:bg-brass-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? '订阅中...' : success ? '已订阅' : '订阅'}
        </button>
      </form>

      <div className="mt-3">
        <TurnstileWidget onToken={setTurnstileToken} onExpire={() => setTurnstileToken('')} />
      </div>

      {success && (
        <div className="mt-4 border border-brass/40 bg-white/5 px-4 py-3 text-left">
          <p className="text-sm font-medium text-paper">订阅成功</p>
          <p className="mt-1 text-xs text-paper/65">
            若已配置邮件服务，您将收到确认信。我们会第一时间为您推送最新演出信息。
          </p>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-start justify-between gap-3 border border-red-400/30 bg-red-950/20 px-4 py-3 text-left">
          <p className="text-sm text-red-200">{error}</p>
          <button
            type="button"
            onClick={() => setError('')}
            className="shrink-0 text-xs text-red-200/80 hover:text-red-100"
          >
            关闭
          </button>
        </div>
      )}
    </div>
  )
}
