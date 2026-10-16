import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db/prisma'
import { assertAcademicImportAccess } from '@/lib/services/guards/academic.guard'
import { ServiceError } from '@/lib/services/errors'
import type { Actor } from '@/lib/services/types'

interface ParseResult {
  success: boolean
  parsed: number
  created: number
  updated: number
  errors: Array<{
    line: number
    message: string
  }>
}

// 解析模版文本
function parseTemplateText(content: string, type: string) {
  const results: any[] = []
  const errors: Array<{ line: number; message: string }> = []
  
  if (type === 'about_roles') {
    // 特殊处理角色分组格式
    const sections = content.split(/\n\s*\n/).filter(section => section.trim())
    
    sections.forEach((section, sectionIndex) => {
      const lines = section.split('\n').filter(line => line.trim())
      let currentRole = ''
      let currentPerson: any = {}
      let lineNumber = sectionIndex * 2 + 1
      
      lines.forEach((line, lineIndex) => {
        const match = line.match(/^(.+?)[:：]\s*(.+)$/)
        if (!match) {
          // 检查是否是角色标题行
          if (/一、|二、|三、/.test(line)) {
            // 如果之前有人员信息，先保存
            if (currentPerson.name && currentPerson.title) {
              results.push({ ...currentPerson, role: currentRole })
            }
            currentRole = line.replace(/[一二三]、/, '').replace('：', '').trim()
            currentPerson = {}
          } else {
            errors.push({
              line: lineNumber + lineIndex,
              message: `格式错误：${line}`
            })
          }
          return
        }
        
        const [, key, value] = match
        const k = key.trim()
        const v = value.trim()
        
        if (/姓名/.test(k)) {
          // 如果之前有人员信息，先保存
          if (currentPerson.name && currentPerson.title) {
            results.push({ ...currentPerson, role: currentRole })
          }
          currentPerson = { name: v, role: currentRole || '各声部首席' }
        } else if (/头衔|职位/.test(k)) {
          currentPerson.title = v
        } else if (/声部|首席/.test(k)) {
          currentPerson.instrument = v
        } else if (/简介|描述/.test(k)) {
          currentPerson.bio = v
        }
      })
      
      // 保存最后一个人员信息
      if (currentPerson.name && currentPerson.title) {
        results.push({ ...currentPerson, role: currentRole })
      }
    })
  } else {
    // 其他类型的标准解析
    const sections = content.split(/\n\s*\n/).filter(section => section.trim())
    
    sections.forEach((section, sectionIndex) => {
      const lines = section.split('\n').filter(line => line.trim())
      const obj: any = {}
      let lineNumber = sectionIndex * 2 + 1 // 估算行号
      
      lines.forEach((line, lineIndex) => {
        const match = line.match(/^(.+?)[:：]\s*(.+)$/)
        if (!match) {
          errors.push({
            line: lineNumber + lineIndex,
            message: `格式错误：${line}`
          })
          return
        }
        
        const [, key, value] = match
        const k = key.trim()
        const v = value.trim()
        
        // 根据类型解析字段
        if (type === 'teacher') {
          if (/^姓名/.test(k)) obj.name = v
          else if (/科目|专业|主教学科/.test(k)) obj.instrument = v
          else if (/标签/.test(k)) obj.tags = v.split(/[，,]/).map((t: string) => t.trim()).join(',')
          else if (/展示/.test(k)) obj.showOnSite = /是|true|yes/.test(v)
          else if (/部门|系部/.test(k)) obj.department = v
          else if (/职称|职位/.test(k)) obj.title = v
          else if (/简介|介绍/.test(k)) obj.bio = v
        } else if (type === 'student') {
          if (/学号/.test(k)) obj.studentId = v
          else if (/^姓名/.test(k)) obj.name = v
          else if (/主修/.test(k)) obj.major = v
          else if (/辅修/.test(k)) obj.minor = v
          else if (/指导教师|导师|指导老师/.test(k)) obj.advisor = v
          else if (/年级|入学年份/.test(k)) {
            const yearMatch = v.match(/(\d{4})/)
            if (yearMatch) obj.admissionYear = parseInt(yearMatch[1])
          }
          else if (/性别/.test(k)) obj.gender = v
          else if (/班级/.test(k)) obj.className = v
          else if (/电话|联系电话/.test(k)) obj.contactPhone = v
          else if (/地址/.test(k)) obj.address = v
          else if (/备注/.test(k)) obj.notes = v
        } else if (type === 'course') {
          if (/课程名|课程名称/.test(k)) obj.name = v
          else if (/类型|类别/.test(k)) obj.category = v
          else if (/子类别|子分类/.test(k)) obj.subcategory = v
          else if (/阶段|年级/.test(k)) obj.level = parseInt(v) || 1
          else if (/授课教师|教师/.test(k)) obj.teacherName = v
          else if (/必修/.test(k)) obj.required = /是|true|yes/.test(v)
          else if (/最大人数/.test(k)) obj.maxStudents = parseInt(v) || null
        } else if (type === 'content') {
          if (/标题|题目/.test(k)) obj.title = v
          else if (/分类|类别/.test(k)) obj.category = v
          else if (/内容/.test(k)) obj.content = v
          else if (/可见|显示/.test(k)) obj.visible = /是|true|yes/.test(v)
        } else if (type === 'homepage_announcements') {
          if (/标题|题目/.test(k)) obj.title = v
          else if (/日期/.test(k)) obj.date = v
          else if (/标签/.test(k)) obj.tags = v.split(/[，,]/).map((t: string) => t.trim())
          else if (/简介|描述/.test(k)) obj.description = v
        } else if (type === 'current_season' || type === 'past_concerts') {
          if (/标题|题目/.test(k)) obj.title = v
          else if (/日期/.test(k)) obj.date = v
          else if (/场地|地点/.test(k)) obj.venue = v
        }
      })
      
      // 验证必需字段
      if (type === 'teacher' && !obj.name) {
        errors.push({
          line: lineNumber,
          message: '缺少必需字段：姓名'
        })
      } else if (type === 'student' && (!obj.studentId || !obj.name)) {
        errors.push({
          line: lineNumber,
          message: '缺少必需字段：学号或姓名'
        })
      } else if (type === 'course' && !obj.name) {
        errors.push({
          line: lineNumber,
          message: '缺少必需字段：课程名'
        })
      } else if (type === 'content' && (!obj.title || !obj.content)) {
        errors.push({
          line: lineNumber,
          message: '缺少必需字段：标题或内容'
        })
      } else if (type === 'homepage_announcements' && !obj.title) {
        errors.push({
          line: lineNumber,
          message: '缺少必需字段：标题'
        })
      } else if ((type === 'current_season' || type === 'past_concerts') && !obj.title) {
        errors.push({
          line: lineNumber,
          message: '缺少必需字段：标题'
        })
      } else if (Object.keys(obj).length > 0) {
        results.push(obj)
      }
    })
  }
  
  return { results, errors }
}

