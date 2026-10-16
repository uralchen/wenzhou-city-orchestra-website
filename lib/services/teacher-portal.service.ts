import { teacherRepository } from '@/lib/repositories/teacher.repository'
import { assertTeacher } from '@/lib/services/guards/teacher.guard'
import { requireActorId } from '@/lib/services/guards/actor.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

export const teacherPortalService = {
  async getInfo(actor: Actor) {
    assertTeacher(actor)
    const teacher = await teacherRepository.findById(requireActorId(actor))
    if (!teacher) throw ServiceError.notFound('Teacher not found')

    return {
      id: teacher.id,
      name: teacher.name,
      teacherId: teacher.teacherId,
      title: teacher.title,
      department: teacher.department,
      tags: teacher.tags ? teacher.tags.split(',').filter(Boolean) : ['专业课老师', '乐团老师'],
    }
  },

  async getCourses(_actor: Actor) {
    return [
      {
        id: 1,
        name: '小提琴主修',
        category: '专业课',
        schedule: { day: '周一', time: '09:00', duration: 90 },
        students: 8,
      },
    ]
  },

  async getSchedule(_actor: Actor) {
    return {
      items: [
        { day: '周一', time: '09:00', course: '小提琴主修', room: 'A101' },
        { day: '周三', time: '14:00', course: '乐团排练', room: '音乐厅' },
      ],
    }
  },

  async getStudents(_actor: Actor) {
    return { major: [], minor: [], ensemble: [] }
  },

  async getActivities(_actor: Actor) {
    return [
      { action: '上传成绩', course: '小提琴主修', time: '2小时前', type: 'grade' },
      { action: '调整课表', course: '乐团排练', time: '昨天', type: 'schedule' },
    ]
  },

  async updateCourse(_actor: Actor, input: { courseId: number; schedule: Record<string, unknown> }) {
    const { schedule } = input
    if (schedule?.duration && Number(schedule.duration) % 45 !== 0) {
      throw ServiceError.validation('Duration must be multiple of 45 minutes', 400)
    }
    return { saved: true, courseId: input.courseId, schedule }
  },

  async exportSchedulePdf(actor: Actor) {
    const content = `教师课表\n教师: ${actor.name}\n日期: ${new Date().toLocaleDateString('zh-CN')}`
    return { content, filename: `课表_${actor.name}.pdf` }
  },
}
