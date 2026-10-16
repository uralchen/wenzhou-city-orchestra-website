import type { LucideIcon } from 'lucide-react'
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  ScrollText,
  Settings,
  Shield,
  Upload,
  UserCog,
  Users,
} from 'lucide-react'

export type AcademyPortalSection = 'admin' | 'student' | 'teacher' | 'student-affairs'

export type AcademyNavItem = {
  href: string
  label: string
  icon: LucideIcon
  exact?: boolean
}

export type AcademyNavGroup = {
  label?: string
  items: AcademyNavItem[]
}

export const PORTAL_PREFIXES = [
  '/academy/admin',
  '/academy/student-affairs',
  '/academy/student',
  '/academy/teacher',
] as const

export function isPortalRoute(pathname: string): boolean {
  return PORTAL_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
}

export function getPortalSection(pathname: string): AcademyPortalSection | null {
  if (pathname.startsWith('/academy/admin')) return 'admin'
  if (pathname.startsWith('/academy/student-affairs')) return 'student-affairs'
  if (pathname.startsWith('/academy/student')) return 'student'
  if (pathname.startsWith('/academy/teacher')) return 'teacher'
  return null
}

export function isNavItemActive(pathname: string, item: AcademyNavItem): boolean {
  if (item.exact) {
    return pathname === item.href
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export const SECTION_TITLES: Record<AcademyPortalSection, string> = {
  admin: '教务处',
  student: '学生中心',
  teacher: '教师中心',
  'student-affairs': '学务处',
}

export const ACADEMY_NAVIGATION: Record<AcademyPortalSection, AcademyNavGroup[]> = {
  admin: [
    {
      items: [
        { href: '/academy/admin', label: '仪表盘', icon: LayoutDashboard, exact: true },
      ],
    },
    {
      label: '教学管理',
      items: [
        { href: '/academy/admin/enrolment-window', label: '选课管理', icon: BookOpen },
        { href: '/academy/admin/courses', label: '课程管理', icon: GraduationCap },
        { href: '/academy/admin/schedule', label: '课表管理', icon: Calendar },
        { href: '/academy/admin/grades', label: '成绩审核', icon: ClipboardCheck },
        { href: '/academy/admin/push-available', label: '推送可选课', icon: Megaphone },
      ],
    },
    {
      label: '人员管理',
      items: [
        { href: '/academy/admin/teachers', label: '教师管理', icon: UserCog },
        { href: '/academy/admin/students', label: '学生管理', icon: Users },
      ],
    },
    {
      label: '业务',
      items: [
        { href: '/academy/admin/inquiries', label: '咨询管理', icon: MessageSquare },
      ],
    },
    {
      label: '系统',
      items: [
        { href: '/academy/admin/notices', label: '公告管理', icon: Bell },
        { href: '/academy/admin/content-map', label: '内容管理', icon: FileText },
        { href: '/academy/admin/permissions', label: '权限管理', icon: Shield },
        { href: '/academy/admin/audit', label: '审计日志', icon: ScrollText },
      ],
    },
  ],
  'student-affairs': [
    {
      items: [
        {
          href: '/academy/student-affairs',
          label: '仪表盘',
          icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      label: '学生事务',
      items: [
        { href: '/academy/student-affairs/students', label: '学生管理', icon: Users },
        {
          href: '/academy/student-affairs/students/upload',
          label: '批量导入',
          icon: Upload,
        },
        { href: '/academy/student-affairs/leaves', label: '请假管理', icon: Calendar },
        { href: '/academy/student-affairs/rewards', label: '奖惩记录', icon: Award },
        { href: '/academy/student-affairs/notifications', label: '学务通知', icon: Bell },
        { href: '/academy/student-affairs/settings', label: '设置', icon: Settings },
      ],
    },
  ],
  teacher: [
    {
      items: [
        { href: '/academy/teacher', label: '工作台', icon: LayoutDashboard, exact: true },
      ],
    },
    {
      label: '教学',
      items: [
        { href: '/academy/teacher/course', label: '我的课程', icon: BookOpen },
        { href: '/academy/teacher/schedule', label: '我的课表', icon: Calendar },
        { href: '/academy/teacher/students', label: '学生管理', icon: Users },
        { href: '/academy/teacher/grades', label: '成绩管理', icon: ClipboardCheck },
      ],
    },
  ],
  student: [
    {
      items: [
        { href: '/academy/student', label: '学生中心', icon: LayoutDashboard, exact: true },
      ],
    },
    {
      label: '学习',
      items: [
        { href: '/academy/student/my-courses', label: '我的课程', icon: BookOpen },
        { href: '/academy/student/timetable', label: '我的课表', icon: Calendar },
        { href: '/academy/student/grades', label: '我的成绩', icon: ClipboardCheck },
      ],
    },
  ],
}
