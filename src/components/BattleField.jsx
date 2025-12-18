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

// 擲骰子函數
const rollDice = (count) => {
  const results = []
  for (let i = 0; i < count; i++) {
    results.push(Math.floor(Math.random() * 2)) // 0 或 1
  }
  return results
}

function BattleField({ players, units: initialUnits, onGameOver }) {
  const [units, setUnits] = useState(initialUnits)
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0)
  const [phase, setPhase] = useState('selectWeapon') // selectWeapon, move, attack, combat
  const [selectedUnit, setSelectedUnit] = useState(null)
  const [selectedTarget, setSelectedTarget] = useState(null)
  const [moveDistance, setMoveDistance] = useState(0)
  const [hoveredCell, setHoveredCell] = useState(null)
  const [diceAnimation, setDiceAnimation] = useState(null)
  const [combatLog, setCombatLog] = useState([])
  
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
      setPhase('selectWeapon')
      setCombatLog([])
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

  // 選擇武器和使用方式
  const handleWeaponSelect = (weapon, mode) => {
    const newUnits = units.map(u => 
      u.id === currentUnit.id 
        ? { ...u, currentWeapon: weapon, weaponMode: mode }
        : u
    )
    setUnits(newUnits)
    setPhase('move')
    
    addLog(`${currentUnit.name} 選擇了 ${mode === 'single' ? '單手' : '雙手'}使用 ${WEAPONS[weapon].icon}${WEAPONS[weapon].name}`)
  }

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
    
    addLog(`${currentUnit.name} 移動了 ${distance} 格`)
  }

  // 計算攻擊範圍
  const getAttackRange = (unit) => {
    if (!unit || !unit.currentWeapon) return 0
    
    const weapon = WEAPONS[unit.currentWeapon]
    let range = weapon.range
    
    // 雙手使用可能有加成（根據規則調整）
    if (unit.weaponMode === 'twohand') {
      if (unit.currentWeapon === 'bow') {
        // 弓雙手使用範圍不變但有其他加成
        range = weapon.range
      }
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
    
    addLog(`${currentUnit.name} 攻擊 ${target.name}！`)
    
    // 自動擲骰子
    setTimeout(() => {
      performCombat(target)
    }, 500)
  }

  // 執行戰鬥
  const performCombat = (target) => {
    // 攻擊方擲骰
    const attackDice = rollDice(currentUnit.attack)
    const attackTotal = attackDice.reduce((sum, val) => sum + val, 0)
    
    setDiceAnimation({
      type: 'attack',
      dice: attackDice,
      total: attackTotal,
      unit: currentUnit.name
    })
    
    addLog(`${currentUnit.name} 擲攻擊骰：${attackDice.join(', ')} = ${attackTotal}`)
    
    // 等待動畫
    setTimeout(() => {
      // 防禦方擲骰
      const defenseDice = rollDice(target.defense)
      const defenseTotal = defenseDice.reduce((sum, val) => sum + val, 0)
      
      setDiceAnimation({
        type: 'defense',
        dice: defenseDice,
        total: defenseTotal,
        unit: target.name
      })
      
      addLog(`${target.name} 擲防禦骰：${defenseDice.join(', ')} = ${defenseTotal}`)
      
      // 計算傷害
      setTimeout(() => {
        calculateDamage(attackTotal, defenseTotal, target)
      }, 1500)
    }, 1500)
  }

  // 計算傷害
  const calculateDamage = (attackTotal, defenseTotal, target) => {
    let damage = Math.max(0, attackTotal - defenseTotal)
    
    // 根據武器和使用方式調整傷害
    if (currentUnit.weaponMode === 'twohand') {
      if (currentUnit.currentWeapon === 'sword') {
        damage += 1 // 雙手劍額外 +1 傷害
        addLog(`雙手劍加成：+1 傷害`)
      }
    }

    if (damage > 0) {
      const newUnits = units.map(u => {
        if (u.id === target.id) {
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
      addLog(`💥 造成 ${damage} 點傷害！${target.name} 剩餘 HP：${Math.max(0, target.hp - damage)}`)
      
      if (target.hp - damage <= 0) {
        addLog(`☠️ ${target.name} 已被擊敗！`)
      }
    } else {
      addLog(`🛡️ 攻擊被完全防禦！`)
    }

    setDiceAnimation(null)
    
    // 等待後進入下一回合
    setTimeout(() => {
      nextTurn()
    }, 2000)
  }

  // 跳過攻擊
  const skipAttack = () => {
    addLog(`${currentUnit.name} 跳過攻擊`)
    nextTurn()
  }

  // 跳過移動
  const skipMove = () => {
    addLog(`${currentUnit.name} 跳過移動`)
    setPhase('attack')
  }

  // 下一回合
  const nextTurn = () => {
    setCurrentTurnIndex(prev => prev + 1)
    setPhase('selectWeapon')
    setSelectedTarget(null)
    setMoveDistance(0)
  }

  // 添加日誌
  const addLog = (message) => {
    setCombatLog(prev => [...prev, { message, time: new Date().toLocaleTimeString() }])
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
                  {unit.currentWeapon ? WEAPONS[unit.currentWeapon].icon : '❓'}
                </div>
                <div className="unit-hp">{unit.hp}</div>
                {unit.weaponMode && (
                  <div className="weapon-mode-badge">
                    {unit.weaponMode === 'single' ? '單' : '雙'}
                  </div>
                )}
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
            {phase === 'selectWeapon' && '🗡️ 選擇武器'}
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
            {currentUnit.currentWeapon && (
              <>
                <div className="current-weapon-display">
                  🗡️ 手持: {WEAPONS[currentUnit.currentWeapon].icon} {WEAPONS[currentUnit.currentWeapon].name}
                  <span className="weapon-mode-label">
                    ({currentUnit.weaponMode === 'single' ? '單手' : '雙手'})
                  </span>
                </div>
                <div>🎯 範圍: {getAttackRange(currentUnit)} 格</div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 武器選擇面板 */}
      {phase === 'selectWeapon' && (
        <div className="weapon-select-panel">
          <h3>選擇要使用的武器和方式</h3>
          <div className="weapon-select-grid">
            {currentUnit.weapons.map(weaponKey => (
              <div key={weaponKey} className="weapon-select-item">
                <div className="weapon-select-header">
                  <span className="weapon-icon-large">{WEAPONS[weaponKey].icon}</span>
                  <span className="weapon-name-large">{WEAPONS[weaponKey].name}</span>
                </div>
                <div className="weapon-mode-buttons">
                  <button
                    className="mode-btn"
                    onClick={() => handleWeaponSelect(weaponKey, 'single')}
                  >
                    單手使用
                  </button>
                  <button
                    className="mode-btn"
                    onClick={() => handleWeaponSelect(weaponKey, 'twohand')}
                  >
                    雙手使用
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="board-container">
        <div className="board" style={{
          gridTemplateColumns: `repeat(${BOARD_WIDTH}, 1fr)`
        }}>
          {renderBoard()}
        </div>
      </div>

      {/* 骰子動畫 */}
      {diceAnimation && (
        <div className="dice-animation">
          <h3>{diceAnimation.type === 'attack' ? '⚔️ 攻擊骰' : '🛡️ 防禦骰'}</h3>
          <div className="dice-container">
            {diceAnimation.dice.map((val, idx) => (
              <div key={idx} className={`dice ${val === 1 ? 'success' : 'fail'}`}>
                {val}
              </div>
            ))}
          </div>
          <div className="dice-total">總計：{diceAnimation.total}</div>
        </div>
      )}

      {/* 動作面板 */}
      {phase === 'move' && (
        <div className="action-panel">
          <div className="action-content">
            <p>點擊棋盤上的格子移動單位（最多 {currentUnit.hp * 2} 格）</p>
            <button className="btn-skip" onClick={skipMove}>
              跳過移動
            </button>
          </div>
        </div>
      )}

      {phase === 'attack' && !diceAnimation && (
        <div className="action-panel">
          <div className="action-content">
            <p>選擇敵方單位進行攻擊（攻擊範圍：{getAttackRange(currentUnit)} 格）</p>
            <button className="btn-skip" onClick={skipAttack}>
              跳過攻擊
            </button>
          </div>
        </div>
      )}

      {/* 戰鬥日誌 */}
      <div className="combat-log">
        <h3>📜 戰鬥日誌</h3>
        <div className="log-content">
          {combatLog.slice(-5).map((log, idx) => (
            <div key={idx} className="log-entry">
              <span className="log-time">{log.time}</span>
              <span className="log-message">{log.message}</span>
            </div>
          ))}
        </div>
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