// 保存教师数据
async function saveTeachers(teachers: any[]) {
  let created = 0
  let updated = 0
  
  for (const teacher of teachers) {
    try {
      // 生成默认的teacherId和密码
      const teacherId = `T${Date.now()}${Math.random().toString(36).substr(2, 4)}`
      const passwordHash = await bcrypt.hash('123456', 10)
      const idCardLast6 = '123456' // 默认值
      
      const existing = await prisma.teacher.findFirst({
        where: { name: teacher.name }
      })
      
      if (existing) {
        await prisma.teacher.update({
          where: { id: existing.id },
          data: {
            instrument: teacher.instrument || existing.instrument,
            tags: teacher.tags || existing.tags,
            showOnSite: teacher.showOnSite !== undefined ? teacher.showOnSite : existing.showOnSite,
            department: teacher.department || existing.department,
            title: teacher.title || existing.title,
            bio: teacher.bio || existing.bio
          }
        })
        updated++
      } else {
        await prisma.teacher.create({
          data: {
            teacherId,
            name: teacher.name,
            idCardLast6,
            passwordHash,
            instrument: teacher.instrument,
            tags: teacher.tags,
            showOnSite: teacher.showOnSite !== undefined ? teacher.showOnSite : true,
            department: teacher.department,
            title: teacher.title,
            bio: teacher.bio
          }
        })
        created++
      }
    } catch (error) {
      console.error('保存教师数据失败:', error)
    }
  }
  
  return { created, updated }
}

