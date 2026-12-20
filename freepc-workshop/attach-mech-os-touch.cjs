#!/usr/bin/env node
// Make a separate, self-contained MECH-OS Touch build with the FreePC workspace.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const [input,output]=process.argv.slice(2);
if(process.argv.length!==4){
  console.error('Usage: node attach-mech-os-touch.cjs <original MECH-OS-Touch.html> <new output.html>');process.exit(2);
}
const html=fs.readFileSync(input,'utf8');
const workshop=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const marker='        <!-- ORIGIN — the atlas, as the shared widget (one renderer, many windows) -->';
if(html.split(marker).length!==2||!html.includes('function touchLayout()')||!html.includes('function renderMenu()')||html.includes('id="win-freepc"')){
  console.error('Not the supported MECH-OS Touch layout, or workshop already present. Nothing written.');process.exit(1);
}
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const panel='        <!-- FreePC: bounded local workshop. No parent origin or agent/desktop bridge. -->\n'+
'        <div class="window win-freepc" id="win-freepc" style="display:none">\n'+
'            <div class="window-header"><span class="window-title">🆓PC://</span><span class="window-controls">[x]</span></div>\n'+
'            <div class="window-content" style="padding:0;height:calc(100% - 30px);overflow:hidden">\n'+
'                <iframe title="🆓PC:// · Taller / Workshop" sandbox="allow-scripts allow-downloads" referrerpolicy="no-referrer" style="display:block;width:100%;height:100%;border:0" srcdoc="'+esc(workshop)+'"></iframe>\n'+
'            </div>\n        </div>\n\n';
fs.writeFileSync(output,html.replace(marker,panel+marker),{flag:'wx'});
console.log('Created '+output+' without modifying '+input);
