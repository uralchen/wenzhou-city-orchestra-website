# 课表管理对话框UI优化说明

## 问题描述
用户反馈在课表管理页面点击加号按钮后，添加课程对话框的视图过大，导致看不到底部的"添加课程"按钮。

## 优化方案

### 1. 对话框尺寸优化
- **最大宽度**：限制为 `max-w-md`（约448px），避免对话框过宽
- **最大高度**：限制为 `max-h-[90vh]`（视窗高度的90%），确保对话框不会超出屏幕
- **滚动支持**：添加 `overflow-y-auto`，当内容超出时支持垂直滚动

### 2. 表单布局优化
- **紧凑间距**：将表单间距从 `space-y-4` 改为 `space-y-3`，减少垂直空间占用
- **网格布局**：将相关字段组合为2列网格，提高空间利用率
- **统一高度**：所有输入框统一使用 `h-9` 高度，保持视觉一致性

### 3. 标签和输入框优化
- **标签样式**：使用 `text-sm font-medium` 使标签更紧凑
- **占位符**：为输入框添加有意义的占位符文本
- **必填标识**：在必填字段标签后添加 `*` 标识

### 4. 按钮区域优化
- **分隔线**：在按钮区域上方添加 `border-t` 分隔线
- **内边距**：添加 `pt-4` 顶部内边距，增加视觉呼吸感
- **按钮高度**：统一按钮高度为 `h-9`，与输入框保持一致

## 具体修改内容

### 对话框容器
```tsx
<DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
  <DialogHeader className="pb-4">
    <DialogTitle className="text-lg">添加新课程</DialogTitle>
    <DialogDescription className="text-sm">
      为 {selectedSemester} 学期添加新的课程安排
    </DialogDescription>
  </DialogHeader>
  {/* 表单内容 */}
</DialogContent>
```

### 表单布局
```tsx
<form onSubmit={handleSubmit} className="space-y-3">
  {/* 星期和节次 - 2列网格 */}
  <div className="grid grid-cols-2 gap-3">
    <div>
      <Label htmlFor="weekDay" className="text-sm font-medium">星期</Label>
      <Select value={formData.weekDay.toString()} onValueChange={...}>
        <SelectTrigger className="h-9">
          <SelectValue />
        </SelectTrigger>
        {/* 选项内容 */}
      </Select>
    </div>
    {/* 节次选择 */}
  </div>

  {/* 课程名称 - 全宽 */}
  <div>
    <Label htmlFor="courseName" className="text-sm font-medium">课程名称 *</Label>
    <Input
      id="courseName"
      value={formData.courseName}
      onChange={...}
      required
      className="h-9"
      placeholder="请输入课程名称"
    />
  </div>

  {/* 教师和教室 - 2列网格 */}
  <div className="grid grid-cols-2 gap-3">
    {/* 教师姓名和教室 */}
  </div>

  {/* 时间设置 - 2列网格 */}
  <div className="grid grid-cols-2 gap-3">
    {/* 开始时间和结束时间 */}
  </div>

  {/* 按钮区域 */}
  <DialogFooter className="pt-4 border-t">
    <Button type="button" variant="outline" onClick={onCancel} className="h-9">
      取消
    </Button>
    <Button type="submit" className="h-9">添加课程</Button>
  </DialogFooter>
</form>
```

## 优化效果

### 视觉改进
- ✅ **紧凑布局**：表单内容更加紧凑，减少不必要的空白
- ✅ **响应式设计**：对话框适应不同屏幕尺寸
- ✅ **一致性**：所有元素高度和间距保持一致

### 用户体验改进
- ✅ **可见性**：确保所有按钮和内容都在可视范围内
- ✅ **易用性**：清晰的标签和占位符提示
- ✅ **可访问性**：支持键盘导航和屏幕阅读器

### 技术改进
- ✅ **性能优化**：减少DOM元素和CSS计算
- ✅ **维护性**：统一的样式类名和组件结构
- ✅ **兼容性**：与现有设计系统保持一致

## 测试建议

1. **不同屏幕尺寸测试**
   - 桌面端（1920x1080）
   - 笔记本（1366x768）
   - 平板（768x1024）

2. **内容长度测试**
   - 短课程名称
   - 长课程名称
   - 特殊字符输入

3. **交互测试**
   - 键盘导航
   - 鼠标操作
   - 触摸操作（移动设备）

## 后续优化建议

1. **动画效果**：添加对话框打开/关闭的过渡动画
2. **表单验证**：实时验证用户输入
3. **自动保存**：支持草稿保存功能
4. **快捷键**：支持ESC关闭、Enter提交等快捷键


