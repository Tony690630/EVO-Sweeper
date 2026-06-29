import type { Cell, GameState, LevelConfig } from './types'
import { STEP, CELL_CLOSED, LEVEL_CONFIGS, COIN_CHAIN_CHANCE } from './constants'
import { makeCellGfx, makeCellLabel, redrawCell, drawLabel, heatColor } from './renderer'

export function levelConfig(state: GameState): LevelConfig {
  return LEVEL_CONFIGS[state.level - 1]
}

export function buildCells(state: GameState): void {
  const { cols, rows } = levelConfig(state)
  state.gridContainer.removeChildren()
  state.cells = []
  state.pulsingCells = []

  for (let r = 0; r < rows; r++) {
    state.cells[r] = []
    for (let c = 0; c < cols; c++) {
      const x = c * STEP
      const y = r * STEP
      const gfx   = makeCellGfx(x, y, CELL_CLOSED)
      const label = makeCellLabel(x, y)
      state.cells[r][c] = {
        row: r, col: c,
        isMine: false, isOpen: false, isFlagged: false,
        adjacentMines: 0,
        gfx, label,
        pulsePhase: seedRandom(r * 100 + c) * Math.PI * 2,
      }
      state.gridContainer.addChild(gfx)
      state.gridContainer.addChild(label)
    }
  }
}

export function placeMines(state: GameState, safeRow: number, safeCol: number): void {
  const { cols, rows, mines } = levelConfig(state)
  const safe = new Set<string>()
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++)
      safe.add(`${safeRow + dr},${safeCol + dc}`)

  let placed = 0
  // 使用 Math.random（執行時隨機，非確定性）
  while (placed < mines) {
    const r = Math.floor(Math.random() * rows)
    const c = Math.floor(Math.random() * cols)
    if (!safe.has(`${r},${c}`) && !state.cells[r][c].isMine) {
      state.cells[r][c].isMine = true
      placed++
    }
  }

  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (!state.cells[r][c].isMine)
        state.cells[r][c].adjacentMines = neighbors(state, r, c).filter(n => n.isMine).length
}

export function neighbors(state: GameState, r: number, c: number): Cell[] {
  const { cols, rows } = levelConfig(state)
  const result: Cell[] = []
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const nr = r + dr, nc = c + dc
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols)
        result.push(state.cells[nr][nc])
    }
  return result
}

export function floodOpen(
  state: GameState,
  start: Cell,
  onCoinDrop: (cell: Cell, amount: number) => void
): void {
  const queue = [start]
  const visited = new Set<Cell>()

  while (queue.length) {
    const cell = queue.shift()!
    if (visited.has(cell) || cell.isOpen || cell.isMine || cell.isFlagged) continue
    visited.add(cell)

    cell.isOpen = true
    state.evoPoints += 1
    state.coins += 1
    redrawCell(cell, heatColor(cell.adjacentMines))
    drawLabel(cell)

    if (cell.adjacentMines >= 6) state.pulsingCells.push(cell)

    if (cell.adjacentMines === 0) {
      if (Math.random() < COIN_CHAIN_CHANCE) {
        const bonus = Math.floor(Math.random() * 3)
        if (bonus > 0) {
          state.coins += bonus
          onCoinDrop(cell, bonus)
        }
      }
      neighbors(state, cell.row, cell.col).forEach(n => { if (!n.isOpen) queue.push(n) })
    }
  }
}

export function revealAllMines(state: GameState): void {
  for (const row of state.cells)
    for (const cell of row)
      if (cell.isMine && !cell.isOpen) {
        redrawCell(cell, 0xff3355)
        drawLabel(cell)
      }
}

export function checkWin(state: GameState): boolean {
  return state.cells.flat().every(c => c.isMine || c.isOpen)
}

function seedRandom(seed: number): number {
  return ((seed * 9301 + 49297) % 233280) / 233280
}
