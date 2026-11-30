const { contextBridge, ipcRenderer } = require('electron');
const call = ch => (...a) => ipcRenderer.invoke(ch, ...a);
contextBridge.exposeInMainWorld('hub', {
  boot: call('boot'), info: call('info'), hubNews: call('hubNews'), install: call('install'), cancel: call('cancel'),
  launch: call('launch'), locate: call('locate'), uninstall: call('uninstall'), folder: call('folder'), open: call('open'),
  settings: call('settings'), seen: call('seen'), pickDir: call('pickDir'), win: call('win'),
  checkHub: call('checkHub'), hubRestart: call('hubRestart'), notify: call('notify'), focus: call('focus'),
  on: (ch, fn) => { if (['progress', 'running', 'hub', 'max'].includes(ch)) ipcRenderer.on(ch, (_, d) => fn(d)); }
});
