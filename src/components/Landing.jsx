import { useState, useEffect } from 'react'
import Leaderboard from './Leaderboard'

function Landing({ onNavigate }) {
  const [showLeaderboard, setShowLeaderboard] = useState(false)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="mb-8">
          <img 
            src="/coupleLogo.png" 
            alt="Ran & Ryan" 
            className="w-32 h-32 mx-auto mb-4 rounded-full shadow-lg"
          />
        </div>

        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-bold text-gray-800"
              style={{ fontFamily: 'Playfair Display, serif' }}>
            冉 & 莱恩
          </h1>
          <p className="text-xl md:text-2xl lg:text-3xl text-gray-600">
            我们要结婚了！
          </p>
          <div className="flex items-center justify-center space-x-4 text-gray-700">
            <span className="text-lg">📅 2026年2月7日</span>
            <span className="text-lg">📍 新加坡 1-Alfaro</span>
          </div>
        </div>

        <div className="space-y-4 mt-12">
          <button
            onClick={() => onNavigate('rsvp')}
            className="w-full md:w-auto px-12 py-4 bg-wedding-gold text-white font-semibold text-lg rounded-full hover:bg-yellow-600 transition-all transform hover:scale-105 shadow-lg"
          >
            回复出席
          </button>
          
          <div>
            <button
              onClick={() => setShowLeaderboard(!showLeaderboard)}
              className="text-gray-600 hover:text-gray-800 underline transition-colors"
            >
              {showLeaderboard ? '隐藏' : '查看'}游戏排行榜 🎮
            </button>
          </div>
        </div>

        {showLeaderboard && (
          <div className="mt-8 bg-white/80 backdrop-blur rounded-xl shadow-xl p-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800 font-pixel text-sm">
              🏆 最高分玩家
            </h2>
            <Leaderboard limit={3} />
            <p className="mt-4 text-sm text-gray-600">
              回复出席后可以玩游戏争夺榜首！
            </p>
          </div>
        )}

        <div className="mt-16 text-4xl animate-bounce">
          💍❤️💍
        </div>
      </div>
    </div>
  )
}

export default Landing