import { useState } from 'react'
import './PlayerSetup.css'

function PlayerSetup({ onNext }) {
  const [player1, setPlayer1] = useState('玩家一')
  const [player2, setPlayer2] = useState('玩家二')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (player1.trim() && player2.trim()) {
      onNext(player1.trim(), player2.trim())
    } else {
      alert('請輸入兩位玩家的名稱！')
    }
  }

  return (
    <div className="player-setup">
      <div className="setup-card">
        <h2>🎯 輸入玩家名稱</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="player1">玩家 1</label>
            <input
              id="player1"
              type="text"
              value={player1}
              onChange={(e) => setPlayer1(e.target.value)}
              placeholder="輸入玩家 1 名稱"
              maxLength={20}
            />
          </div>

          <div className="input-group">
            <label htmlFor="player2">玩家 2</label>
            <input
              id="player2"
              type="text"
              value={player2}
              onChange={(e) => setPlayer2(e.target.value)}
              placeholder="輸入玩家 2 名稱"
              maxLength={20}
            />
          </div>

          <button type="submit" className="btn-primary">
            下一步 →
          </button>
        </form>
      </div>
    </div>
  )
}

export default PlayerSetup

