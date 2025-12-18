import './ModeSelection.css'

function ModeSelection({ onSelect }) {
  return (
    <div className="mode-selection">
      <div className="mode-card">
        <h2>⚔️ 選擇對戰模式</h2>
        <div className="mode-buttons">
          <button 
            className="mode-btn" 
            onClick={() => onSelect(1)}
          >
            <div className="mode-icon">1️⃣</div>
            <div className="mode-text">1 vs 1</div>
            <div className="mode-desc">單挑決戰</div>
          </button>

          <button 
            className="mode-btn" 
            onClick={() => onSelect(2)}
          >
            <div className="mode-icon">2️⃣</div>
            <div className="mode-text">2 vs 2</div>
            <div className="mode-desc">雙人配合</div>
          </button>

          <button 
            className="mode-btn" 
            onClick={() => onSelect(3)}
          >
            <div className="mode-icon">3️⃣</div>
            <div className="mode-text">3 vs 3</div>
            <div className="mode-desc">團隊戰鬥</div>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ModeSelection

