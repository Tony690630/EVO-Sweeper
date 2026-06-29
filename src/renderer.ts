import { Graphics, Text, TextStyle } from 'pixi.js'
import type { Cell } from './types'
import { CELL_SIZE, HEAT_COLORS, MINE_COLOR } from './constants'

export function makeStyle(size: number, color: number = 0xaaddff): TextStyle {
  return new TextStyle({ fontFamily: 'Segoe UI', fontSize: size, fill: color, fontWeight: 'bold', align: 'center' })
}

export function redrawCell(cell: Cell, color: number) {
  cell.gfx.clear()
  cell.gfx.roundRect(0, 0, CELL_SIZE, CELL_SIZE, 8).fill(color)
}

export function drawLabel(cell: Cell) {
  if (cell.isFlagged && !cell.isOpen) {
    cell.label.text = '🚩'
    return
  }
  if (!cell.isOpen) { cell.label.text = ''; return }
  if (cell.isMine)  { cell.label.text = '☠'; cell.label.style.fontSize = 20; return }
  if (cell.adjacentMines === 0) { cell.label.text = ''; return }
  cell.label.text = String(cell.adjacentMines)
  cell.label.style.fill = dangerTextColor(cell.adjacentMines)
}

export function heatColor(n: number): number {
  return HEAT_COLORS[Math.min(n, 8)] ?? HEAT_COLORS[8]
}

function dangerTextColor(n: number): number {
  if (n <= 2) return 0x333333
  if (n <= 5) return 0xffffff
  return 0xffaacc
}

export function makeCellGfx(x: number, y: number, closedColor: number): Graphics {
  const gfx = new Graphics()
  gfx.roundRect(0, 0, CELL_SIZE, CELL_SIZE, 8).fill(closedColor)
  gfx.position.set(x, y)
  gfx.eventMode = 'static'
  gfx.cursor = 'pointer'
  return gfx
}

export function makeCellLabel(x: number, y: number): Text {
  const label = new Text({ text: '', style: makeStyle(11) })
  label.anchor.set(0.5)
  label.position.set(x + CELL_SIZE / 2, y + CELL_SIZE / 2)
  return label
}

export function makeMineReveal(cell: Cell) {
  redrawCell(cell, MINE_COLOR)
  drawLabel(cell)
}
