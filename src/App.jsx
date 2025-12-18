import { useState } from 'react'
import './App.css'
import PlayerSetup from './components/PlayerSetup'
import ModeSelection from './components/ModeSelection'
import UnitSetup from './components/UnitSetup'
import BattleField from './components/BattleField'
import GameOver from './components/GameOver'

function App() {
  const [gameState, setGameState] = useState({
    phase: 'playerSetup', // playerSetup, modeSelection, unitSetup, battle, gameOver
    players: [],
    mode: 1,
    units: [],
    currentSetupIndex: 0,
    battleState: null,
    winner: null
  })

  const handlePlayersSet = (player1Name, player2Name) => {
    setGameState({
      ...gameState,
      players: [
        { name: player1Name, id: 1 },
        { name: player2Name, id: 2 }
      ],
      phase: 'modeSelection'
    })
  }

  const handleModeSelect = (mode) => {
    const units = []
    for (let p = 0; p < 2; p++) {
      for (let i = 0; i < mode; i++) {
        units.push({
          id: `p${p + 1}u${i + 1}`,
          playerId: p + 1,
          name: `${gameState.players[p].name} 的戰棋 ${i + 1}`,
          hp: 0,
          maxHp: 0,
          attack: 0,
          defense: 0,
          weapons: [], // 武器庫
          currentWeapon: null, // 當前使用的武器
          weaponMode: null, // 單手/雙手
          position: { x: p === 0 ? 2 : 18, y: 5 + i * 3 },
          alive: true
        })
      }
    }

    setGameState({
      ...gameState,
      mode,
      units,
      phase: 'unitSetup',
      currentSetupIndex: 0
    })
  }

  const handleUnitSetup = (unitData) => {
    const newUnits = [...gameState.units]
    newUnits[gameState.currentSetupIndex] = {
      ...newUnits[gameState.currentSetupIndex],
      ...unitData
    }

    const nextIndex = gameState.currentSetupIndex + 1

    if (nextIndex >= newUnits.length) {
      // 所有單位設置完成，開始戰鬥
      setGameState({
        ...gameState,
        units: newUnits,
        phase: 'battle',
        battleState: {
          currentTurnIndex: 0,
          phase: 'move', // move, attack, end
          selectedUnit: null,
          selectedTarget: null
        }
      })
    } else {
      setGameState({
        ...gameState,
        units: newUnits,
        currentSetupIndex: nextIndex
      })
    }
  }

  const handleBattleUpdate = (newBattleState) => {
    setGameState({
      ...gameState,
      battleState: newBattleState
    })
  }

  const handleGameOver = (winnerId) => {
    const winner = gameState.players.find(p => p.id === winnerId)
    setGameState({
      ...gameState,
      phase: 'gameOver',
      winner: winner.name
    })
  }

  const resetGame = () => {
    setGameState({
      phase: 'playerSetup',
      players: [],
      mode: 1,
      units: [],
      currentSetupIndex: 0,
      battleState: null,
      winner: null
    })
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎮 桌上戰棋遊戲</h1>
        <button className="reset-btn" onClick={resetGame}>
          🔄 全部重新
        </button>
      </header>

      <main className="app-main">
        {gameState.phase === 'playerSetup' && (
          <PlayerSetup onNext={handlePlayersSet} />
        )}

        {gameState.phase === 'modeSelection' && (
          <ModeSelection onSelect={handleModeSelect} />
        )}

        {gameState.phase === 'unitSetup' && (
          <UnitSetup
            unit={gameState.units[gameState.currentSetupIndex]}
            onComplete={handleUnitSetup}
            progress={`${gameState.currentSetupIndex + 1}/${gameState.units.length}`}
          />
        )}

        {gameState.phase === 'battle' && (
          <BattleField
            players={gameState.players}
            units={gameState.units}
            battleState={gameState.battleState}
            onBattleUpdate={handleBattleUpdate}
            onGameOver={handleGameOver}
          />
        )}

        {gameState.phase === 'gameOver' && (
          <GameOver winner={gameState.winner} onPlayAgain={resetGame} />
        )}
      </main>
    </div>
  )
}

export default App

