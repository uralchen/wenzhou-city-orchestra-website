export default function CourseRulesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-12 px-4">
        <h1 className="text-3xl font-bold mb-8 text-center">选课规则说明</h1>
        
        <div className="bg-white rounded-lg shadow p-8">
          <div className="space-y-8">
            {/* 专业课规则 */}
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-blue-600">专业课选课规则</h2>
              <div className="bg-blue-50 p-4 rounded-lg">
                <ul className="space-y-2 text-gray-700">
                  <li>• <strong>专业课必选</strong>：包含主修、辅修、四选一课程</li>
                  <li>• <strong>管弦乐要求</strong>：主修/辅修至少有一个方向是管弦乐</li>
                  <li>• <strong>四选一课程</strong>：从指定课程中选择一门</li>
                </ul>
              </div>
            </section>

            {/* 理论课规则 */}
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-green-600">理论课选课规则</h2>
              <div className="bg-green-50 p-4 rounded-lg">
                <ul className="space-y-2 text-gray-700">
                  <li>• <strong>阶段限制</strong>：按学生当前阶段开放</li>
                  <li>• <strong>豁免规则</strong>：已豁免阶段的理论课不可选</li>
                  <li>• <strong>进阶要求</strong>：只能选择当前阶段及以下的理论课</li>
                </ul>
              </div>
            </section>

            {/* 通识课和音乐必修课规则 */}
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-purple-600">通识课和音乐必修课规则</h2>
              <div className="bg-purple-50 p-4 rounded-lg">
                <ul className="space-y-2 text-gray-700">
                  <li>• <strong>分阶段限制</strong>：每学年仅显示当前阶段课程</li>
                  <li>• <strong>通识课</strong>：可选修，丰富知识面</li>
                  <li>• <strong>音乐必修课</strong>：必须完成，如视唱练耳</li>
                </ul>
              </div>
            </section>

            {/* 自动选课规则 */}
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-orange-600">自动选课课程</h2>
              <div className="bg-orange-50 p-4 rounded-lg">
                <ul className="space-y-2 text-gray-700">
                  <li>• <strong>排练课</strong>：自动纳入，无需手动选择</li>
                  <li>• <strong>室内乐</strong>：自动纳入，无需手动选择</li>
                  <li>• <strong>合唱</strong>：自动纳入，无需手动选择</li>
                  <li>• <strong>班会</strong>：自动纳入，无需手动选择</li>
                </ul>
              </div>
            </section>

            {/* 选课限制 */}
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-red-600">选课限制</h2>
              <div className="bg-red-50 p-4 rounded-lg">
                <ul className="space-y-2 text-gray-700">
                  <li>• <strong>课程容量</strong>：每门课程有最大选课人数限制</li>
                  <li>• <strong>重复选课</strong>：已选课程不能重复选择</li>
                  <li>• <strong>时间冲突</strong>：系统会检查课程时间冲突</li>
                </ul>
              </div>
            </section>

            {/* 选课建议 */}
            <section>
              <h2 className="text-2xl font-semibold mb-4 text-indigo-600">选课建议</h2>
              <div className="bg-indigo-50 p-4 rounded-lg">
                <ul className="space-y-2 text-gray-700">
                  <li>• 优先选择必修课程</li>
                  <li>• 合理安排专业课和理论课的比例</li>
                  <li>• 注意课程容量，及时选课</li>
                  <li>• 如有疑问，及时联系教务处</li>
                </ul>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}



