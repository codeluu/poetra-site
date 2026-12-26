import Acquisition from "./Acquisition"
import Traffic,{summary,type Day} from './Traffic'
import React,{useEffect,useState} from 'react'
type Row={name:string,email:string,alias:string,joined?:number,lastSeen?:number,first?:string,answers:number,chats:number,views:number}
type Report={since:number, members:number,answers:number,chats:number,feedback:number,top:[string,number][],users:Row[],days:Day[],acquisitionSince?:number,detailSince?:number,philosophers?:Record<string,string>}
const sections=[['site','Ana site'],['thinkers','Düşünürler ve sohbet'],['map','Düşünce Atlası'],['bank','Bilgi Bankası'],['desk','Düşünme Masası']]
const date=(v?:number)=>v?new Date(v).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'}):'—'
export default function Statistics(){
 const [data,set]=useState<Report>(),[message,status]=useState(''),[offset,page]=useState(0),[reload,refresh]=useState(0),[span,range]=useState(7)
 useEffect(()=>{
  const c=new AbortController()
  set(undefined);status('Yükleniyor…')
  fetch('/beraber-dusun/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({offset}),signal:c.signal,cache:'no-store'})
   .then(r=>{if(!r.ok)throw Error([401,403].includes(r.status)?'Poetra yönetici hesabınla giriş yapıp buraya dön ve yenile.':'İstatistikler şu anda alınamadı.');return r.json()})
   .then(d=>{if(!c.signal.aborted){set(d);status('')}}).catch(e=>{if(!c.signal.aborted)status(e.message)})
  return ()=>c.abort()
 },[offset,reload])
 const days=data?.days.slice(0,span)||[]
 const sum=(k:string)=>days.reduce((n,d)=>n+Number(d[k]||0),0)
 const names=data?.philosophers||{}
 const stats=summary(days,names)
 const views=sections.reduce((n,[k])=>n+sum(k),0)
 return <div className="po-stats">
 <style>{`
 .po-stats{overflow:auto;height:100%;background:#f7f2e8;color:#233443;padding:clamp(14px,4vw,54px);box-sizing:border-box;font:15px/1.5 system-ui}
 .po-stats main{max-width:1190px;margin:auto}.po-stats h1{font:normal 40px Georgia;margin:0}
 .po-stats header,.po-stats nav{display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:space-between}
 .po-stats a{color:#8f401e}.po-stats button,.po-stats select{border:1px solid #bba987;background:#fffaf0;color:#243e3b;padding:8px 14px;border-radius:6px;cursor:pointer}
 .po-stats section{background:#fffcf4;border:1px solid #ded2bb;border-radius:10px;padding:18px;margin-top:18px}
 .po-stats h2{font:normal 24px Georgia;margin:0 0 14px}.po-stats .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
 .po-stats strong{display:block;font:30px Georgia;color:#146152;margin-top:5px}
 .po-stats .bars{display:grid;grid-template-columns:minmax(110px,1fr) 2fr 45px;align-items:center;gap:8px;margin:8px 0}
 .po-stats i{height:9px;border-radius:6px;background:#ad5832}.po-stats table{width:100%;white-space:nowrap;border-collapse:collapse;text-align:left}
 .po-stats td,.po-stats th{padding:11px 15px 11px 0;border-bottom:1px solid #e9dfce}.po-stats small{display:block;color:#70604d}.po-stats p{color:#645849}
 `}</style>
 <main><header><h1>İstatistik</h1><nav><a href="/beraber-dusun/members" target="_blank" rel="noreferrer">Üye yönetimi ve giriş</a><a href="/beraber-dusun/inbox" target="_blank" rel="noreferrer">Geri bildirimler</a><button onClick={()=>refresh(reload+1)}>Yenile</button></nav></header>
 <p role="status">{message}</p>
 {data&&<>
 <section><h2>Genel görünüm</h2><div className="tiles">{[['Ücretsiz üye',data.members],['Yanıtlanan soru',data.answers],['Sohbet',data.chats],['Geri bildirim',data.feedback]].map(([key,value])=><div key={key}>{key}<strong>{value}</strong></div>)}</div>
 <p>Üye sayısı, Google ile giriş yapan ücretsiz hesapları kapsar. Yönetici hesabı hariçtir. Üye ve yanıt toplamları eski kayıtları da içerir. {data.since?'Ziyaret ve sohbet ölçümü '+date(data.since)+' tarihinde başladı.':'İlk ziyaret bekleniyor.'} Bir oturumda ilk başarılı yanıt yeni sohbet sayılır. Sıfırlanan veya bellekte süresi dolan konuşmalar yeniden sayılabilir.</p></section>
 <section><header><h2>Ziyaret ve katılım</h2><select aria-label="Zaman aralığı" value={span} onChange={e=>range(Number(e.target.value))}><option value={1}>Bugün</option><option value={7}>Son 7 gün</option><option value={30}>Son 30 gün</option></select></header>
 <div className="tiles">{[['Tekil ziyaretçi',stats.unique],['Görüntüleme',views],['Sorulan soru',stats.asked],['Üye görüntülemesi',sum('signedViews')],['Yeni üye',sum('joined')],['Sohbet',sum('chats')],['Yanıt',sum('answers')]].map(([key,value])=><div key={key}>{key}<strong>{value}</strong></div>)}</div>
 <p>Sayfa açılışları sayılır. Aynı kişi birden fazla kez sayılabilir. Tarayıcı tanımlayıcısı 30 gün sonra yenilenir. Günler UTC’ye göre hesaplanır.</p>
 {sections.map(([k,n])=><div className="bars" key={k}>{n}<i style={{width:100*sum(k)/Math.max(1,views)+'%'}}/>{sum(k)}</div>)}</section>
 <Acquisition days={days} since={data.acquisitionSince}/><Traffic days={days} names={names} stats={stats} since={data.detailSince}/>
 <section><h2>Tüm zamanlar · En çok soru yanıtlayan düşünürler</h2>{!data.top.length&&'Henüz yanıt yok.'}{data.top.map(([n,v])=><div className="bars" key={n}>{n}<i style={{width:100*v/data.top[0][1]+'%'}}/>{v}</div>)}</section>
 <section><h2>Son etkin üyeler</h2><div style={{overflowX:'auto'}}><table><thead><tr>{['Üye','Katıldı','Son etkinlik','Filozof','Görüntüleme','Sohbet','Yanıt','Kalan hak'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{data.users.map(p=><tr key={p.alias}><td>{p.name||p.alias}<small>{p.email}</small></td><td>{date(p.joined)}</td><td>{date(p.lastSeen)}</td><td>{p.first||'—'}</td><td>{p.views}</td><td>{p.chats}</td><td>{p.answers}</td><td>{Math.max(0,3-p.answers)}</td></tr>)}</tbody></table></div>
 <p>Üye satırları tüm kayıt dönemini kapsar. Eski üyelerin bilinmeyen tarihleri boş bırakılır.</p>
 <nav>{offset>0&&<button onClick={()=>page(offset-25)}>Önceki</button>}{offset+25<data.members&&<button onClick={()=>page(offset+25)}>Sonraki</button>}</nav></section></>}
 </main></div>
}
