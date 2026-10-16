import {
  canAccessAdminPortal,
  canAccessStudentAffairsPortal,
} from '@/lib/academy/nav-access'

export const ROLE_LABELS: Record<string, string> = {
  dean: '院长',
  devops: '开发运维',
  academic_office: '教务处',
  academic_assistant: '教务助理',
  student_affairs: '学务处',
  admin: '管理员',
  teacher: '教师',
  student: '学生',
}

export function getRoleLabel(role?: string | null) {
  if (!role) return '用户'
  return ROLE_LABELS[role] || role
}

export function getDisplayName(name?: string | null) {
  const trimmed = name?.trim()
  return trimmed || '同学'
}

export function getNameInitial(name?: string | null) {
  const display = getDisplayName(name)
  return display.slice(0, 1).toUpperCase()
}

export function getWorkspaceHref(role?: string | null) {
  switch (role) {
    case 'student':
      return '/academy/student'
    case 'teacher':
      return '/academy/teacher'
    case 'student_affairs':
      return '/academy/student-affairs'
    case 'dean':
    case 'devops':
    case 'academic_office':
    case 'academic_assistant':
    case 'admin':
      return '/academy/portal'
    default:
      return '/academy/portal'
  }
}

export function canSwitchWorkspace(role?: string | null) {
  return Boolean(
    role &&
      role !== 'student' &&
      ['dean', 'devops', 'academic_office', 'academic_assistant', 'admin', 'teacher'].includes(role)
  )
}

export type AccountShortcut = {
  href: string
  label: string
  description: string
}

export function getAccountShortcuts(role?: string | null, permissions: string[] = []): AccountShortcut[] {
  if (role === 'student') {
    return [
      { href: '/academy/student', label: '学生中心', description: '回到学习主页' },
      { href: '/academy/student/my-courses', label: '我的课程', description: '查看已选课程' },
      { href: '/academy/student/timetable', label: '我的课表', description: '查看上课时间' },
      { href: '/academy/student/grades', label: '我的成绩', description: '查看已审核成绩' },
    ]
  }

  if (role === 'teacher') {
    return [
      { href: '/academy/teacher', label: '教师工作台', description: '回到教学主页' },
      { href: '/academy/teacher/course', label: '我的课程', description: '查看授课安排' },
      { href: '/academy/teacher/schedule', label: '我的课表', description: '查看上课时间' },
      { href: '/academy/teacher/grades', label: '成绩管理', description: '录入并提交成绩' },
    ]
  }

  const ctx = { role: role || '', permissions }
  const shortcuts: AccountShortcut[] = [
    { href: '/academy/portal', label: '工作台入口', description: '选择要进入的后台' },
  ]

  if (canAccessAdminPortal(ctx)) {
    shortcuts.push({ href: '/academy/admin', label: '教务处', description: '课程、选课、成绩审核' })
  }
  if (canAccessStudentAffairsPortal(ctx)) {
    shortcuts.push({
      href: '/academy/student-affairs',
      label: '学务处',
      description: '学生档案、请假与奖惩',
    })
  }
  if (role === 'dean' || role === 'devops') {
    shortcuts.push({
      href: '/academy/admin/content-map',
      label: '内容管理',
      description: '更新官网与学院展示内容',
    })
  }

  return shortcuts
}
