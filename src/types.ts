import type { Graphics, Text, Container, Application } from 'pixi.js'

export interface Cell {
  row: number
  col: number
  isMine: boolean
  isOpen: boolean
  isFlagged: boolean
  adjacentMines: number
  gfx: Graphics
  label: Text
  pulsePhase: number
}

export interface LevelConfig {
  cols: number
  rows: number
  mines: number
}

export type GamePhase = 'PLAYING' | 'LEVEL_CLEAR' | 'GAME_OVER' | 'VICTORY'

export interface GameState {
  phase: GamePhase
  level: number          // 1–20
  hp: number
  evoPoints: number
  coins: number
  firstClick: boolean
  cells: Cell[][]
  pulsingCells: Cell[]
  gridContainer: Container
  app: Application
}
