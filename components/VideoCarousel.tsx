"use client"

import { useState, useEffect, useRef } from "react"
import { Play, Pause, Volume2, VolumeX } from "lucide-react"

interface VideoItem {
  id: number
  title: string
  url: string
  description: string
}

interface VideoCarouselProps {
  videos: VideoItem[]
  className?: string
}

export default function VideoCarousel({ videos, className = "" }: VideoCarouselProps) {
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(true)
  const [isHovered, setIsHovered] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  const currentVideo = videos[currentVideoIndex]

  // 自动播放控制
  useEffect(() => {
    if (!videoRef.current || !currentVideo) return

    const video = videoRef.current
    let isMounted = true
    
    const handleEnded = () => {
      // 视频播放结束后自动切换到下一个
      if (isMounted) {
        const nextIndex = (currentVideoIndex + 1) % videos.length
        setCurrentVideoIndex(nextIndex)
      }
    }

    const handleCanPlay = () => {
      if (isMounted && isPlaying) {
        // 使用 requestAnimationFrame 确保在下一个渲染周期播放
        requestAnimationFrame(() => {
          if (video && isMounted && isPlaying) {
            video.play().catch((err) => {
              // 忽略 AbortError，这是正常的（当新视频加载时）
              if (err.name !== 'AbortError') {
                console.error('Video play error:', err)
              }
            })
          }
        })
      }
    }

    // 先暂停当前播放，避免冲突
    video.pause()
    video.currentTime = 0
    
    // 重新加载视频源
    video.load()

    video.addEventListener('ended', handleEnded)
    video.addEventListener('canplay', handleCanPlay)

    return () => {
      isMounted = false
      video.removeEventListener('ended', handleEnded)
      video.removeEventListener('canplay', handleCanPlay)
      // 清理时暂停视频
      if (video) {
        video.pause()
        video.currentTime = 0
      }
    }
  }, [currentVideoIndex, currentVideo, videos.length])

  // 播放/暂停状态同步
  useEffect(() => {
    if (!videoRef.current) return

    const video = videoRef.current
    
    if (isPlaying && video.readyState >= 2) {
      // 只有当视频已加载足够数据时才播放
      video.play().catch((err) => {
        // 忽略 AbortError
        if (err.name !== 'AbortError') {
          console.error('Video play error:', err)
        }
      })
    } else if (!isPlaying) {
      video.pause()
    }
  }, [isPlaying])

  // 播放/暂停控制
  const togglePlayPause = () => {
    if (!videoRef.current) return

    if (isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
    } else {
      videoRef.current.play().catch((err) => {
        // 忽略 AbortError
        if (err.name !== 'AbortError') {
          console.error('Video play error:', err)
        }
      })
      setIsPlaying(true)
    }
  }

  // 静音控制
  const toggleMute = () => {
    if (!videoRef.current) return

    videoRef.current.muted = !isMuted
    setIsMuted(!isMuted)
  }

  // 选择视频
  const selectVideo = (index: number) => {
    if (index === currentVideoIndex) return // 如果选择的是当前视频，不做任何操作
    
    setCurrentVideoIndex(index)
    setIsPlaying(true)
    
    // 视频加载和播放由 useEffect 处理
  }

  return (
    <div className={`relative w-full h-full ${className}`}>
      {/* 主视频区域 */}
      <div 
        className="relative w-full h-full bg-black rounded-lg overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          muted={isMuted}
          loop={false}
          playsInline
          preload="metadata"
        >
          <source src={currentVideo?.url} type="video/mp4" />
          您的浏览器不支持视频播放。
        </video>

        {/* 视频控制覆盖层 */}
        <div className={`absolute inset-0 bg-black bg-opacity-30 transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}>
          <div className="absolute bottom-4 left-4 flex items-center space-x-4 z-50">
            {/* 播放/暂停按钮 */}
            <button
              onClick={togglePlayPause}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-3 rounded-full transition-all duration-200 backdrop-blur-sm"
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} />}
            </button>

            {/* 静音按钮 */}
            <button
              onClick={toggleMute}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-3 rounded-full transition-all duration-200 backdrop-blur-sm"
            >
              {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
            </button>
          </div>
        </div>

        {/* 视频标题覆盖层 */}
        <div className="absolute top-4 left-4 right-4">
          <div className="bg-black bg-opacity-50 text-white p-3 rounded-lg backdrop-blur-sm">
            <h3 className="text-lg font-semibold">{currentVideo?.title}</h3>
            <p className="text-sm text-gray-200 mt-1">{currentVideo?.description}</p>
          </div>
        </div>
      </div>

      {/* 右侧曲目列表 */}
      <div 
        className={`absolute top-0 right-0 h-full bg-gradient-to-l from-black to-transparent p-4 flex flex-col justify-center z-20 transition-all duration-500 ease-in-out ${
          isHovered ? 'w-80' : 'w-16'
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className={`bg-white bg-opacity-10 backdrop-blur-md rounded-lg p-4 max-h-96 overflow-y-auto transition-all duration-500 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}>
          <h4 className="text-white text-lg font-semibold mb-4">曲目列表</h4>
          <div className="space-y-2">
            {videos.map((video, index) => (
              <button
                key={video.id}
                onClick={() => selectVideo(index)}
                className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                  index === currentVideoIndex
                    ? 'bg-white bg-opacity-30 text-white'
                    : 'bg-white bg-opacity-10 text-gray-200 hover:bg-opacity-20'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    index === currentVideoIndex ? 'bg-white' : 'bg-gray-400'
                  }`} />
                  <div>
                    <div className="font-medium">{video.title}</div>
                    <div className="text-sm opacity-75">{video.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
        
        {/* 缩进状态下的指示器 */}
        {!isHovered && (
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <span className="text-white text-sm">♪</span>
            </div>
            <div className="text-white text-xs text-center">
              {currentVideoIndex + 1}/{videos.length}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
