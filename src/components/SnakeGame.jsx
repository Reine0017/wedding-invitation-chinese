import { useEffect, useRef, useState } from 'react'
import { updateGuestScore } from '../../lib/supabase'

const GRID_SIZE = 20
const INITIAL_SPEED = 150
const MAX_RATS = 10

function SnakeGame({ guestId, onComplete, onSkip }) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [touchStart, setTouchStart] = useState(null)
  const [cellSize, setCellSize] = useState(20)
  
  const gameStateRef = useRef({
    snake: [{ x: 10, y: 10 }],
    direction: { x: 1, y: 0 },
    rats: [],
    lastRender: 0,
    speed: INITIAL_SPEED
  })

  // Calculate responsive cell size
  useEffect(() => {
    const calculateCellSize = () => {
      if (!containerRef.current) return
      
      const container = containerRef.current
      const maxWidth = container.clientWidth - 32 // Account for padding
      const maxHeight = window.innerHeight * 0.5 // Use 50% of viewport height
      
      // Calculate cell size based on available space
      const cellByWidth = Math.floor(maxWidth / GRID_SIZE)
      const cellByHeight = Math.floor(maxHeight / GRID_SIZE)
      const newCellSize = Math.min(cellByWidth, cellByHeight, 25) // Max cell size of 25
      
      setCellSize(Math.max(newCellSize, 12)) // Min cell size of 12
    }

    calculateCellSize()
    window.addEventListener('resize', calculateCellSize)
    
    return () => window.removeEventListener('resize', calculateCellSize)
  }, [])

  // Initialize rats
  const spawnRat = () => {
    const state = gameStateRef.current
    if (state.rats.length >= MAX_RATS) return
    
    let newRat
    do {
      newRat = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      }
    } while (
      state.snake.some(segment => segment.x === newRat.x && segment.y === newRat.y) ||
      state.rats.some(rat => rat.x === newRat.x && rat.y === newRat.y)
    )
    
    state.rats.push(newRat)
  }

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameOver) return
      
      const state = gameStateRef.current
      const { direction } = state
      
      switch(e.key) {
        case 'ArrowUp':
          if (direction.y === 0) {
            state.direction = { x: 0, y: -1 }
          }
          break
        case 'ArrowDown':
          if (direction.y === 0) {
            state.direction = { x: 0, y: 1 }
          }
          break
        case 'ArrowLeft':
          if (direction.x === 0) {
            state.direction = { x: -1, y: 0 }
          }
          break
        case 'ArrowRight':
          if (direction.x === 0) {
            state.direction = { x: 1, y: 0 }
          }
          break
        case ' ':
          setIsPaused(prev => !prev)
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [gameOver])

  // Handle touch controls
  const handleTouchStart = (e) => {
    const touch = e.touches[0]
    setTouchStart({ x: touch.clientX, y: touch.clientY })
  }

  const handleTouchEnd = (e) => {
    if (!touchStart || gameOver) return
    
    const touch = e.changedTouches[0]
    const deltaX = touch.clientX - touchStart.x
    const deltaY = touch.clientY - touchStart.y
    const state = gameStateRef.current
    const { direction } = state
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (deltaX > 0 && direction.x === 0) {
        state.direction = { x: 1, y: 0 }
      } else if (deltaX < 0 && direction.x === 0) {
        state.direction = { x: -1, y: 0 }
      }
    } else {
      // Vertical swipe
      if (deltaY > 0 && direction.y === 0) {
        state.direction = { x: 0, y: 1 }
      } else if (deltaY < 0 && direction.y === 0) {
        state.direction = { x: 0, y: -1 }
      }
    }
    
    setTouchStart(null)
  }

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    const canvasSize = GRID_SIZE * cellSize
    canvas.width = canvasSize
    canvas.height = canvasSize
    
    // Initialize rats
    for (let i = 0; i < 3; i++) {
      spawnRat()
    }
    
    let animationId
    let lastMove = 0
    
    const gameLoop = (timestamp) => {
      if (gameOver || isPaused) {
        animationId = requestAnimationFrame(gameLoop)
        return
      }
      
      const state = gameStateRef.current
      
      // Move snake at controlled speed
      if (timestamp - lastMove > state.speed) {
        lastMove = timestamp
        
        // Move snake
        const head = { ...state.snake[0] }
        head.x += state.direction.x
        head.y += state.direction.y
        
        // Check wall collision
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          endGame()
          return
        }
        
        // Check self collision
        if (state.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
          endGame()
          return
        }
        
        state.snake.unshift(head)
        
        // Check rat collision
        const eatenRatIndex = state.rats.findIndex(rat => rat.x === head.x && rat.y === head.y)
        if (eatenRatIndex !== -1) {
          state.rats.splice(eatenRatIndex, 1)
          setScore(prev => prev + 10)
          state.speed = Math.max(100, state.speed - 2) // Speed up
          spawnRat()
        } else {
          state.snake.pop()
        }
      }
      
      // Draw everything
      ctx.fillStyle = '#F3F4F6'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // Draw grid
      ctx.strokeStyle = '#E5E7EB'
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath()
        ctx.moveTo(i * cellSize, 0)
        ctx.lineTo(i * cellSize, canvas.height)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(0, i * cellSize)
        ctx.lineTo(canvas.width, i * cellSize)
        ctx.stroke()
      }
      
      // Draw snake
      state.snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#D4AF37' : '#87A96B'
        ctx.fillRect(
          segment.x * cellSize + 2,
          segment.y * cellSize + 2,
          cellSize - 4,
          cellSize - 4
        )
      })
      
      // Draw rats
      ctx.fillStyle = '#6B7280'
      state.rats.forEach(rat => {
        ctx.beginPath()
        ctx.arc(
          rat.x * cellSize + cellSize / 2,
          rat.y * cellSize + cellSize / 2,
          cellSize / 3,
          0,
          Math.PI * 2
        )
        ctx.fill()
      })
      
      animationId = requestAnimationFrame(gameLoop)
    }
    
    const endGame = async () => {
      setGameOver(true)
      if (guestId && score > 0) {
        try {
          await updateGuestScore(guestId, score)
        } catch (error) {
          console.error('Failed to save score:', error)
        }
      }
    }
    
    animationId = requestAnimationFrame(gameLoop)
    
    return () => cancelAnimationFrame(animationId)
  }, [gameOver, isPaused, guestId, score, cellSize])

  const handleRestart = () => {
    gameStateRef.current = {
      snake: [{ x: 10, y: 10 }],
      direction: { x: 1, y: 0 },
      rats: [],
      lastRender: 0,
      speed: INITIAL_SPEED
    }
    setScore(0)
    setGameOver(false)
    setIsPaused(false)
    
    // Spawn initial rats
    for (let i = 0; i < 3; i++) {
      spawnRat()
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4" ref={containerRef}>
      <div className="w-full max-w-3xl mx-auto">
        <div className="bg-white rounded-xl shadow-2xl p-4 md:p-6">
          {/* Header */}
          <div className="text-center mb-3 md:mb-4">
            <h2 className="text-lg md:text-2xl font-bold text-gray-800 font-pixel text-xs md:text-base mb-2">
              婚礼贪吃蛇游戏
            </h2>
            <div className="flex justify-center gap-4 md:gap-8 text-sm md:text-base text-gray-700">
              <span>得分: <span className="font-bold text-wedding-gold">{score}</span></span>
              <span>{gameOver ? '💀 游戏结束' : isPaused ? '⏸ 已暂停' : '🎮 游戏中'}</span>
            </div>
          </div>

          {/* Game Canvas Container */}
          <div className="flex justify-center">
            <div className="relative inline-block">
              <canvas
                ref={canvasRef}
                className="border-4 border-gray-800 rounded"
                style={{ maxWidth: '100%', height: 'auto' }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              />
              
              {gameOver && (
                <div className="absolute inset-0 bg-black/70 flex items-center justify-center rounded">
                  <div className="bg-white p-4 md:p-6 rounded-lg text-center mx-4">
                    <h3 className="text-xl md:text-2xl font-bold mb-2">游戏结束！</h3>
                    <p className="text-base md:text-lg mb-4">最终得分: {score}</p>
                    <div className="space-y-2">
                      <button
                        onClick={handleRestart}
                        className="w-full px-3 py-2 bg-wedding-gold text-white text-sm md:text-base rounded hover:bg-yellow-600 transition-colors"
                      >
                        重新开始
                      </button>
                      <button
                        onClick={() => onComplete(score)}
                        className="w-full px-3 py-2 bg-gray-600 text-white text-sm md:text-base rounded hover:bg-gray-700 transition-colors"
                      >
                        继续
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="mt-3 md:mt-4 text-center">
            <p className="text-xs md:text-sm text-gray-600 mb-2">
              🎮 滑动或使用方向键控制 • 空格键暂停
            </p>
            <div className="flex justify-center gap-3 md:gap-4">
              {!gameOver && (
                <button
                  onClick={() => setIsPaused(!isPaused)}
                  className="px-3 md:px-4 py-1.5 md:py-2 bg-gray-600 text-white text-sm md:text-base rounded hover:bg-gray-700 transition-colors"
                >
                  {isPaused ? '继续' : '暂停'}
                </button>
              )}
              <button
                onClick={onSkip}
                className="px-3 md:px-4 py-1.5 md:py-2 bg-gray-400 text-white text-sm md:text-base rounded hover:bg-gray-500 transition-colors"
              >
                跳过游戏
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-3 md:mt-4 p-3 md:p-4 bg-gray-100 rounded text-xs md:text-sm text-gray-700">
            <p className="font-semibold mb-1">游戏玩法：</p>
            <ul className="space-y-0.5 md:space-y-1">
              <li>• 控制蛇吃掉灰色老鼠</li>
              <li>• 避免撞墙或咬到自己</li>
              <li>• 得分越高速度越快</li>
              <li>• 每只老鼠10分</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SnakeGame