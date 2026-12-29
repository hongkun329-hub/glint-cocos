'use strict';
// Offline integrity check, with no dependencies outside Node.js.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),assert=require('node:assert/strict');
const root=__dirname,manifest='SHA256SUMS.txt';
const file=rel=>path.join(root,...rel.split('/'));
const sum=rel=>crypto.createHash('sha256').update(fs.readFileSync(file(rel))).digest('hex');
const lines=fs.readFileSync(file(manifest),'utf8').trimEnd().split(/\r?\n/);
const listed=new Set();
for(const line of lines){
 const result=/^([a-f0-9]{64})  ([A-Za-z0-9_./-]+)$/.exec(line);
 assert.ok(result,'Unexpected checksum line');
 const [,hash,name]=result;
 assert.ok(name!==manifest&&!listed.has(name)&&!name.split('/').some(p=>!p||p==='.'||p==='..'),'Unexpected name '+name);
 listed.add(name);
 const stat=fs.lstatSync(file(name));
 assert.ok(stat.isFile()&&!stat.isSymbolicLink(),name);
 assert.equal(sum(name),hash,'File changed: '+name);
}
for(const folder of ['02_starter','03_reference']){
 const engine=folder+'/vendor/cocos.js';
 assert.ok(listed.has(engine));
 assert.equal(sum(engine),'0810f492c87817012d2ae8d570c3ed3da43a5badad34cbbb33de8fc8517dbce6');
 const tree=fs.readFileSync(file(folder+'/vendor/SOURCES.txt'),'utf8').trim().split(/\r?\n/).slice(3);
 const code=fs.readFileSync(file(engine),'utf8');
 assert.equal(tree.length,97);
 assert.deepEqual([...code.matchAll(/^\/\* Module: (.+) \*\/$/gm)].map(z=>z[1]),tree);
}
console.log('OK SHA-256:',listed.size,'files. Engine source order: 97 modules, both projects.');
