"use client"

import Link from 'next/link'
import { useState } from 'react'
import TeacherTable from './components/TeacherTable'
import TeacherBulkImport from './components/TeacherBulkImport'
import CourseAssignmentManager from './components/CourseAssignmentManager'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Users, Upload, BookOpen } from 'lucide-react'

export default function TeacherManagementPage() {
  const [activeTab, setActiveTab] = useState('list')

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <p className="eyebrow">Administration / Teachers</p>
          <h1 className="section-title mt-2 font-serif">教师管理</h1>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <Link href="/academy/admin" className="inline-flex items-center gap-2 text-sm text-navy hover:text-ink">
            <span>←</span>
            <span>返回教务管理</span>
          </Link>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="list" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              教师列表
            </TabsTrigger>
            <TabsTrigger value="import" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              批量导入
            </TabsTrigger>
            <TabsTrigger value="assignment" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              课程分配
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list">
            <div className="portal-panel p-6">
              <TeacherTable />
            </div>
          </TabsContent>

          <TabsContent value="import">
            <TeacherBulkImport />
          </TabsContent>

          <TabsContent value="assignment">
            <CourseAssignmentManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
