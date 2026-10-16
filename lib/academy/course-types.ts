export type CourseTypeKey = 'major' | 'theory' | 'ensemble' | 'practice' | 'general'

export const COURSE_TYPES: {
  key: CourseTypeKey
  label: string
  category: string
  teachFormat: string
  enrolMode: 'assigned' | 'elective'
  hint: string
}[] = [
  {
    key: 'major',
    label: '术科（一对一）',
    category: '专业课',
    teachFormat: 'one_to_one',
    enrolMode: 'assigned',
    hint: '乐器专业课，教务分配师生，学生不可自选',
  },
  {
    key: 'theory',
    label: '理论课',
    category: '理论课',
    teachFormat: 'theory',
    enrolMode: 'assigned',
    hint: '按年级/程度分级，固定编入课表',
  },
  {
    key: 'ensemble',
    label: '合奏/排练课',
    category: '排练课',
    teachFormat: 'ensemble',
    enrolMode: 'assigned',
    hint: '交响乐团、室内乐、合唱等',
  },
  {
    key: 'practice',
    label: '五选一/小组课',
    category: '专业课',
    teachFormat: 'group',
    enrolMode: 'elective',
    hint: '学生可在选课窗口内自选一门',
  },
  {
    key: 'general',
    label: '公共基础课',
    category: '通识课',
    teachFormat: 'general',
    enrolMode: 'assigned',
    hint: '班会、体育等',
  },
]

export function fieldsForType(key: CourseTypeKey) {
  return {
    showInstrument: key === 'major' || key === 'practice',
    showLevel: key === 'theory' || key === 'ensemble',
    showRoom: key === 'ensemble' || key === 'practice',
    showCapacity: key === 'practice' || key === 'ensemble',
    showDuration: true,
    showElectiveNote: key === 'practice',
  }
}
