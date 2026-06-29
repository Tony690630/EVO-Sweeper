import { Text, Ticker } from 'pixi.js'
import type { Container } from 'pixi.js'
import type { Cell, GameState } from './types'
import { makeStyle } from './renderer'
import { STEP, CELL_SIZE } from './constants'

export function startPulseLoop(ticker: Ticker, state: GameState): void {
  ticker.add(() => {
    const t = ticker.lastTime / 1000
    for (const cell of state.pulsingCells) {
      if (!cell.isOpen) continue
      cell.gfx.alpha = 0.7 + 0.3 * Math.sin(t * 3.5 + cell.pulsePhase)
    }
  })
}

export function spawnCoinFloat(
  gridContainer: Container,
  cell: Cell,
  amount: number,
  ticker: Ticker
): void {
  const x = cell.col * STEP + CELL_SIZE / 2
  const y = cell.row * STEP

  const label = new Text({
    text: `+${amount} 💰`,
    style: makeStyle(12, 0xffd700),
  })
  label.anchor.set(0.5, 1)
  label.position.set(x, y)
  gridContainer.addChild(label)

  let elapsed = 0
  const handler = (ticker: Ticker) => {
    elapsed += ticker.deltaMS
    label.y -= 0.8
    label.alpha = Math.max(0, 1 - elapsed / 900)
    if (elapsed >= 900) {
      ticker.remove(handler)
      gridContainer.removeChild(label)
      label.destroy()
    }
  }
  ticker.add(handler)
}
