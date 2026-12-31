import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import vm from "node:vm";
test("service worker precaches every app asset and serves cached navigation offline",async()=>{
  const handlers={},items=new Map(),removed=[];
  const cache={addAll:async assets=>{for(const request of assets){assert.equal(request.cache,"reload");const asset=request.url.replace("https://example.test/reading/","./");await access(new URL(asset==="./"?"../index.html":"../"+asset.slice(2),import.meta.url));items.set(asset,"cached:"+asset);}},match:async request=>items.get(typeof request==="string"?request:request.url.replace("https://example.test/reading/","./"))};
  let activations=0;const context={URL,Promise,Request:class{constructor(url,options){this.url=String(url);this.cache=options.cache}},self:{registration:{scope:"https://example.test/reading/"},skipWaiting:async()=>{activations++},location:{origin:"https://example.test"},clients:{claim:async()=>{}},addEventListener:(type,fn)=>handlers[type]=fn},
    caches:{open:async()=>cache,keys:async()=>["little-reading-adventures-old","pink-purple-math-v1"],delete:async key=>removed.push(key)},fetch:async()=>{throw Error("offline")}};
  vm.runInNewContext(await readFile(new URL("../sw.js",import.meta.url),"utf8"),context);
  let result;handlers.install({waitUntil:p=>result=p});await result;
  assert.equal(activations,0);
  handlers.message({data:{type:"OTHER"},source:{url:"https://example.test/reading/"},waitUntil:p=>result=p});assert.equal(activations,0);
  handlers.message({data:{type:"ACTIVATE_UPDATE"},source:{url:"https://example.test/unrelated/"},waitUntil:p=>result=p});assert.equal(activations,0);
  handlers.message({data:{type:"ACTIVATE_UPDATE"},source:{url:"https://example.test/reading/"},waitUntil:p=>result=p});await result;assert.equal(activations,1);

  for(const path of ["./index.html","./src/app.js","./src/updates.js","./src/release.js","./src/engine.js","./src/curriculum.js","./src/audio.js","./src/storage.js","./src/styles.css","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png"])assert.ok(items.has(path),path);
  handlers.activate({waitUntil:p=>result=p});await result;assert.deepEqual(removed,["little-reading-adventures-old"]);
  handlers.fetch({request:{url:"https://example.test/reading/",method:"GET",mode:"navigate"},respondWith:p=>result=p});assert.equal(await result,"cached:./index.html");
  handlers.fetch({request:{url:"https://example.test/reading/src/curriculum.js",method:"GET",mode:"cors"},respondWith:p=>result=p});assert.equal(await result,"cached:./src/curriculum.js");
});
