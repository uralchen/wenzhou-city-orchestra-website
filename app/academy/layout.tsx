import { Metadata } from 'next'
import AcademyLayoutClient from '@/components/academy/AcademyLayoutClient'

export const metadata: Metadata = {
  title: '温城交乐队学院',
  description: '温州城交交响乐团学院管理系统',
}

export default function AcademyLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AcademyLayoutClient>{children}</AcademyLayoutClient>
}
