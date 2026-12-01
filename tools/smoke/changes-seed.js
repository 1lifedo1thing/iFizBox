(async()=>{const b=await import('./backend.js');const i=await import('./core/installed.js');
await b.getBackend().addSource(location.origin+'/fx/changes-source.json');
const s=await i.apps();
for(const [id,name,version] of [['com.neo.countdown','Countdown','1.6'],['org.ppsspp.ppsspp','PPSSPP','1.13.2'],['com.stik.stikdebug','StikDebug','1.0']]) await s.put(i.appRecord({id,name,version,source:location.origin+'/fx/changes-source.json',sourceName:'Smoke Source'}));
i.notifyAppsChange();return 'ok'})()
