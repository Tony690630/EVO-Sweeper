import { Container, Graphics, Text } from 'pixi.js'
import type { Application } from 'pixi.js'
import type { Cell, GameState } from './types'
import { STEP, GAP, UI_WIDTH, CELL_CLOSED, CELL_HOVER, INIT_HP } from './constants'
import { buildCells, placeMines, floodOpen, revealAllMines, checkWin, levelConfig } from './grid'
import { redrawCell, drawLabel, makeStyle } from './renderer'
import { buildHUD, repositionHUD, updateHUD, setStatus } from './hud'
import { startPulseLoop, spawnCoinFloat } from './animations'

let state: GameState
let overlayContainer: Container

export function startGame(app: Application): void {
  overlayContainer = new Container()
  app.stage.addChild(overlayContainer)

  state = {
    phase: 'PLAYING',
    level: 1,
    hp: INIT_HP,
    evoPoints: 0,
    coins: 0,
    firstClick: true,
    cells: [],
    pulsingCells: [],
    gridContainer: new Container(),
    app,
  }

  initLevel(app)
  startPulseLoop(app.ticker, state)

  // 開發快捷鍵：W = 強制通關，K = 強制死亡
  window.addEventListener('keydown', (e) => {
    if (state.phase !== 'PLAYING') return
    if (e.key === 'w' || e.key === 'W') {
      for (const row of state.cells)
        for (const cell of row)
          if (!cell.isMine && !cell.isOpen) {
            cell.isOpen = true
            state.evoPoints += 1
            state.coins += 1
          }
      triggerLevelClear()
    }
    if (e.key === 'k' || e.key === 'K') {
      state.hp = 0
      state.phase = 'GAME_OVER'
      revealAllMines(state)
      setStatus('💀 細胞滅亡\n遊戲結束')
      showOverlay('💀 細胞滅亡', '重新開始', () => restartGame())
    }
  })
}

function initLevel(app: Application): void {
  const cfg = levelConfig(state)
  const gridW = cfg.cols * STEP + GAP
  const canvasW = gridW + UI_WIDTH + GAP * 2
  const canvasH = cfg.rows * STEP + GAP + 60

  app.renderer.resize(canvasW, canvasH)

  // 重建 gridContainer
  app.stage.removeChild(state.gridContainer)
  state.gridContainer = new Container()
  state.gridContainer.position.set(GAP, GAP + 44)
  app.stage.addChild(state.gridContainer)

  // 每關重新定位 HUD（grid 寬度可能改變）
  const uiX = gridW + GAP * 2
  if (state.level === 1) {
    buildHUD(app, uiX)
    renderGridTitle(app)
  } else {
    repositionHUD(uiX)
  }

  state.firstClick = true
  state.pulsingCells = []
  buildCells(state)
  wireEvents()
  updateHUD(state)
  setStatus('')
  overlayContainer.removeChildren()
}

function renderGridTitle(app: Application): void {
  const style = makeStyle(18, 0x44ffcc)
  const t = new Text({ text: '⬡ 進化雷區  Evo-Sweeper', style })
  t.position.set(GAP, 12)
  app.stage.addChild(t)
}

function wireEvents(): void {
  for (const row of state.cells)
    for (const cell of row) {
      cell.gfx.removeAllListeners()
      cell.gfx.on('pointerover',  () => onHover(cell, true))
      cell.gfx.on('pointerout',   () => onHover(cell, false))
      cell.gfx.on('pointertap',   (e) => { if ((e as any).button === 0) onLeftClick(cell) })
      cell.gfx.on('rightclick',   () => onRightClick(cell))
    }
}

function onHover(cell: Cell, isOver: boolean): void {
  if (cell.isOpen || cell.isFlagged || state.phase !== 'PLAYING') return
  redrawCell(cell, isOver ? CELL_HOVER : CELL_CLOSED)
}

