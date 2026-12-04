const { contextBridge, ipcRenderer } = require('electron');
const call = ch => (...a) => ipcRenderer.invoke(ch, ...a);
contextBridge.exposeInMainWorld('hub', {
  boot: call('boot'), info: call('info'), hubNews: call('hubNews'), install: call('install'), cancel: call('cancel'),
  launch: call('launch'), locate: call('locate'), uninstall: call('uninstall'), folder: call('folder'), open: call('open'),
  settings: call('settings'), seen: call('seen'), pickDir: call('pickDir'), win: call('win'),
  checkHub: call('checkHub'), verify: call('verify'), custom: call('custom'), saves: call('saves'), sysinfo: call('sysinfo'), lib3: call('lib3'), hubRestart: call('hubRestart'), notify: call('notify'), focus: call('focus'),
  ovClose: call('ovClose'), ovOpenHub: call('ovOpenHub'), ovShot: call('ovShot'), ovShots: call('ovShots'), ovClip: call('ovClip'), ovClips: call('ovClips'), clipSave: call('clipSave'), ovLaunch: call('ovLaunch'), ovStats: call('ovStats'), ovGallery: call('ovGallery'), ovOpenFile: call('ovOpenFile'), o35: call('o35'), recChunk: b => ipcRenderer.send('recChunk', b),
  ovData: d => ipcRenderer.send('ovData', d), ovAct: a => ipcRenderer.send('ovAct', a),
  on: (ch, fn) => { if (['progress', 'running', 'hub', 'max', 'ov', 'ovHub', 'ovHide', 'ovShot', 'ovReq', 'ovAct', 'clip', 'ovClip', 'autoUpd', 'rec', 'hud', 'deeplink'].includes(ch)) ipcRenderer.on(ch, (_, d) => fn(d)); }
});
