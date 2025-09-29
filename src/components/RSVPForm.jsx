import { useState } from 'react'
import { saveGuestRSVP } from '../../lib/supabase'

function RSVPForm({ onNavigate }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    attending: null,
    attending_solemnisation: null,
    main_choice: '',
    plus_one: null,
    plus_one_main_choice: '',
    dietary_restrictions: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (playGame = true) => {
    setError('')
    
    // Validation
    if (!formData.name) {
      setError('请输入您的姓名')
      return
    }
    if (formData.attending === null) {
      setError('请告知您是否出席')
      return
    }
    if (formData.attending && !formData.main_choice) {
      setError('请选择您的主菜')
      return
    }
    if (formData.plus_one && !formData.plus_one_main_choice) {
      setError('请为您的伴侣选择主菜')
      return
    }

    setLoading(true)
    try {
      const savedGuest = await saveGuestRSVP(formData)
      if (playGame) {
        onNavigate('game', savedGuest)
      } else {
        onNavigate('thankyou', savedGuest)
      }
    } catch (err) {
      setError('保存失败，请重试。')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>
            婚礼回复
          </h1>
          <p className="text-gray-600">冉 & 莱恩 • 2026年2月7日</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">婚礼流程</h2>
          <div className="space-y-2 text-gray-700">
            <div className="flex items-start">
              <span className="font-semibold w-24 flex-shrink-0">5:30 PM</span>
              <span className="text-gray-700">美味小食和轻食</span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold w-24 flex-shrink-0">6:00 PM</span>
              <span className="text-gray-700">注册仪式，婚礼誓词，交换戒指，拍美照</span>
            </div>
            <div className="flex items-start">
              <span className="font-semibold w-24 flex-shrink-0">7:00 PM</span>
              <span className="text-gray-700">餐厅晚宴，可能有蛋糕，肯定有香槟</span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t">
            <p className="text-gray-700">📍 地点：新加坡 1-Alfaro</p>
          </div>
        </div>

        {/* RSVP Form */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">您的信息</h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                您的姓名 *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-gold focus:border-transparent"
                placeholder="请输入您的全名"
              />
            </div>

            {/* Contact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  电子邮箱（选填）
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-gold focus:border-transparent"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  电话号码（选填）
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-gold focus:border-transparent"
                  placeholder="+65 1234 5678"
                />
              </div>
            </div>

            {/* Attending */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                您会出席婚礼吗？*
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => handleChange('attending', true)}
                  className={`px-6 py-2 rounded-lg border-2 transition-all ${
                    formData.attending === true 
                      ? 'border-wedding-gold bg-wedding-gold text-white' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  是的，我会出席！🎉
                </button>
                <button
                  type="button"
                  onClick={() => handleChange('attending', false)}
                  className={`px-6 py-2 rounded-lg border-2 transition-all ${
                    formData.attending === false 
                      ? 'border-gray-600 bg-gray-600 text-white' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  抱歉，无法出席 😢
                </button>
              </div>
            </div>

            {/* Conditional questions if attending */}
            {formData.attending && (
              <>
                {/* Main Course */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    主菜选择 *（其他菜品已预定）
                  </label>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleChange('main_choice', 'beef')}
                      className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                        formData.main_choice === 'beef' 
                          ? 'border-wedding-gold bg-wedding-gold/10' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      🥩 烤安格斯牛里脊
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChange('main_choice', 'pork')}
                      className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                        formData.main_choice === 'pork' 
                          ? 'border-wedding-gold bg-wedding-gold/10' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      🍖 柴火烤伊比利亚黑猪
                    </button>
                  </div>
                </div>

                {/* Plus One */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    您会携伴出席吗？
                  </label>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => handleChange('plus_one', true)}
                      className={`px-6 py-2 rounded-lg border-2 transition-all ${
                        formData.plus_one === true 
                          ? 'border-wedding-gold bg-wedding-gold text-white' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      是
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChange('plus_one', false)}
                      className={`px-6 py-2 rounded-lg border-2 transition-all ${
                        formData.plus_one === false 
                          ? 'border-gray-600 bg-gray-600 text-white' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      否
                    </button>
                  </div>
                </div>

                {/* Plus One Main Choice */}
                {formData.plus_one && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      伴侣的主菜选择 *
                    </label>
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => handleChange('plus_one_main_choice', 'beef')}
                        className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                          formData.plus_one_main_choice === 'beef' 
                            ? 'border-wedding-gold bg-wedding-gold/10' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        🥩 牛肉
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChange('plus_one_main_choice', 'pork')}
                        className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                          formData.plus_one_main_choice === 'pork' 
                            ? 'border-wedding-gold bg-wedding-gold/10' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        🍖 猪肉
                      </button>
                    </div>
                  </div>
                )}

                {/* Dietary Restrictions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    饮食限制或过敏
                  </label>
                  <textarea
                    value={formData.dietary_restrictions}
                    onChange={(e) => handleChange('dietary_restrictions', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-wedding-gold focus:border-transparent"
                    rows="3"
                    placeholder="请告知我们任何过敏或饮食要求..."
                  />
                </div>
              </>
            )}

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={() => handleSubmit(true)}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-wedding-gold text-white font-semibold rounded-lg hover:bg-yellow-600 transition-all transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '保存中...' : '提交并玩游戏 🎮'}
              </button>
              <button
                onClick={() => handleSubmit(false)}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '保存中...' : '仅提交'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RSVPForm