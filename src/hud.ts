import { Text, Graphics, Container } from 'pixi.js'
import type { Application } from 'pixi.js'
import type { GameState } from './types'
import { makeStyle } from './renderer'
import { MINE_COLOR, UI_WIDTH } from './constants'

interface HUD {
  hpText: Text
  pointsText: Text
  coinsText: Text
  levelText: Text
  statusText: Text
}

let hud: HUD
let hudContainer: Container

export function buildHUD(app: Application, uiX: number): void {
  if (hudContainer) {
    app.stage.removeChild(hudContainer)
    hudContainer.destroy({ children: true })
  }
  hudContainer = new Container()
  hudContainer.x = uiX
  app.stage.addChild(hudContainer)

  const s = (size: number, color = 0xaaddff) => makeStyle(size, color)

  const title = new Text({ text: '⬡ EVO-SWEEPER', style: s(17, 0x44ffcc) })
  title.position.set(0, 14)
  hudContainer.addChild(title)

  const hpText = new Text({ text: '', style: s(13, 0xff6688) })
  hpText.position.set(0, 46)
  hudContainer.addChild(hpText)

  const pointsText = new Text({ text: '', style: s(13, 0xffee55) })
  pointsText.position.set(0, 68)
  hudContainer.addChild(pointsText)

  const coinsText = new Text({ text: '', style: s(13, 0xffd700) })
  coinsText.position.set(0, 90)
  hudContainer.addChild(coinsText)

  const levelText = new Text({ text: '', style: s(13, 0x88ffcc) })
  levelText.position.set(0, 112)
  hudContainer.addChild(levelText)

  const statusText = new Text({ text: '', style: s(12, 0xffffff) })
  statusText.position.set(0, 146)
  statusText.style.wordWrap = true
  statusText.style.wordWrapWidth = UI_WIDTH - 10
  hudContainer.addChild(statusText)

  const legend = [
    { color: 0xdff6ff, label: '安全（0）' },
    { color: 0xffbb44, label: '低危（1–2）' },
    { color: 0xff2222, label: '高危（3–5）' },
    { color: 0x880055, label: '致命（6–8）' },
    { color: MINE_COLOR, label: '捕食者' },
  ]
  const legendY = 220
  for (let i = 0; i < legend.length; i++) {
    const dot = new Graphics()
    dot.roundRect(0, 0, 13, 13, 3).fill(legend[i].color)
    dot.position.set(0, legendY + i * 22)
    hudContainer.addChild(dot)

    const lbl = new Text({ text: legend[i].label, style: s(11, 0xaaaaaa) })
    lbl.position.set(18, legendY + i * 22 - 1)
    hudContainer.addChild(lbl)
  }

  const hint = new Text({ text: '左鍵：翻開　右鍵：旗標', style: s(10, 0x556688) })
  hint.position.set(0, legendY + legend.length * 22 + 10)
  hudContainer.addChild(hint)

  hud = { hpText, pointsText, coinsText, levelText, statusText }
}

export function repositionHUD(uiX: number): void {
  if (hudContainer) hudContainer.x = uiX
}

export function updateHUD(state: GameState): void {
  hud.hpText.text     = `❤ 生命：${'♥ '.repeat(state.hp).trim()}`
  hud.pointsText.text = `✦ 進化點數：${state.evoPoints}`
  hud.coinsText.text  = `💰 金幣：${state.coins}`
  hud.levelText.text  = `🧬 第 ${state.level} 關 / 20`
}

export function setStatus(msg: string): void {
  hud.statusText.text = msg
}
