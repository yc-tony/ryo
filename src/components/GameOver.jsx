import './GameOver.css'

function GameOver({ winner, onPlayAgain }) {
  return (
    <div className="game-over">
      <div className="game-over-card">
        <div className="trophy">🏆</div>
        <h2>遊戲結束</h2>
        <div className="winner-text">{winner} 獲勝！</div>
        <div className="celebration">🎉 🎊 🎉</div>
        <button className="btn-primary" onClick={onPlayAgain}>
          再玩一次
        </button>
      </div>
    </div>
  )
}

export default GameOver

