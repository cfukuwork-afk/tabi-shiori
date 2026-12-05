const ts=require('/home/claude/tabi-shiori/node_modules/typescript'),fs=require('fs');
const loadTs=(p)=>{const cache={};const go=(file)=>{if(cache[file])return cache[file].exports;const m={exports:{}};cache[file]=m;const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:1,target:7}}).outputText;new Function('require','module','exports',js)((x)=>(x.startsWith('.')?go(require('path').resolve(require('path').dirname(file),x)+'.ts'):{}),m,m.exports);return m.exports;};return go(p);};
const P=loadTs('/home/claude/tabi-shiori/src/parse.ts');
const W={
 booking_hotel:[{type:'hotel',title:'The Hoxton, Holborn',start:'2027-01-07',end:'2027-01-10',code:'4823910456'}],
 ba_eticket:[{type:'flight',title:'BA 0007',start:'2027-01-14',startTime:'11:15',from:'LHR',to:'HND',code:'QX7P2L'},{title:'BA 0008',start:'2027-01-31',startTime:'13:30',from:'HND',to:'LHR'}],
 jp_hotel:[{type:'hotel',title:'ドーミーイン札幌ANNEX',start:'2027-01-30',end:'2027-02-01',startTime:'15:00',code:'RY0123456789'}],
 jal_eticket:[{type:'flight',title:'JL 043',start:'2027-02-10',startTime:'11:25',from:'HND',to:'LHR',code:'7HQ2KP'},{title:'JL 044',start:'2027-02-17',startTime:'19:15',from:'LHR',to:'HND'}],
 premier_inn:[{type:'hotel',title:'Premier Inn Cambridge City Centre (Leisure Park)',start:'2026-12-18',end:'2026-12-20',code:'PIQ7782345'}],
 trainline:[{type:'train',start:'2027-01-09',startTime:'14:15',from:'Cambridge',to:'London Kings Cross'}],
};
let ok=0,n=0;
for(const [k,ws] of Object.entries(W)){const r=P.parseBookings(fs.readFileSync(`/tmp/pdfs/${k}.txt`,'utf8'),new Date('2026-12-05T12:00:00'));const bad=[];if(r.length!==ws.length)bad.push(`件数 ${r.length}/${ws.length}`);ws.forEach((w,i)=>{for(const f in w){n++;if((r[i]?.[f]??'')===w[f])ok++;else bad.push(`#${i+1} ${f}: ${JSON.stringify(r[i]?.[f])} want ${JSON.stringify(w[f])}`)}});console.log((bad.length?'✗ ':'✓ ')+k+(bad.length?'\n    '+bad.join('\n    '):''));}
console.log(`${ok}/${n}`);