function onLeftClick(cell: Cell): void {
  if (state.phase !== 'PLAYING' || cell.isOpen || cell.isFlagged) return

  if (state.firstClick) {
    state.firstClick = false
    placeMines(state, cell.row, cell.col)
  }

  if (cell.isMine) {
    triggerMine(cell)
  } else {
    floodOpen(state, cell, (c, amount) => {
      spawnCoinFloat(state.gridContainer, c, amount, state.app.ticker)
    })
    updateHUD(state)
    if (checkWin(state)) triggerLevelClear()
  }
}

function onRightClick(cell: Cell): void {
  if (state.phase !== 'PLAYING' || cell.isOpen) return
  cell.isFlagged = !cell.isFlagged
  redrawCell(cell, CELL_CLOSED)
  drawLabel(cell)
}

function triggerMine(cell: Cell): void {
  cell.isOpen = true
  redrawCell(cell, 0xff3355)
  drawLabel(cell)
  state.evoPoints -= 20
  state.hp -= 1
  setStatus(`⚡ 踩中捕食者！\n-20 進化點數`)
  updateHUD(state)

  if (state.hp <= 0) {
    state.phase = 'GAME_OVER'
    revealAllMines(state)
    setStatus('💀 細胞滅亡\n遊戲結束')
    showOverlay('💀 細胞滅亡', '重新開始', () => restartGame())
  }
}

function triggerLevelClear(): void {
  state.phase = 'LEVEL_CLEAR'
  const { cols, rows, mines } = levelConfig(state)
  setStatus(`🎉 第 ${state.level} 關完成！\n探索：${cols * rows - mines} 格`)

  if (state.level >= 20) {
    showOverlay('🏆 進化完成！', `總點數：${state.evoPoints}　金幣：${state.coins}`, () => restartGame())
  } else {
    showOverlay(`✅ 第 ${state.level} 關通過`, '繼續下一關 ▶', () => advanceLevel())
  }
}

function advanceLevel(): void {
  state.level += 1
  state.phase = 'PLAYING'
  initLevel(state.app)
}

function restartGame(): void {
  state.level = 1
  state.hp = INIT_HP
  state.evoPoints = 0
  state.coins = 0
  state.phase = 'PLAYING'
  initLevel(state.app)
}

function showOverlay(title: string, btnLabel: string, onConfirm: () => void): void {
  overlayContainer.removeChildren()
  // 把 overlay 移到 stage 最頂層，確保不被格子遮擋
  state.app.stage.removeChild(overlayContainer)
  state.app.stage.addChild(overlayContainer)

  const cfg = levelConfig(state)
  const gridW = cfg.cols * STEP + GAP
  const canvasH = cfg.rows * STEP + GAP + 60

  // 半透明遮罩
  const mask = new Graphics()
  mask.rect(0, 0, gridW, canvasH).fill({ color: 0x000000, alpha: 0.62 })
  overlayContainer.addChild(mask)

  const titleText = new Text({ text: title, style: makeStyle(26, 0x44ffcc) })
  titleText.anchor.set(0.5)
  titleText.position.set(gridW / 2, canvasH / 2 - 36)
  overlayContainer.addChild(titleText)

  // 按鈕
  const btnW = 220, btnH = 48
  const btnX = gridW / 2 - btnW / 2
  const btnY = canvasH / 2 + 10

  const btn = new Graphics()
  btn.roundRect(0, 0, btnW, btnH, 10).fill(0x1e4a2a)
  btn.roundRect(0, 0, btnW, btnH, 10).stroke({ color: 0x44ffcc, width: 2 })
  btn.position.set(btnX, btnY)
  btn.eventMode = 'static'
  btn.cursor = 'pointer'

  const btnText = new Text({ text: btnLabel, style: makeStyle(15, 0x44ffcc) })
  btnText.anchor.set(0.5)
  btnText.position.set(btnW / 2, btnH / 2)
  btn.addChild(btnText)

  btn.on('pointerover', () => { btn.tint = 0xaaffcc })
  btn.on('pointerout',  () => { btn.tint = 0xffffff })
  btn.on('pointertap',  () => onConfirm())

  overlayContainer.addChild(btn)
}
