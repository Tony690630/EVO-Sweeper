import type { LevelConfig } from './types'

export const CELL_SIZE = 52
export const GAP = 4
export const STEP = CELL_SIZE + GAP
export const UI_WIDTH = 220

export const BG_COLOR      = 0x0d0d1a
export const CELL_CLOSED   = 0x1e2a4a
export const CELL_HOVER    = 0x2a3d6a
export const MINE_COLOR    = 0xff3355

export const HEAT_COLORS: Record<number, number> = {
  0: 0xdff6ff,
  1: 0xffee88,
  2: 0xffbb44,
  3: 0xff6622,
  4: 0xff2222,
  5: 0xdd0000,
  6: 0xaa0033,
  7: 0x880055,
  8: 0x550033,
}

// 每關設定：第 index+1 關
export const LEVEL_CONFIGS: LevelConfig[] = [
  // 1–4: 8×8
  { cols: 8,  rows: 8,  mines: 8  },
  { cols: 8,  rows: 8,  mines: 9  },
  { cols: 8,  rows: 8,  mines: 10 },
  { cols: 8,  rows: 8,  mines: 11 },
  // 5–8: 10×10
  { cols: 10, rows: 10, mines: 15 },
  { cols: 10, rows: 10, mines: 16 },
  { cols: 10, rows: 10, mines: 17 },
  { cols: 10, rows: 10, mines: 18 },
  // 9–12: 12×12
  { cols: 12, rows: 12, mines: 20 },
  { cols: 12, rows: 12, mines: 22 },
  { cols: 12, rows: 12, mines: 24 },
  { cols: 12, rows: 12, mines: 26 },
  // 13–16: 14×14
  { cols: 14, rows: 14, mines: 28 },
  { cols: 14, rows: 14, mines: 30 },
  { cols: 14, rows: 14, mines: 32 },
  { cols: 14, rows: 14, mines: 34 },
  // 17–20: 16×16
  { cols: 16, rows: 16, mines: 38 },
  { cols: 16, rows: 16, mines: 40 },
  { cols: 16, rows: 16, mines: 42 },
  { cols: 16, rows: 16, mines: 45 },
]

export const MAX_LEVEL = LEVEL_CONFIGS.length
export const INIT_HP = 3

// 金幣機率：BFS 連鎖每個 0-鄰地雷格額外 0~2 金幣的機率
export const COIN_CHAIN_CHANCE = 0.4
