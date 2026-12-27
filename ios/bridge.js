'use strict'
const postPlanet = (action,fields={})=>window.webkit.messageHandlers.planet.postMessage({action,...fields})
const planetStorage={
 getItem(k){return window.initialData[k]??null},
 setItem(k,v){
  if(window.initialData[k]===String(v))return
  window.initialData[k]=String(v)
  postPlanet('save',{values:window.initialData})
 }
}
