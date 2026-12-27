'use strict';
// 构建 APK 时替换网页的安装入口，使用 Android 的分享面板和文档选择器。
(() => {
  const panel = $('#appPanel')
  $('#installApp').hidden = true
  $('#shareApp').onclick = () => window.prompt('island.share', '')
  $('#panelClose').onclick = () => panel.close()
  panel.addEventListener('keydown', event => event.stopPropagation())
  $('#profiles').onclick = () => {
    playersMenu()
    $('#panelBody p').textContent = '输入原存档名继续，输入新名字建号。进度保存在本机应用内。换设备或卸载前请导出存档。'
    $('#exportSave').onclick = () => {
      const place = JSON.parse(readLocal(keyFor('place')))
      const data = {version:1, name:roster()[profile] || guest(profile), skin, account, place}
      window.prompt('island.export', JSON.stringify(data))
    }
  }
  window.islandPause = () => {
    rememberPlace()
    clearInputs()
    if (ac?.state === 'running') ac.suspend()
  }
  window.islandBack = () => {
    if (panel.open) panel.close()
    else if (modal.open) hide()
    else if (screen === 'lobby') return false
    else if (park) change(false)
    else if (riding) disembark()
    else { rememberPlace(); startLobby() }
    return true
  }
})()
