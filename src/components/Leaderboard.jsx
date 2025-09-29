import { useState, useEffect } from 'react'
import { getLeaderboard } from '../../lib/supabase'

function Leaderboard({ limit = 10 }) {
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLeaderboard()
  }, [])

  const loadLeaderboard = async () => {
    try {
      const data = await getLeaderboard()
      setLeaders(data.slice(0, limit))
    } catch (error) {
      console.error('Failed to load leaderboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-4">
        <p className="text-gray-500">加载排行榜中...</p>
      </div>
    )
  }

  if (leaders.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-gray-500">还没有分数记录，成为第一个玩家吧！</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {leaders.map((player, index) => (
        <div
          key={index}
          className={`flex items-center justify-between p-3 rounded-lg ${
            index === 0 ? 'bg-yellow-100 border-2 border-wedding-gold' :
            index === 1 ? 'bg-gray-100 border-2 border-gray-400' :
            index === 2 ? 'bg-orange-50 border-2 border-orange-400' :
            'bg-gray-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">
              {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
            </span>
            <span className="font-semibold text-gray-800">{player.name}</span>
          </div>
          <span className="font-bold text-lg text-gray-700">
            {player.game_high_score} 分
          </span>
        </div>
      ))}
    </div>
  )
}

export default Leaderboard