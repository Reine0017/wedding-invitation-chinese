import { useState, useEffect } from 'react'
import AccessCode from './components/AccessCode'
import Landing from './components/Landing'
import RSVPForm from './components/RSVPForm'
import SnakeGame from './components/SnakeGame'
import ThankYou from './components/ThankYou'
import './App.css'

function App() {
  const [hasAccess, setHasAccess] = useState(false)
  const [currentView, setCurrentView] = useState('landing')
  const [guestData, setGuestData] = useState(null)
  const [gameScore, setGameScore] = useState(0)

  useEffect(() => {
    // Check if user already has access
    const savedAccess = localStorage.getItem('wedding_access')
    if (savedAccess === 'granted') {
      setHasAccess(true)
    }
  }, [])

  const handleNavigation = (view, data = null) => {
    setCurrentView(view)
    if (data) {
      setGuestData(data)
    }
  }

  const handleGameComplete = (score) => {
    setGameScore(score)
    handleNavigation('thankyou')
  }

  return (
    <>
      {!hasAccess ? (
        <AccessCode onSuccess={() => setHasAccess(true)} />
      ) : (
        <div className="min-h-screen bg-gradient-to-br from-wedding-pink/20 via-white to-wedding-sage/20">
          {currentView === 'landing' && (
            <Landing onNavigate={handleNavigation} />
          )}
          {currentView === 'rsvp' && (
            <RSVPForm onNavigate={handleNavigation} />
          )}
          {currentView === 'game' && (
            <SnakeGame 
              guestId={guestData?.id} 
              onComplete={handleGameComplete}
              onSkip={() => handleNavigation('thankyou')}
            />
          )}
          {currentView === 'thankyou' && (
            <ThankYou 
              guestData={guestData}
              gameScore={gameScore}
              onPlayAgain={() => handleNavigation('game')}
              onHome={() => handleNavigation('landing')}
            />
          )}
        </div>
      )}
    </>
  )
}

export default App