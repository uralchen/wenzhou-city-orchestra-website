import { execSync } from 'child_process'
import { promises as fs } from 'fs'
import path from 'path'
import { Client } from 'pg'
import { exportSqliteData } from './export-sqlite'
import { prisma } from '../lib/db/prisma'

const SCHEMA_COPY = path.join(process.cwd(), 'prisma', 'schema.postgres.prisma')
const EXPORT_PATH = path.join(process.cwd(), 'data', 'sqlite-export.json')

const TABLE_MAP: Record<string, string> = {
  role: 'Role',
  rolePermission: 'RolePermission',
  user: 'User',
  teacher: 'Teacher',
  student: 'Student',
  course: 'Course',
  enrollment: 'Enrollment',
  notification: 'Notification',
  inquiry: 'Inquiry',
  courseAssignment: 'CourseAssignment',
  enrolmentWindow: 'EnrolmentWindow',
  gradeUpload: 'GradeUpload',
  auditLog: 'AuditLog',
  pushAvailable: 'PushAvailable',
  gradeRatio: 'GradeRatio',
  timetable: 'Timetable',
  studentSchedule: 'StudentSchedule',
  leaveRequest: 'LeaveRequest',
  rewardRecord: 'RewardRecord',
  studentNotice: 'StudentNotice',
  scheduleSnapshot: 'ScheduleSnapshot',
  officialSchedule: 'OfficialSchedule',
  subscription: 'Subscription',
}

function quoteIdent(name: string) {
  return `"${name.replace(/"/g, '""')}"`
}

async function importRows(client: Client, table: string, rows: Record<string, unknown>[]) {
  await client.query(`TRUNCATE TABLE ${quoteIdent(table)} CASCADE`)
  if (!rows.length) return 0

  for (const row of rows) {
    const columns = Object.keys(row)
    const values = columns.map((key) => {
      const value = row[key]
      if (value === null || value === undefined) return null
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
        return new Date(value)
      }
      return value
    })
    const placeholders = columns.map((_, index) => `$${index + 1}`)
    await client.query(
      `INSERT INTO ${quoteIdent(table)} (${columns.map(quoteIdent).join(', ')}) VALUES (${placeholders.join(', ')})`,
      values
    )
  }

  await client.query(
    `SELECT setval(pg_get_serial_sequence('${quoteIdent(table)}', 'id'), COALESCE((SELECT MAX(id) FROM ${quoteIdent(table)}), 1))`
  ).catch(() => undefined)

  return rows.length
}

async function main() {
  const postgresUrl = process.env.POSTGRES_DATABASE_URL

  console.log('1/4 导出当前 SQLite 数据...')
  const exported = await exportSqliteData()
  console.log('已导出', exported.counts)

  if (!postgresUrl || postgresUrl.startsWith('file:')) {
    console.log('未检测到 PostgreSQL 连接串。数据已备份到 data/sqlite-export.json')
    console.log('请在 .env.local 设置 POSTGRES_DATABASE_URL 后重新运行: npm run db:migrate-postgres')
    return
  }

  console.log('2/4 生成 PostgreSQL schema 并推送表结构...')
  const schema = (await fs.readFile(path.join(process.cwd(), 'prisma', 'schema.prisma'), 'utf-8')).replace(
    'provider = "sqlite"',
    'provider = "postgresql"'
  )
  await fs.writeFile(SCHEMA_COPY, schema, 'utf-8')

  execSync(`npx prisma db push --schema="${SCHEMA_COPY}" --accept-data-loss`, {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: postgresUrl },
  })

  console.log('3/4 导入数据到 PostgreSQL...')
  const raw = await fs.readFile(EXPORT_PATH, 'utf-8')
  const data = JSON.parse(raw) as Record<string, Record<string, unknown>[]>
  const client = new Client({ connectionString: postgresUrl })
  await client.connect()

  try {
    await client.query('BEGIN')
    await client.query('SET session_replication_role = replica')
    for (const [model, table] of Object.entries(TABLE_MAP)) {
      const rows = data[model] || []
      const count = await importRows(client, table, rows)
      console.log(`  ${table}: ${count}`)
    }
    await client.query('SET session_replication_role = DEFAULT')
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    await client.end()
  }

  console.log('4/4 完成。生产环境请将 DATABASE_URL 改为 PostgreSQL 连接串，并把 prisma/schema.prisma 的 provider 改为 postgresql。')
}

main()
  .catch((error) => {
    console.error('迁移失败:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
