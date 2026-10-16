"use client"

import { useState, useRef, useCallback } from 'react'

interface PhotoPositioningToolProps {
  imageUrl: string
  currentPosition?: string
  onPositionChange: (position: string) => void
  onClose: () => void
}

export default function PhotoPositioningTool({ 
  imageUrl, 
  currentPosition = 'center center', 
  onPositionChange, 
  onClose 
}: PhotoPositioningToolProps) {
  // 将关键词转换为百分比格式
  const normalizePosition = (pos: string): string => {
    if (!pos || pos.trim() === '') return '50% 50%'
    
    const parts = pos.trim().split(/\s+/)
    let x = parts[0] || '50%'
    let y = parts[1] || '50%'
    
    // 转换关键词为百分比
    if (x === 'left') x = '0%'
    else if (x === 'right') x = '100%'
    else if (x === 'center') x = '50%'
    else if (!x.includes('%')) x = '50%'
    
    if (y === 'top') y = '0%'
    else if (y === 'bottom') y = '100%'
    else if (y === 'center') y = '50%'
    else if (!y.includes('%')) y = '50%'
    
    return `${x} ${y}`
  }

  // 将百分比格式转换为关键词格式（用于保存）
  const formatPositionForSave = (pos: string): string => {
    const normalized = normalizePosition(pos)
    const parts = normalized.split(' ')
    const x = parts[0]
    const y = parts[1]
    
    // 如果正好是标准位置，使用关键词格式
    if (x === '50%' && y === '50%') return 'center center'
    if (x === '0%' && y === '0%') return 'left top'
    if (x === '100%' && y === '0%') return 'right top'
    if (x === '0%' && y === '100%') return 'left bottom'
    if (x === '100%' && y === '100%') return 'right bottom'
    if (x === '50%' && y === '0%') return 'center top'
    if (x === '50%' && y === '100%') return 'center bottom'
    if (x === '0%' && y === '50%') return 'left center'
    if (x === '100%' && y === '50%') return 'right center'
    
    // 否则返回百分比格式
    return normalized
  }

  const [position, setPosition] = useState(normalizePosition(currentPosition))
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)

  // 解析位置字符串为百分比（用于显示）
  const parsePosition = (pos: string) => {
    const normalized = normalizePosition(pos)
    const parts = normalized.split(' ')
    return { x: parts[0] || '50%', y: parts[1] || '50%' }
  }

  // 获取CSS样式（仅使用 objectPosition，不使用 transform）
  const getPositionStyle = (pos: string) => {
    const { x, y } = parsePosition(pos)
    return {
      objectPosition: `${x} ${y}`
    }
  }

  // 处理鼠标按下
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    setDragStart({ x: e.clientX, y: e.clientY })
  }, [])

  // 处理鼠标移动
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current || !imageRef.current) return

    const container = containerRef.current
    const rect = container.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    // 限制在容器范围内
    const clampedX = Math.max(0, Math.min(100, x))
    const clampedY = Math.max(0, Math.min(100, y))

    const newPosition = `${clampedX}% ${clampedY}%`
    setPosition(newPosition)
  }, [isDragging])

  // 处理鼠标释放
  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  // 预设位置选项
  const presets = [
    { label: '左上', value: '0% 0%' },
    { label: '中上', value: '50% 0%' },
    { label: '右上', value: '100% 0%' },
    { label: '左中', value: '0% 50%' },
    { label: '居中', value: '50% 50%' },
    { label: '右中', value: '100% 50%' },
    { label: '左下', value: '0% 100%' },
    { label: '中下', value: '50% 100%' },
    { label: '右下', value: '100% 100%' }
  ]

  // 保存位置（转换为标准格式）
  const handleSave = () => {
    const savedPosition = formatPositionForSave(position)
    onPositionChange(savedPosition)
    onClose()
  }

  // 处理位置输入变化（自动规范化）
  const handlePositionChange = (value: string) => {
    // 如果输入的是关键词格式，先规范化
    const normalized = normalizePosition(value)
    setPosition(normalized)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b">
          <h3 className="text-xl font-semibold text-gray-900">照片定位调整</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 主体内容 */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 预览区域 */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">预览效果</h4>
              <div 
                ref={containerRef}
                className="relative w-full h-64 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 cursor-crosshair"
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                <img
                  ref={imageRef}
                  src={imageUrl}
                  alt="预览"
                  className="w-full h-full object-cover transition-all duration-200"
                  style={getPositionStyle(position)}
                  onMouseDown={handleMouseDown}
                />
                
                {/* 拖拽指示器 */}
                <div 
                  className="absolute w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-lg cursor-move"
                  style={{
                    left: `calc(${parsePosition(position).x} - 8px)`,
                    top: `calc(${parsePosition(position).y} - 8px)`,
                    pointerEvents: 'none'
                  }}
                />
                
                {/* 网格线 */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/30 transform -translate-x-1/2"></div>
                  <div className="absolute top-1/2 left-0 right-0 h-px bg-white/30 transform -translate-y-1/2"></div>
                </div>
              </div>
              
              <div className="mt-4 text-sm text-gray-600">
                <p>拖拽图片或点击预设位置来调整照片显示区域</p>
                <p className="mt-1">当前位置: <code className="bg-gray-100 px-2 py-1 rounded">{position}</code></p>
              </div>
            </div>

            {/* 控制面板 */}
            <div>
              <h4 className="text-lg font-medium text-gray-900 mb-4">快速定位</h4>
              
              {/* 预设位置网格 */}
              <div className="grid grid-cols-3 gap-2 mb-6">
                {presets.map((preset) => {
                  const isActive = normalizePosition(position) === normalizePosition(preset.value)
                  return (
                    <button
                      key={preset.value}
                      onClick={() => setPosition(preset.value)}
                      className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                        isActive
                          ? 'bg-blue-500 text-white border-blue-500'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>

              {/* 手动输入 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  自定义位置
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={position}
                    onChange={(e) => handlePositionChange(e.target.value)}
                    placeholder="例如: 50% 30% 或 center center"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <p className="text-xs text-muted mt-1">
                  格式: X% Y% 或 left center 等关键词
                </p>
              </div>

              {/* 常用位置 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  常用位置
                </label>
                <div className="space-y-2">
                  {[
                    { label: '人物头像居中', value: '50% 30%' },
                    { label: '风景照片居中', value: '50% 50%' },
                    { label: '横幅图片居中', value: '50% 40%' },
                    { label: '人物全身居中', value: '50% 60%' }
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => setPosition(preset.value)}
                      className="w-full text-left px-3 py-2 text-sm bg-gray-50 hover:bg-gray-100 rounded-lg border transition-colors"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 底部操作 */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={() => setPosition('50% 50%')}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            重置
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            保存位置
          </button>
        </div>
      </div>
    </div>
  )
}
