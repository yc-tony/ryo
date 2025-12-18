import { useState } from 'react'
import './UnitSetup.css'

const WEAPONS = {
  sword: { name: '劍', icon: '⚔️', type: 'melee', range: 2 },
  bow: { name: '弓', icon: '🏹', type: 'ranged', range: 16 },
  shield: { name: '盾牌', icon: '🛡️', type: 'defense', range: 0 },
  staff: { name: '法杖', icon: '🔮', type: 'magic', range: 8 }
}

function UnitSetup({ unit, onComplete, progress }) {
  const [hp, setHp] = useState(4)
  const [attack, setAttack] = useState(4)
  const [defense, setDefense] = useState(4)
  const [selectedWeapons, setSelectedWeapons] = useState([])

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

  const handleWeaponToggle = (weaponKey) => {
    if (selectedWeapons.includes(weaponKey)) {
      setSelectedWeapons(selectedWeapons.filter(w => w !== weaponKey))
    } else {
      setSelectedWeapons([...selectedWeapons, weaponKey])
    }
  }

  const handleSubmit = () => {
    if (usedDice !== totalDice) {
      alert(`請分配完所有 ${totalDice} 顆骰子！（剩餘 ${remainingDice} 顆）`)
      return
    }

    if (selectedWeapons.length === 0) {
      alert('請至少選擇一件武器！')
      return
    }

    onComplete({
      hp,
      maxHp: hp,
      attack,
      defense,
      weapons: selectedWeapons, // 武器庫
      currentWeapon: null, // 當前使用的武器（戰鬥時選擇）
      weaponMode: null // 當前武器使用方式（單手/雙手）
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
          <h3>🗡️ 選擇武器（可複選，戰鬥時再決定使用哪一件）</h3>
          
          <div className="weapon-grid">
            {Object.entries(WEAPONS).map(([key, weapon]) => (
              <button
                key={key}
                className={`weapon-card ${selectedWeapons.includes(key) ? 'selected' : ''}`}
                onClick={() => handleWeaponToggle(key)}
              >
                <div className="weapon-icon-large">{weapon.icon}</div>
                <div className="weapon-name-large">{weapon.name}</div>
                <div className="weapon-info">
                  <div>攻擊距離：{weapon.range} 格</div>
                  <div className="weapon-type">{
                    weapon.type === 'melee' ? '近戰' :
                    weapon.type === 'ranged' ? '遠程' :
                    weapon.type === 'defense' ? '防禦' :
                    '魔法'
                  }</div>
                </div>
                {selectedWeapons.includes(key) && (
                  <div className="selected-badge">✓ 已選擇</div>
                )}
              </button>
            ))}
          </div>

          {/* 已選武器顯示 */}
          <div className="selected-weapons-display">
            <h4>已選擇的武器：</h4>
            {selectedWeapons.length === 0 ? (
              <p className="no-weapons">尚未選擇任何武器</p>
            ) : (
              <div className="weapons-list">
                {selectedWeapons.map(key => (
                  <div key={key} className="weapon-chip">
                    {WEAPONS[key].icon} {WEAPONS[key].name}
                  </div>
                ))}
              </div>
            )}
            <p className="help-text">💡 戰鬥時可以選擇用單手或雙手使用這些武器</p>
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
