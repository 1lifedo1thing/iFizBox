(async()=>{const b=await import('./backend.js');
await b.getBackend().addSource(location.origin+'/slow/changes-slow-source.json');return 'slow source added; GET /slowon makes it answer after 8 s'})()
