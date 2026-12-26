import React,{useState} from 'react'
type Pages=Record<string,{views:number,ms:number}>
export type Day={day:string,sources?:Record<string,number>,devices?:Record<string,number>,unique?:number,questions?:Record<string,number>,countries?:Record<string,number>,pages?:Pages,[k:string]:unknown}
const labels:Record<string,string>={'/':'Ana sayfa','/en':'Ana sayfa · EN','/about':'Hakkında','/media':'Medya','/poetry':'Şiir','/writings':'Yazılar','/inquiries':'Sorgular','/felsefe':'Felsefe','/beraber-dusun':'Düşünürünü seç','/beraber-dusun/profil':'Filozof profilleri','/beraber-dusun/sohbet':'Filozof sohbetleri','/beraber-dusun/atlas':'Bilgi Bankası','/beraber-dusun/dusunce-atlasi':'Düşünce Atlası','/beraber-dusun/dusunme-masasi':'Düşünme Masası','/beraber-dusun/tanrilar-ekolu':'Tanrılar Ekolü','/beraber-dusun/feedback':'Geri bildirim','/beraber-dusun/disclaimer':'Yasal açıklama','/other':'Diğer sayfalar'}
const region=new Intl.DisplayNames(['tr'],{type:'region'})
const country=(code:string)=>code==='XX'?'Bilinmiyor':region.of(code)||code
const time=(ms:number)=>{
 const n=Math.round(ms/1000)
 if(!n&&ms>0)return '<1 sn'
 return [n>=3600?Math.floor(n/3600)+' sa':'',n>=60?Math.floor(n%3600/60)+' dk':'',n<3600?n%60+' sn':''].filter(Boolean).join(' ')
}
export function summary(days:Day[],names:Record<string,string>){
 const countries:Record<string,number>={},questions:Record<string,number>={},pages:Pages={}
 for(const id of Object.keys(names))questions[id]=0
 for(const d of days){
  for(const [code,n] of Object.entries(d.countries||{}))countries[code]=(countries[code]||0)+n
  for(const [id,n] of Object.entries(d.questions||{}))questions[id]=(questions[id]||0)+n
  for(const [path,row] of Object.entries(d.pages||{})){
   const p=pages[path]??={views:0,ms:0}
   p.views+=row.views;p.ms+=row.ms
  }
 }
 return {countries,questions,pages,unique:Object.values(countries).reduce((a,b)=>a+b,0),asked:Object.values(questions).reduce((a,b)=>a+b,0)}
}
function Rank({items,label,color}:{items:Record<string,number>,label:(id:string)=>string,color:string}){
 const [full,toggle]=useState(false)
 const rows=Object.entries(items).sort((a,b)=>b[1]-a[1]||label(a[0]).localeCompare(label(b[0]),'tr'))
 return <>{!rows[0]?.[1]&&<p>Bu aralıkta henüz kayıt yok.</p>}
 {rows.slice(0,full?rows.length:7).map(([id,n])=><div className="rank" key={id}><span>{label(id)}</span><div><i style={{width:100*n/Math.max(1,rows[0][1])+'%',background:color}}/></div><b>{n}</b></div>)}
 {rows.length>7&&<button onClick={()=>toggle(!full)}>{full?'Daha az göster':'Tümünü göster ('+rows.length+')'}</button>}</>
}
export default function Traffic({days,names,stats,since}:{days:Day[],names:Record<string,string>,stats:ReturnType<typeof summary>,since?:number}){
 const [avg,sort]=useState(false),[all,expand]=useState(false)
 const series=days.slice().reverse()
 const dailyMax=Math.max(1,...days.map(d=>d.unique||0))
 const rows=Object.entries(stats.pages).map(([path,p])=>({...p,path,value:avg?p.ms/Math.max(p.views,1):p.ms})).sort((a,b)=>b.value-a.value||b.views-a.views)
 const start=since?new Date(since).toISOString().slice(0,10):''
 return <>
 <style>{`
 .po-stats .split{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}
 .po-stats .rank{display:grid;grid-template-columns:minmax(100px,1fr) 1fr auto;align-items:center;gap:12px;margin:13px 0;font-variant-numeric:tabular-nums}
 .po-stats .rank div,.po-stats .meter{background:#efe7d7;border-radius:6px}
 .po-stats i{display:block}.po-stats .series{display:flex;align-items:stretch;gap:clamp(2px,1vw,14px);overflow:auto;padding-bottom:8px}
 .po-stats .series div{flex:1;min-width:26px;max-width:88px;text-align:center;display:flex;flex-direction:column;justify-content:end;gap:4px;font-size:12px}
 .po-stats .series i{background:#17685c;border-radius:4px 4px 1px 1px}.po-stats .series small{font-size:11px}
 .po-stats .meter{margin-top:5px;max-width:480px}.po-stats .meter i{height:6px}
 .po-stats .page-name{white-space:normal;overflow-wrap:anywhere;min-width:155px}
 @media(max-width:760px){.po-stats .split{grid-template-columns:1fr;gap:0}.po-stats section{padding:12px}}
 `}</style>
 <section><h2>Günlük tekil ziyaretçiler</h2>
 <div className="series">{series.map(d=>{
  const n=d.unique||0,valid=start&&d.day>=start
  return <div key={d.day} title={d.day+' · '+(valid?n:'Ölçüm yok')}><b>{valid?n:'—'}</b><i style={{height:valid&&n?Math.max(3,n*106/dailyMax):1}}/><small>{d.day.slice(8)}.{d.day.slice(5,7)}</small></div>
 })}</div>
 <small>Aynı tarayıcı seçilen dönemde bir kez sayılır. Farklı cihazlar ayrı sayılır. {start?'Ayrıntılı ölçüm başlangıcı '+start.split('-').reverse().join('.')+' (UTC).':'Ayrıntılı ölçüm bekleniyor.'}</small></section>
 <div className="split"><section><h2>Ülkelere göre ziyaretçiler</h2><small>Tarayıcı başına son ziyaretin yaklaşık ülkesi</small>
 <Rank items={stats.countries} label={country} color="#17685c"/></section>
 <section><h2>Filozoflara sorulan sorular</h2><small>Kotadan geçen üye soruları. Yanıt alınamayanlar da dahil.</small>
 <Rank items={stats.questions} label={id=>names[id]||id} color="#aa5127"/></section></div>
 <section><header><h2>Sayfada geçirilen süre</h2><select aria-label="Süre sıralaması" value={avg?'avg':'total'} onChange={e=>sort(e.target.value==='avg')}><option value="total">Toplam süre</option><option value="avg">Ortalama süre</option></select></header>
 <p>Yalnızca ön plandaki sayfa ölçülür. 60 saniye boyunca etkileşim olmazsa süre durur.</p>
 {!rows.length?<p>Henüz süre kaydı yok.</p>:<div style={{overflowX:'auto'}}><table><thead><tr><th>Sayfa</th><th>Açılış</th><th>Toplam</th><th>Açılış başına</th></tr></thead>
 <tbody>{rows.slice(0,all?rows.length:8).map(r=><tr key={r.path}><td className="page-name" title={r.path}>{labels[r.path]||r.path}<div className="meter"><i style={{width:100*r.value/Math.max(1,rows[0].value)+'%'}}/></div></td><td>{r.views}</td><td>{time(r.ms)}</td><td>{r.views?time(r.ms/r.views):'—'}</td></tr>)}</tbody></table></div>}
 {rows.length>8&&<button onClick={()=>expand(!all)}>{all?'Daha az göster':'Tüm sayfalar ('+rows.length+')'}</button>}</section>
 </>
}