// 保存学生数据
async function saveStudents(students: any[]) {
  let created = 0
  let updated = 0
  
  for (const student of students) {
    try {
      const passwordHash = await bcrypt.hash('123456', 10)
      const idCardLast6 = '123456' // 默认值
      
      const existing = await prisma.student.findFirst({
        where: { 
          OR: [
            { studentId: student.studentId },
            { name: student.name }
          ]
        }
      })
      
      if (existing) {
        await prisma.student.update({
          where: { id: existing.id },
          data: {
            major: student.major || existing.major,
            minor: student.minor || existing.minor,
            advisor: student.advisor || existing.advisor,
            admissionYear: student.admissionYear || existing.admissionYear,
            gender: student.gender || existing.gender,
            className: student.className || existing.className,
            contactPhone: student.contactPhone || existing.contactPhone,
            address: student.address || existing.address,
            notes: student.notes || existing.notes
          }
        })
        updated++
      } else {
        await prisma.student.create({
          data: {
            studentId: student.studentId,
            name: student.name,
            idCardLast6,
            passwordHash,
            major: student.major,
            minor: student.minor,
            advisor: student.advisor,
            admissionYear: student.admissionYear,
            gender: student.gender,
            className: student.className,
            contactPhone: student.contactPhone,
            address: student.address,
            notes: student.notes,
            level: student.admissionYear ? student.admissionYear - 2020 : 1
          }
        })
        created++
      }
    } catch (error) {
      console.error('保存学生数据失败:', error)
    }
  }
  
  return { created, updated }
}

// 保存课程数据
async function saveCourses(courses: any[]) {
  let created = 0
  let updated = 0
  
  for (const course of courses) {
    try {
      const existing = await prisma.course.findFirst({
        where: { name: course.name }
      })
      
      if (existing) {
        await prisma.course.update({
          where: { id: existing.id },
          data: {
            category: course.category || existing.category,
            subcategory: course.subcategory || existing.subcategory,
            level: course.level || existing.level,
            required: course.required !== undefined ? course.required : existing.required,
            maxStudents: course.maxStudents || existing.maxStudents
          }
        })
        updated++
      } else {
        await prisma.course.create({
          data: {
            name: course.name,
            category: course.category || '专业课',
            subcategory: course.subcategory,
            level: course.level || 1,
            required: course.required !== undefined ? course.required : false,
            maxStudents: course.maxStudents
          }
        })
        created++
      }
    } catch (error) {
      console.error('保存课程数据失败:', error)
    }
  }
  
  return { created, updated }
}

// 保存内容数据（存储到content-map.json）
async function saveContent(contentItems: any[]) {
  // 这里简化处理，实际应该更新content-map.json文件
  // 或者创建ContentBlock模型
  console.log('保存内容数据:', contentItems)
  return { created: contentItems.length, updated: 0 }
}

// 保存首页公告数据
async function saveHomepageAnnouncements(announcements: any[]) {
  try {
    const fs = await import('fs/promises')
    const path = await import('path')
    
    const contentMapPath = path.join(process.cwd(), 'data', 'content-map.json')
    const contentMap = JSON.parse(await fs.readFile(contentMapPath, 'utf-8'))
    
    // 更新homepage.announcements
    contentMap.homepage.announcements = announcements.map(item => ({
      id: Date.now() + Math.random(),
      title: item.title,
      date: item.date,
      tags: item.tags || [],
      description: item.description,
      createdAt: new Date().toISOString()
    }))
    
    await fs.writeFile(contentMapPath, JSON.stringify(contentMap, null, 2))
    return { created: announcements.length, updated: 0 }
  } catch (error) {
    console.error('保存首页公告失败:', error)
    return { created: 0, updated: 0 }
  }
}

// 保存角色分组数据
async function saveAboutRoles(roles: any[]) {
  try {
    const fs = await import('fs/promises')
    const path = await import('path')
    
    const contentMapPath = path.join(process.cwd(), 'data', 'content-map.json')
    const contentMap = JSON.parse(await fs.readFile(contentMapPath, 'utf-8'))
    
    // 按角色分组数据
    const groupedRoles = {
      director: roles.filter(r => r.role === '乐团艺术总监'),
      conductor: roles.filter(r => r.role === '常任指挥'),
      principals: roles.filter(r => r.role === '各声部首席' || r.role === '')
    }
    
    // 更新about.roles
    contentMap.about.roles = groupedRoles
    
    await fs.writeFile(contentMapPath, JSON.stringify(contentMap, null, 2))
    return { created: roles.length, updated: 0 }
  } catch (error) {
    console.error('保存角色分组失败:', error)
    return { created: 0, updated: 0 }
  }
}

