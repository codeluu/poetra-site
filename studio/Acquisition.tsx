import React from 'react'

const sources:Record<string,string>={google:'Google',social:'Sosyal medya',direct:'Doğrudan / bilinmeyen',search:'Diğer arama motorları',message:'Mesajlaşma',email:'E-posta',campaign:'Diğer kampanyalar',referral:'Diğer siteler',internal:'Site içinden başlayan'}
const devices:Record<string,string>={mobile:'Mobil',desktop:'Masaüstü',tablet:'Tablet',unknown:'Bilinmeyen'}
const colors=['#14665a','#ae5228','#52659c','#947745']
const pct=(n:number,total:number)=>total?(n/total).toLocaleString('tr-TR',{style:'percent',maximumFractionDigits:1}):'—'
type Counts=Record<string,number>
export default function Acquisition({days,since}:{days:{sources?:Counts,devices?:Counts}[],since?:number}){
 const totals=(key:'sources'|'devices',names:Record<string,string>)=>Object.keys(names).map(id=>days.reduce((v,d)=>v+(d[key]?.[id]||0),0))
 const counts=totals('sources',sources),groups=totals('devices',devices),n=groups.reduce((a,b)=>a+b,0)
 const rows=Object.entries(sources).map(([id,label],i)=>({id,label,value:counts[i]})).filter((r,i)=>r.value||i<3).sort((a,b)=>b.value-a.value)
 let angle=0
 const stops=groups.map((v,i)=>{const start=angle;angle+=360*v/(n||1);return colors[i]+' '+start+'deg '+angle+'deg'}).join(',')
 return <>
 <style>{`
 .po-stats .acq{align-items:stretch}.po-stats .acq .pair{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:14px 0 5px;font-size:14px}
 .po-stats .pair b{white-space:nowrap;font-variant-numeric:tabular-nums}
 .po-stats .ring{width:146px;height:146px;border-radius:50%;display:grid;place-items:center;margin:18px auto}
 .po-stats .ring span{width:110px;height:110px;display:grid;place-content:center;text-align:center;border-radius:50%;background:#fffcf4}
 .po-stats .pair em{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}
 `}</style>
 <div className="split acq">
 <section><h2>Trafik kaynakları</h2><small>Her ziyaretin ilk sayfasındaki kaynak</small>
 {rows.map(r=><div key={r.id}><div className="pair"><span>{r.label}</span><b>{r.value} · {pct(r.value,n)}</b></div>
 <div className="meter"><i style={{width:100*r.value/(n||1)+'%',background:'#14665a'}}/></div></div>)}
 <p>Yönlendiren site gizliyse ve kampanya etiketi yoksa ziyaret doğrudan veya bilinmeyen olarak görünür.</p>
 </section>
 <section><h2>Cihaz dağılımı</h2><div className="ring" style={{background:n?'conic-gradient('+stops+')':'#eee5d6'}}><span><strong>{n}</strong>ziyaret</span></div>
 {Object.entries(devices).map(([id,name],i)=><div key={id} className="pair"><span><em style={{background:colors[i]}}/>{name}</span><b>{groups[i]} · {pct(groups[i],n)}</b></div>)}
 </section></div>
 <small>{since?'Kaynak ve cihaz ölçümü '+new Date(since).toLocaleDateString('tr-TR',{timeZone:'UTC'})+' tarihinde başladı.':'Kaynak ve cihaz ölçümü ilk ziyareti bekliyor.'} 30 dakika hareketsizlikten sonraki sayfa açılışı yeni ziyaret sayılır. Cihaz türü tarayıcı bilgilerine göre tahmin edilir.</small>
 </>
}
