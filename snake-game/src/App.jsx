import { useState, useEffect, useCallback, useRef } from 'react'
import './App.css'

const GRID_SIZE = 20
const CELL_SIZE = 20
const INITIAL_SPEED = 150

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
}

function App() {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }])
  const [food, setFood] = useState({ x: 15, y: 15 })
  const [direction, setDirection] = useState({ x: 1, y: 0 })
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('snakeHighScore')
    return saved ? parseInt(saved, 10) : 0
  })

  const directionRef = useRef(direction)
  const gameLoopRef = useRef(null)

  useEffect(() => {
    directionRef.current = direction
  }, [direction])

  const generateFood = useCallback((currentSnake) => {
    let newFood
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      }
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y))
    return newFood
  }, [])

  const checkCollision = useCallback((head, currentSnake) => {
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true
    }
    return currentSnake.some(segment => segment.x === head.x && segment.y === head.y)
  }, [])

  const moveSnake = useCallback(() => {
    setSnake(currentSnake => {
      const head = currentSnake[0]
      const newHead = {
        x: head.x + directionRef.current.x,
        y: head.y + directionRef.current.y,
      }

      if (checkCollision(newHead, currentSnake)) {
        setGameOver(true)
        setIsPlaying(false)
        if (score > highScore) {
          setHighScore(score)
          localStorage.setItem('snakeHighScore', score.toString())
        }
        return currentSnake
      }

      const newSnake = [newHead, ...currentSnake]

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10)
        setFood(generateFood(newSnake))
        return newSnake
      }

      newSnake.pop()
      return newSnake
    })
  }, [food, checkCollision, generateFood, score, highScore])

  useEffect(() => {
    if (isPlaying && !gameOver) {
      gameLoopRef.current = setInterval(moveSnake, INITIAL_SPEED)
    }
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current)
      }
    }
  }, [isPlaying, gameOver, moveSnake])

  const handleKeyDown = useCallback((e) => {
    if (!DIRECTIONS[e.key]) return

    e.preventDefault()

    const newDirection = DIRECTIONS[e.key]
    setDirection(current => {
      if (current.x + newDirection.x === 0 && current.y + newDirection.y === 0) {
        return current
      }
      return newDirection
    })
  }, [])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  const startGame = () => {
    setSnake([{ x: 10, y: 10 }])
    setFood(generateFood([{ x: 10, y: 10 }]))
    setDirection({ x: 1, y: 0 })
    directionRef.current = { x: 1, y: 0 }
    setGameOver(false)
    setScore(0)
    setIsPlaying(true)
  }

  const restartGame = () => {
    startGame()
  }

  return (
    <div className="game-container">
      <h1>贪吃蛇游戏</h1>
      
      <div className="score-board">
        <div className="score">分数: {score}</div>
        <div className="high-score">最高分: {highScore}</div>
      </div>

      <div 
        className="game-board"
        style={{
          width: GRID_SIZE * CELL_SIZE,
          height: GRID_SIZE * CELL_SIZE,
        }}
      >
        {snake.map((segment, index) => (
          <div
            key={index}
            className={`snake-segment ${index === 0 ? 'snake-head' : ''}`}
            style={{
              left: segment.x * CELL_SIZE,
              top: segment.y * CELL_SIZE,
              width: CELL_SIZE - 2,
              height: CELL_SIZE - 2,
            }}
          />
        ))}
        
        <div
          className="food"
          style={{
            left: food.x * CELL_SIZE,
            top: food.y * CELL_SIZE,
            width: CELL_SIZE - 2,
            height: CELL_SIZE - 2,
          }}
        />

        {!isPlaying && !gameOver && (
          <div className="overlay">
            <button className="start-button" onClick={startGame}>
              开始游戏
            </button>
            <p className="instructions">使用方向键控制蛇的移动</p>
          </div>
        )}

        {gameOver && (
          <div className="overlay">
            <div className="game-over">游戏结束</div>
            <div className="final-score">最终得分: {score}</div>
            <button className="restart-button" onClick={restartGame}>
              重新开始
            </button>
          </div>
        )}
      </div>

      <div className="controls-info">
        <p>使用 ↑ ↓ ← → 方向键控制蛇的移动</p>
        <p>吃到食物得10分，蛇会变长</p>
        <p>撞墙或撞到自己游戏结束</p>
      </div>
    </div>
  )
}

export default App