// 保存本季音乐会数据
async function saveCurrentSeason(concerts: any[]) {
  try {
    const fs = await import('fs/promises')
    const path = await import('path')
    
    const contentMapPath = path.join(process.cwd(), 'data', 'content-map.json')
    const contentMap = JSON.parse(await fs.readFile(contentMapPath, 'utf-8'))
    
    // 更新concerts.currentSeason
    contentMap.concerts.currentSeason = concerts.map(item => ({
      id: Date.now() + Math.random(),
      title: item.title,
      date: item.date,
      venue: item.venue,
      createdAt: new Date().toISOString()
    }))
    
    await fs.writeFile(contentMapPath, JSON.stringify(contentMap, null, 2))
    return { created: concerts.length, updated: 0 }
  } catch (error) {
    console.error('保存本季音乐会失败:', error)
    return { created: 0, updated: 0 }
  }
}

// 保存往期音乐会数据
async function savePastConcerts(concerts: any[]) {
  try {
    const fs = await import('fs/promises')
    const path = await import('path')
    
    const contentMapPath = path.join(process.cwd(), 'data', 'content-map.json')
    const contentMap = JSON.parse(await fs.readFile(contentMapPath, 'utf-8'))
    
    // 更新concerts.past
    contentMap.concerts.past = concerts.map(item => ({
      id: Date.now() + Math.random(),
      title: item.title,
      date: item.date,
      venue: item.venue,
      createdAt: new Date().toISOString()
    }))
    
    await fs.writeFile(contentMapPath, JSON.stringify(contentMap, null, 2))
    return { created: concerts.length, updated: 0 }
  } catch (error) {
    console.error('保存往期音乐会失败:', error)
    return { created: 0, updated: 0 }
  }
}

export const importService = {
  async importData(actor: Actor, body: { type: string; content: string }) {
    assertAcademicImportAccess(actor)

    const { type, content } = body

    if (!type || !content) {
      throw ServiceError.validation('缺少必需参数', 400)
    }

    if (
      ![
        'teacher',
        'student',
        'course',
        'content',
        'homepage_announcements',
        'about_roles',
        'current_season',
        'past_concerts',
      ].includes(type)
    ) {
      throw ServiceError.validation('不支持的数据类型', 400)
    }

    const { results, errors } = parseTemplateText(content, type)

    if (results.length === 0) {
      return {
        success: false,
        parsed: 0,
        created: 0,
        updated: 0,
        errors: errors.length > 0 ? errors : [{ line: 1, message: '没有有效数据' }],
      }
    }

    let created = 0
    let updated = 0

    switch (type) {
      case 'teacher': {
        const teacherResult = await saveTeachers(results)
        created = teacherResult.created
        updated = teacherResult.updated
        break
      }
      case 'student': {
        const studentResult = await saveStudents(results)
        created = studentResult.created
        updated = studentResult.updated
        break
      }
      case 'course': {
        const courseResult = await saveCourses(results)
        created = courseResult.created
        updated = courseResult.updated
        break
      }
      case 'content': {
        const contentResult = await saveContent(results)
        created = contentResult.created
        updated = contentResult.updated
        break
      }
      case 'homepage_announcements': {
        const announcementResult = await saveHomepageAnnouncements(results)
        created = announcementResult.created
        updated = announcementResult.updated
        break
      }
      case 'about_roles': {
        const roleResult = await saveAboutRoles(results)
        created = roleResult.created
        updated = roleResult.updated
        break
      }
      case 'current_season': {
        const currentSeasonResult = await saveCurrentSeason(results)
        created = currentSeasonResult.created
        updated = currentSeasonResult.updated
        break
      }
      case 'past_concerts': {
        const pastConcertsResult = await savePastConcerts(results)
        created = pastConcertsResult.created
        updated = pastConcertsResult.updated
        break
      }
    }

    const result: ParseResult = {
      success: true,
      parsed: results.length,
      created,
      updated,
      errors,
    }

    return result
  },
}
