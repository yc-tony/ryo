import { useState, useEffect } from 'react'
import './BattleField.css'

const WEAPONS = {
  sword: { name: '劍', icon: '⚔️', range: 2 },
  bow: { name: '弓', icon: '🏹', range: 16 },
  shield: { name: '盾牌', icon: '🛡️', range: 0 },
  staff: { name: '法杖', icon: '🔮', range: 8 }
}

const BOARD_WIDTH = 20
const BOARD_HEIGHT = 15

function BattleField({ players, units: initialUnits, onGameOver }) {
  const [units, setUnits] = useState(initialUnits)
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0)
  const [phase, setPhase] = useState('move') // move, attack, end
  const [selectedUnit, setSelectedUnit] = useState(null)
  const [selectedTarget, setSelectedTarget] = useState(null)
  const [moveDistance, setMoveDistance] = useState(0)
  const [hoveredCell, setHoveredCell] = useState(null)
  
  // 獲取當前回合的單位
  const getCurrentUnit = () => {
    const aliveUnits = units.filter(u => u.alive)
    if (aliveUnits.length === 0) return null
    return aliveUnits[currentTurnIndex % aliveUnits.length]
  }

  const currentUnit = getCurrentUnit()

  useEffect(() => {
    if (currentUnit) {
      setSelectedUnit(currentUnit)
      setMoveDistance(0)
    }
  }, [currentTurnIndex])

  // 檢查遊戲是否結束
  useEffect(() => {
    const player1Alive = units.some(u => u.playerId === 1 && u.alive)
    const player2Alive = units.some(u => u.playerId === 2 && u.alive)
    
    if (!player1Alive) {
      onGameOver(2)
    } else if (!player2Alive) {
      onGameOver(1)
    }
  }, [units])

  // 移動單位
  const handleMove = (x, y) => {
    if (phase !== 'move' || !currentUnit) return

    const distance = Math.abs(currentUnit.position.x - x) + Math.abs(currentUnit.position.y - y)
    const maxMove = currentUnit.hp * 2

    if (distance > maxMove) {
      alert(`移動距離超過限制！最多可移動 ${maxMove} 格`)
      return
    }

    // 檢查目標格子是否被佔用
    const occupied = units.some(u => 
      u.alive && u.id !== currentUnit.id && u.position.x === x && u.position.y === y
    )

    if (occupied) {
      alert('該位置已被佔用！')
      return
    }

    // 更新位置
    const newUnits = units.map(u => 
      u.id === currentUnit.id 
        ? { ...u, position: { x, y } }
        : u
    )

    setUnits(newUnits)
    setMoveDistance(distance)
    setPhase('attack')
  }

  // 計算攻擊範圍
  const getAttackRange = (unit) => {
    if (!unit) return 0
    
    let range = 0
    
    if (unit.twoHandWeapon) {
      // 雙手使用武器
      range = WEAPONS[unit.twoHandWeapon]?.range || 0
    } else if (unit.mainHand) {
      // 單手使用主手武器
      range = WEAPONS[unit.mainHand]?.range || 0
    }
    
    return range
  }

  // 攻擊目標
  const handleAttack = (target) => {
    if (phase !== 'attack' || !currentUnit) return

    const distance = Math.abs(currentUnit.position.x - target.position.x) + 
                    Math.abs(currentUnit.position.y - target.position.y)
    const attackRange = getAttackRange(currentUnit)

    if (distance > attackRange) {
      alert(`目標超出攻擊範圍！攻擊範圍：${attackRange} 格`)
      return
    }

    setSelectedTarget(target)
    setPhase('combat')
  }

  // 戰鬥結算
  const handleCombat = () => {
    if (!selectedTarget || !currentUnit) return

    const attackerDice = prompt(`攻擊方 ${currentUnit.name}\n請輸入 ${currentUnit.attack} 顆攻擊骰的結果（用空格分隔）：`)
    if (!attackerDice) return

    const defenderDice = prompt(`防禦方 ${selectedTarget.name}\n請輸入 ${selectedTarget.defense} 顆防禦骰的結果（用空格分隔）：`)
    if (!defenderDice) return

    const attackTotal = attackerDice.split(' ').reduce((sum, val) => sum + (parseInt(val) || 0), 0)
    const defenseTotal = defenderDice.split(' ').reduce((sum, val) => sum + (parseInt(val) || 0), 0)

    let damage = Math.max(0, attackTotal - defenseTotal)

    if (damage > 0) {
      const newUnits = units.map(u => {
        if (u.id === selectedTarget.id) {
          const newHp = Math.max(0, u.hp - damage)
          return {
            ...u,
            hp: newHp,
            alive: newHp > 0
          }
        }
        return u
      })

      setUnits(newUnits)
      alert(`造成 ${damage} 點傷害！\n${selectedTarget.name} 剩餘 HP：${Math.max(0, selectedTarget.hp - damage)}`)
    } else {
      alert('攻擊被完全防禦！')
    }

    nextTurn()
  }

  // 跳過攻擊
  const skipAttack = () => {
    nextTurn()
  }

  // 下一回合
  const nextTurn = () => {
    setCurrentTurnIndex(prev => prev + 1)
    setPhase('move')
    setSelectedTarget(null)
    setMoveDistance(0)
  }

  // 渲染棋盤
  const renderBoard = () => {
    const cells = []
    
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        const unit = units.find(u => u.alive && u.position.x === x && u.position.y === y)
        const isCurrentUnit = unit && currentUnit && unit.id === currentUnit.id
        const isEnemy = unit && currentUnit && unit.playerId !== currentUnit.playerId
        const isAttackable = isEnemy && phase === 'attack' && selectedTarget === null
        const isHovered = hoveredCell && hoveredCell.x === x && hoveredCell.y === y
        
        // 計算是否在移動範圍內
        const isInMoveRange = currentUnit && phase === 'move' && 
          (Math.abs(currentUnit.position.x - x) + Math.abs(currentUnit.position.y - y)) <= currentUnit.hp * 2

        // 計算是否在攻擊範圍內
        const attackRange = getAttackRange(currentUnit)
        const isInAttackRange = currentUnit && phase === 'attack' && isEnemy &&
          (Math.abs(currentUnit.position.x - x) + Math.abs(currentUnit.position.y - y)) <= attackRange

        cells.push(
          <div
            key={`${x}-${y}`}
            className={`board-cell 
              ${isCurrentUnit ? 'current-unit' : ''} 
              ${isEnemy ? 'enemy-unit' : ''}
              ${isInMoveRange && !unit ? 'movable' : ''}
              ${isInAttackRange ? 'attackable' : ''}
              ${isHovered ? 'hovered' : ''}
            `}
            onClick={() => {
              if (phase === 'move' && !unit) {
                handleMove(x, y)
              } else if (phase === 'attack' && isEnemy) {
                handleAttack(unit)
              }
            }}
            onMouseEnter={() => setHoveredCell({ x, y })}
            onMouseLeave={() => setHoveredCell(null)}
          >
            {unit && (
              <div className={`unit-piece player${unit.playerId}`}>
                <div className="unit-icon">
                  {unit.twoHandWeapon ? WEAPONS[unit.twoHandWeapon].icon : WEAPONS[unit.mainHand]?.icon}
                </div>
                <div className="unit-hp">{unit.hp}</div>
              </div>
            )}
          </div>
        )
      }
    }
    
    return cells
  }

  if (!currentUnit) {
    return <div className="battle-field">遊戲結束</div>
  }

  const currentPlayer = players.find(p => p.id === currentUnit.playerId)

  return (
    <div className="battle-field">
      <div className="battle-info">
        <div className="info-section">
          <h3>當前回合</h3>
          <div className="current-player">{currentPlayer?.name}</div>
          <div className="current-unit-name">{currentUnit.name}</div>
        </div>

        <div className="info-section">
          <h3>階段</h3>
          <div className="phase-display">
            {phase === 'move' && '🚶 移動階段'}
            {phase === 'attack' && '⚔️ 攻擊階段'}
            {phase === 'combat' && '💥 戰鬥結算'}
          </div>
        </div>

        <div className="info-section">
          <h3>單位狀態</h3>
          <div className="unit-stats">
            <div>❤️ HP: {currentUnit.hp}/{currentUnit.maxHp}</div>
            <div>⚔️ 攻擊: {currentUnit.attack}🎲</div>
            <div>🛡️ 防禦: {currentUnit.defense}🎲</div>
            <div>📏 移動: {currentUnit.hp * 2} 格</div>
            <div>🎯 範圍: {getAttackRange(currentUnit)} 格</div>
          </div>
        </div>
      </div>

      <div className="board-container">
        <div className="board" style={{
          gridTemplateColumns: `repeat(${BOARD_WIDTH}, 1fr)`
        }}>
          {renderBoard()}
        </div>
      </div>

      <div className="action-panel">
        {phase === 'move' && (
          <div className="action-content">
            <p>點擊棋盤上的格子移動單位（最多 {currentUnit.hp * 2} 格）</p>
            <button className="btn-skip" onClick={() => setPhase('attack')}>
              跳過移動
            </button>
          </div>
        )}

        {phase === 'attack' && (
          <div className="action-content">
            <p>選擇敵方單位進行攻擊（攻擊範圍：{getAttackRange(currentUnit)} 格）</p>
            <button className="btn-skip" onClick={skipAttack}>
              跳過攻擊
            </button>
          </div>
        )}

        {phase === 'combat' && selectedTarget && (
          <div className="action-content">
            <div className="combat-info">
              <p>攻擊方：{currentUnit.name} ({currentUnit.attack}🎲)</p>
              <p>防禦方：{selectedTarget.name} ({selectedTarget.defense}🎲)</p>
            </div>
            <button className="btn-primary" onClick={handleCombat}>
              開始戰鬥結算
            </button>
          </div>
        )}
      </div>

      {/* 戰場圖例 */}
      <div className="legend">
        <div className="legend-item">
          <div className="legend-color current"></div>
          <span>當前單位</span>
        </div>
        <div className="legend-item">
          <div className="legend-color movable"></div>
          <span>可移動</span>
        </div>
        <div className="legend-item">
          <div className="legend-color attackable"></div>
          <span>可攻擊</span>
        </div>
      </div>
    </div>
  )
}

export default BattleField

