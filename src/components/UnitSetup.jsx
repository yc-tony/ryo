import { useState, useEffect } from 'react'
import './UnitSetup.css'

const WEAPONS = {
  sword: { name: '劍', icon: '⚔️', type: 'melee', range: 2 },
  bow: { name: '弓', icon: '🏹', type: 'ranged', range: 16, twoHandOnly: true },
  shield: { name: '盾牌', icon: '🛡️', type: 'defense', range: 0 },
  staff: { name: '法杖', icon: '🔮', type: 'magic', range: 8 }
}

function UnitSetup({ unit, onComplete, progress }) {
  const [hp, setHp] = useState(4)
  const [attack, setAttack] = useState(4)
  const [defense, setDefense] = useState(4)
  const [mainHand, setMainHand] = useState(null)
  const [offHand, setOffHand] = useState(null)
  const [twoHandWeapon, setTwoHandWeapon] = useState(null)
  const [useTwoHand, setUseTwoHand] = useState(false)

  const totalDice = 12
  const usedDice = hp + attack + defense
  const remainingDice = totalDice - usedDice

  const handleDiceChange = (stat, value) => {
    const newValue = Math.max(0, Math.min(12, value))
    
    switch(stat) {
      case 'hp':
        if (newValue + attack + defense <= totalDice) {
          setHp(newValue)
        }
        break
      case 'attack':
        if (hp + newValue + defense <= totalDice) {
          setAttack(newValue)
        }
        break
      case 'defense':
        if (hp + attack + newValue <= totalDice) {
          setDefense(newValue)
        }
        break
    }
  }

  const handleWeaponSelect = (weapon, hand) => {
    if (WEAPONS[weapon].twoHandOnly) {
      // 弓必須雙手使用
      setMainHand(weapon)
      setOffHand(null)
      setTwoHandWeapon(weapon)
      setUseTwoHand(true)
    } else {
      if (hand === 'main') {
        setMainHand(weapon)
        if (offHand === null) {
          setTwoHandWeapon(null)
          setUseTwoHand(false)
        }
      } else if (hand === 'off') {
        setOffHand(weapon)
        setUseTwoHand(false)
      }
    }
  }

  const handleTwoHandToggle = (weapon) => {
    if (twoHandWeapon === weapon) {
      setTwoHandWeapon(null)
      setUseTwoHand(false)
    } else {
      setTwoHandWeapon(weapon)
      setUseTwoHand(true)
    }
  }

  const handleSubmit = () => {
    if (usedDice !== totalDice) {
      alert(`請分配完所有 ${totalDice} 顆骰子！（剩餘 ${remainingDice} 顆）`)
      return
    }

    if (!mainHand) {
      alert('請至少選擇一件主手武器！')
      return
    }

    // 如果有兩件武器但沒選擇雙手使用哪一件，提示用戶
    if (mainHand && offHand && !twoHandWeapon && !WEAPONS[mainHand].twoHandOnly) {
      alert('請選擇要雙手使用哪一件武器（或兩件都單手使用）')
      return
    }

    onComplete({
      hp,
      maxHp: hp,
      attack,
      defense,
      mainHand,
      offHand,
      twoHandWeapon: useTwoHand ? twoHandWeapon : null
    })
  }

  return (
    <div className="unit-setup">
      <div className="setup-card">
        <div className="setup-header">
          <h2>⚙️ 設定戰棋</h2>
          <div className="progress">進度：{progress}</div>
        </div>

        <div className="unit-name">{unit.name}</div>

        {/* 能力值分配 */}
        <div className="stats-section">
          <h3>📊 能力值分配（總共 {totalDice} 顆骰子）</h3>
          <div className="remaining-dice">
            剩餘骰子：
            <span className={remainingDice === 0 ? 'complete' : remainingDice < 0 ? 'error' : ''}>
              {remainingDice}
            </span>
          </div>

          <div className="stat-controls">
            <div className="stat-item">
              <label>❤️ 血量</label>
              <div className="stat-input">
                <button onClick={() => handleDiceChange('hp', hp - 1)}>−</button>
                <input 
                  type="number" 
                  value={hp} 
                  onChange={(e) => handleDiceChange('hp', parseInt(e.target.value) || 0)}
                  min="0"
                  max="12"
                />
                <button onClick={() => handleDiceChange('hp', hp + 1)}>+</button>
              </div>
              <div className="stat-dice">{'🎲'.repeat(hp)}</div>
            </div>

            <div className="stat-item">
              <label>⚔️ 攻擊</label>
              <div className="stat-input">
                <button onClick={() => handleDiceChange('attack', attack - 1)}>−</button>
                <input 
                  type="number" 
                  value={attack} 
                  onChange={(e) => handleDiceChange('attack', parseInt(e.target.value) || 0)}
                  min="0"
                  max="12"
                />
                <button onClick={() => handleDiceChange('attack', attack + 1)}>+</button>
              </div>
              <div className="stat-dice">{'🎲'.repeat(attack)}</div>
            </div>

            <div className="stat-item">
              <label>🛡️ 防禦</label>
              <div className="stat-input">
                <button onClick={() => handleDiceChange('defense', defense - 1)}>−</button>
                <input 
                  type="number" 
                  value={defense} 
                  onChange={(e) => handleDiceChange('defense', parseInt(e.target.value) || 0)}
                  min="0"
                  max="12"
                />
                <button onClick={() => handleDiceChange('defense', defense + 1)}>+</button>
              </div>
              <div className="stat-dice">{'🎲'.repeat(defense)}</div>
            </div>
          </div>
        </div>

        {/* 武器選擇 */}
        <div className="weapons-section">
          <h3>🗡️ 武器選擇</h3>
          
          <div className="weapon-selection">
            <div className="hand-column">
              <h4>主手</h4>
              <div className="weapon-buttons">
                {Object.entries(WEAPONS).map(([key, weapon]) => (
                  <button
                    key={key}
                    className={`weapon-btn ${mainHand === key ? 'selected' : ''}`}
                    onClick={() => handleWeaponSelect(key, 'main')}
                  >
                    <span className="weapon-icon">{weapon.icon}</span>
                    <span className="weapon-name">{weapon.name}</span>
                    {weapon.twoHandOnly && <span className="two-hand-label">雙手</span>}
                  </button>
                ))}
              </div>
            </div>

            {mainHand && !WEAPONS[mainHand]?.twoHandOnly && (
              <div className="hand-column">
                <h4>副手</h4>
                <div className="weapon-buttons">
                  {Object.entries(WEAPONS).filter(([k, w]) => !w.twoHandOnly).map(([key, weapon]) => (
                    <button
                      key={key}
                      className={`weapon-btn ${offHand === key ? 'selected' : ''}`}
                      onClick={() => handleWeaponSelect(key, 'off')}
                      disabled={key === mainHand}
                    >
                      <span className="weapon-icon">{weapon.icon}</span>
                      <span className="weapon-name">{weapon.name}</span>
                    </button>
                  ))}
                  <button
                    className={`weapon-btn ${offHand === null ? 'selected' : ''}`}
                    onClick={() => setOffHand(null)}
                  >
                    <span className="weapon-icon">✋</span>
                    <span className="weapon-name">空手</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 雙手武器選擇 */}
          {mainHand && offHand && !WEAPONS[mainHand]?.twoHandOnly && (
            <div className="two-hand-selection">
              <h4>雙手使用（選擇一項）</h4>
              <div className="two-hand-options">
                <button
                  className={`two-hand-btn ${!useTwoHand ? 'selected' : ''}`}
                  onClick={() => {
                    setUseTwoHand(false)
                    setTwoHandWeapon(null)
                  }}
                >
                  <span>兩件都單手使用</span>
                </button>
                <button
                  className={`two-hand-btn ${twoHandWeapon === mainHand ? 'selected' : ''}`}
                  onClick={() => handleTwoHandToggle(mainHand)}
                >
                  <span>{WEAPONS[mainHand].icon} 主手雙手使用</span>
                </button>
                <button
                  className={`two-hand-btn ${twoHandWeapon === offHand ? 'selected' : ''}`}
                  onClick={() => handleTwoHandToggle(offHand)}
                >
                  <span>{WEAPONS[offHand].icon} 副手雙手使用</span>
                </button>
              </div>
            </div>
          )}

          {/* 當前配置顯示 */}
          <div className="current-config">
            <h4>當前配置</h4>
            <div className="config-display">
              {mainHand && (
                <div className="config-item">
                  主手：{WEAPONS[mainHand].icon} {WEAPONS[mainHand].name}
                  {twoHandWeapon === mainHand && <span className="badge">雙手</span>}
                </div>
              )}
              {offHand && (
                <div className="config-item">
                  副手：{WEAPONS[offHand].icon} {WEAPONS[offHand].name}
                  {twoHandWeapon === offHand && <span className="badge">雙手</span>}
                </div>
              )}
              {WEAPONS[mainHand]?.twoHandOnly && (
                <div className="config-item">
                  （弓必須雙手使用）
                </div>
              )}
            </div>
          </div>
        </div>

        <button className="btn-primary" onClick={handleSubmit}>
          確認設定 →
        </button>
      </div>
    </div>
  )
}

export default UnitSetup

