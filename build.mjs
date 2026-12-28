import path from 'node:path'
import fs from 'node:fs'
let deps=path.resolve(process.env.PLATO_DEPS||'node_modules')+'/'
const {build}=await import(deps+'esbuild/lib/main.js')
let read=p=>fs.readFileSync(p,'utf8')
let html=read('template.html'),icons={},font=''
for(let id of new Set([...html.matchAll(/@([a-z][a-z0-9-]+)/g)].map(m=>m[1]).filter(k=>k!='media').concat('pause','copy','folder-open','download','box','film','check','x','pencil','save','image','file-json','trash-2','play','arrow-left','file-plus','plus','chevron-right','triangle-alert'))){
 let s=read(deps+'lucide-react/dist/esm/icons/'+id+'.js')
 let data=Function('return '+s.split('const __iconNode = ')[1].split(';')[0])()
 icons[id]='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">'+data.map(([k,a])=>'<'+k+' '+Object.entries(a).filter(q=>q[0]!='key').map(([key,val])=>key+'="'+val+'"').join(' ')+'/>').join('')+'</svg>'
}
for(let w of [400,500,600])for(let sub of ['latin-ext','latin'])font+='@font-face{font-family:Plex;font-weight:'+w+';src:url(data:font/woff2;base64,'+fs.readFileSync(deps+'@fontsource/ibm-plex-sans/files/ibm-plex-sans-'+sub+'-'+w+'-normal.woff2').toString('base64')+') format("woff2");unicode-range:'+(sub=='latin'?'U+0000-00FF,U+2000-206F,U+20AC':'U+0100-024F,U+1E00-1EFF')+'}'
let js=(await build({entryPoints:['main.js'],nodePaths:[deps],bundle:true,minify:true,write:false,format:'iife',define:{REFERENCE:JSON.stringify('data:image/png;base64,'+fs.readFileSync('reference.png').toString('base64')),ICONS:JSON.stringify(icons)}})).outputFiles[0].text
fs.writeFileSync('Plato.html',html.replace('</html>',()=>'<template id="licenses">'+read('LICENSES.txt').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></html>').replace(/@([a-z][a-z0-9-]+)/g,(m,k)=>icons[k]||m).replace('/*FONTS*/',()=>font).replace('/*APP*/',()=>js.replaceAll('</script','<\\/script')))
