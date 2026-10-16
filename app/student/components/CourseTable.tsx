"use client"
import React from "react"

interface Course {
  id: number
  name: string
  category: string
  subcategory?: string
  level: number
  required: boolean
  maxStudents?: number
  currentStudents: number
  teacher?: {
    name: string
  }
}

interface Enrollment {
  id: number
  course: Course
  grade: number | null
}

interface CourseTableProps {
  enrollments: Enrollment[]
}

export default function CourseTable({ enrollments }: CourseTableProps) {
  const days = ["周一", "周二", "周三", "周四", "周五"]
  const periods = ["上午", "下午", "晚上"]

  // 创建课程表网格
  const table: string[][] = Array(periods.length).fill(null).map(() => Array(days.length).fill(""))

  // 将已选课程分配到课程表中（这里使用随机分配作为示例）
  enrollments.forEach((enrollment, index) => {
    // 随机占位示例，可用真实排课数据替换
    const day = index % days.length
    const period = Math.floor(index / days.length) % periods.length
    table[period][day] = enrollment.course.name
  })

  return (
    <div className="mt-8">
      <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/30 p-8 animate-fade-in-up hover:shadow-3xl transition-all duration-500">
        <div className="flex items-center mb-8">
          <div className="h-12 w-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mr-4 animate-pulse">
            <span className="text-white text-xl">📅</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">我的课程表</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="table-enhanced w-full">
            <thead>
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white rounded-tl-xl">时间</th>
                {days.map(day => (
                  <th key={day} className="px-6 py-4 text-center text-sm font-semibold text-white">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periods.map((period, periodIndex) => (
                <tr key={period} className="hover:bg-gray-50 transition-colors duration-200">
                  <td className="px-6 py-4 font-semibold text-gray-700 bg-gradient-to-r from-gray-50 to-gray-100">
                    {period}
                  </td>
                  {table[periodIndex].map((course, dayIndex) => (
                    <td 
                      key={dayIndex} 
                      className={`px-6 py-4 text-center text-sm font-medium ${
                        course 
                          ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-800 border-2 border-blue-200' 
                          : 'bg-gray-50 text-gray-400'
                      }`}
                    >
                      {course || '空闲'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* 增强课程详情 */}
      {enrollments.length > 0 && (
        <div className="mt-8">
          <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/30 p-8 animate-fade-in-up" style={{animationDelay: '0.4s'}}>
            <div className="flex items-center mb-8">
              <div className="h-12 w-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mr-4 animate-pulse">
                <span className="text-white text-xl">📋</span>
              </div>
              <h4 className="text-2xl font-bold text-gray-900">已选课程详情</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map((enrollment, index) => (
                <div 
                  key={enrollment.id} 
                  className="bg-gradient-to-r from-white to-gray-50 border-2 border-gray-200 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] hover:border-purple-300 animate-fade-in-up"
                  style={{animationDelay: `${0.1 * index}s`}}
                >
                  <h5 className="font-bold text-gray-900 mb-4 text-lg">{enrollment.course.name}</h5>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 flex-wrap gap-2">
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                        {enrollment.course.category}
                      </span>
                      {enrollment.course.subcategory && (
                        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                          {enrollment.course.subcategory}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 flex-wrap gap-2">
                      <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                        级别 {enrollment.course.level}
                      </span>
                      {enrollment.course.required && (
                        <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                          必修
                        </span>
                      )}
                    </div>
                    {enrollment.course.teacher && (
                      <p className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full inline-block">
                        教师：{enrollment.course.teacher.name}
                      </p>
                    )}
                    <div className="pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-600 mb-2">
                        成绩: {enrollment.grade ? `${enrollment.grade}分` : "未出成绩"}
                      </p>
                      {enrollment.grade && (
                        <p className={`text-xl font-bold ${
                          enrollment.grade >= 90 ? 'text-green-600' :
                          enrollment.grade >= 80 ? 'text-blue-600' :
                          enrollment.grade >= 70 ? 'text-yellow-600' :
                          enrollment.grade >= 60 ? 'text-orange-600' : 'text-red-600'
                        }`}>
                          {enrollment.grade}分
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}