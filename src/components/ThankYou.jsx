import { useState, useEffect } from 'react'
import Leaderboard from './LeaderBoard'

function ThankYou({ guestData, gameScore, onPlayAgain, onHome }) {
  const [showFullLeaderboard, setShowFullLeaderboard] = useState(false)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-xl shadow-xl p-8 text-center mb-6">
          <div className="text-6xl mb-4">
            {guestData?.attending ? '🎊' : '💝'}
          </div>
          
          <h1 className="text-4xl font-bold text-gray-800 mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
            谢谢{guestData?.name ? `您，${guestData.name}` : ''}！
          </h1>
          
          {guestData?.attending ? (
            <div className="space-y-3 text-gray-700">
              <p className="text-lg">
                我们很期待与您一起庆祝！
              </p>
              <div className="bg-wedding-pink/20 rounded-lg p-4 mt-4">
                <p className="font-semibold">您的回复摘要：</p>
                <div className="mt-2 text-left inline-block">
                  <p>✅ 出席婚礼</p>
                  {guestData.attending_solemnisation && <p>✅ 参加注册仪式</p>}
                  <p>🍽️ 主菜选择：{guestData.main_choice === 'beef' ? '牛肉' : '猪肉'}</p>
                  {guestData.plus_one && (
                    <p>👥 伴侣主菜： {guestData.plus_one_main_choice === 'beef' ? '牛肉' : '猪肉'}</p>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-4">
                请记住日期：2026年2月7日于 新加坡 1-Alfaro
              </p>
            </div>
          ) : (
            <div className="space-y-3 text-gray-700">
              <p className="text-lg">
                虽然您无法出席，但我们感谢您的回复！
              </p>
              <p className="text-gray-600">
                我们的心与您同在 💕
              </p>
            </div>
          )}
        </div>

        {gameScore > 0 && (
          <div className="bg-white rounded-xl shadow-xl p-6 text-center mb-6">
            <h2 className="text-2xl font-bold mb-2 font-pixel text-sm">
              🎮 您的游戏得分
            </h2>
            <p className="text-4xl font-bold text-wedding-gold">{gameScore}</p>
            <button
              onClick={onPlayAgain}
              className="mt-4 px-6 py-2 bg-wedding-gold text-white rounded-full hover:bg-yellow-600 transition-all transform hover:scale-105"
            >
              再玩一次
            </button>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-gray-800 font-pixel text-sm">
              🏆 排行榜
            </h2>
            <button
              onClick={() => setShowFullLeaderboard(!showFullLeaderboard)}
              className="text-sm text-gray-600 hover:text-gray-800 underline"
            >
              {showFullLeaderboard ? '显示前三名' : '显示完整排行榜'}
            </button>
          </div>
          <Leaderboard limit={showFullLeaderboard ? 10 : 3} />
          
          {!gameScore && guestData?.attending && (
            <div className="mt-4 text-center">
              <button
                onClick={onPlayAgain}
                className="px-6 py-2 bg-wedding-gold text-white rounded-full hover:bg-yellow-600 transition-all"
              >
                玩游戏！🎮
              </button>
            </div>
          )}
        </div>

        <div className="text-center">
          <button
            onClick={onHome}
            className="px-8 py-3 bg-gray-600 text-white rounded-full hover:bg-gray-700 transition-all"
          >
            返回主页
          </button>
        </div>
      </div>
    </div>
  )
}

export default ThankYou