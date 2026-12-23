import {createFileRoute} from '@tanstack/react-router';
import {useEffect,useRef,useState} from 'react';
import {Search,Check,Copy} from 'lucide-react';
import {pageHead} from '@/lib/bazaar';
export const Route=createFileRoute('/photos')({head:()=>pageHead('Photo picker','Search free-licence photos on Wikimedia Commons and choose the ones to keep.'),component:PhotosPage});
type Photo={title:string;thumb:string;full:string;page:string;author:string;license:string;licenseUrl:string};
const presets=['Murrah buffalo','Water buffalo India','Gir cattle','Holstein cow India','Dairy farm India','Milking buffalo','Green fodder India','Cattle shed India'];
const KEY='paalvaan-photo-picks';
const strip=(h?:string)=>(h||'').replace(/<[^>]*>/g,'').trim();
function PhotosPage(){
  const [q,setQ]=useState('Murrah buffalo');
  const [results,setResults]=useState<Photo[]>([]);
  const [picks,setPicks]=useState<Photo[]>([]);
  const [busy,setBusy]=useState(false);const [loaded,setLoaded]=useState(false);const reqId=useRef(0);
  const [msg,setMsg]=useState('');
  useEffect(()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(v))setPicks(v.filter(p=>p&&typeof p.full==='string'&&/^https:\/\/upload\.wikimedia\.org\//.test(p.full)&&typeof p.thumb==='string'&&/^https:\/\/upload\.wikimedia\.org\//.test(p.thumb)));}catch{/* ignore */}setLoaded(true);},[]);
  useEffect(()=>{if(!loaded)return;try{localStorage.setItem(KEY,JSON.stringify(picks));}catch{/* ignore */}},[picks,loaded]);
  const search=async(term:string)=>{
    const id=++reqId.current;setBusy(true);setMsg('');
    try{
      const url='https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrnamespace:'6',gsrlimit:'24',gsrsearch:`${term} filetype:bitmap`,prop:'imageinfo',iiprop:'url|extmetadata|mime',iiurlwidth:'480'});
      const r=await fetch(url);
      if(!r.ok)throw new Error(String(r.status));
      const j=await r.json();if(id!==reqId.current)return;
      const pages=Object.values(j.query?.pages??{}) as any[];
      const list:Photo[]=pages.filter(p=>p.imageinfo?.[0]&&/jpeg|png/.test(p.imageinfo[0].mime)&&String(p.imageinfo[0].thumburl).startsWith('https://upload.wikimedia.org/')).map(p=>{const i=p.imageinfo[0],m=i.extmetadata||{};return {title:p.title.replace(/^File:/,''),thumb:i.thumburl,full:i.url,page:i.descriptionurl,author:strip(m.Artist?.value)||'Unknown',license:strip(m.LicenseShortName?.value)||'See page',licenseUrl:strip(m.LicenseUrl?.value)};});
      setResults(list);if(!list.length)setMsg('No photos found. Try another search.');
    }catch{if(id!==reqId.current)return;setMsg('Could not reach Wikimedia right now. Wait a minute and try again.');}
    if(id===reqId.current)setBusy(false);
  };
  useEffect(()=>{search('Murrah buffalo');},[]);
  const has=(p:Photo)=>picks.some(x=>x.full===p.full);
  const toggle=(p:Photo)=>setPicks(has(p)?picks.filter(x=>x.full!==p.full):[...picks,p]);
  const copy=async()=>{const text=JSON.stringify(picks.map(p=>({file:p.title,url:p.full,page:p.page,author:p.author,license:p.license})),null,2);try{await navigator.clipboard.writeText(text);setMsg('Copied. Paste it in the chat so the photos can be added to the app.');}catch{setMsg('Copy failed. Select the text below and copy it.');}};
  return <><div className="page-intro"><span className="eyebrow">CHOOSE YOUR PHOTOS</span><h1>Pick real photos for the app.</h1><p>These are free-licence photos from Wikimedia Commons, not AI pictures. Tap a photo to keep it. Each one shows who took it and its licence, so we can credit them properly.</p></div>
  <form className="card" style={{display:'flex',gap:10,flexWrap:'wrap'}} onSubmit={e=>{e.preventDefault();search(q);}}><label className="field" style={{flex:1,minWidth:200}}>Search<input value={q} onChange={e=>setQ(e.target.value)}/></label><button className="button primary" type="submit" disabled={busy}><Search size={18}/>{busy?'Searching…':'Search'}</button></form>
  <div className="tabs-row" aria-label="Quick searches">{presets.map(p=><button key={p} onClick={()=>{setQ(p);search(p);}}>{p}</button>)}</div>
  {msg&&<p className="form-error" role="status">{msg}</p>}
  <div className="photo-grid">{results.map(p=><button key={p.full} className={`photo-tile ${has(p)?'picked':''}`} onClick={()=>toggle(p)} aria-pressed={has(p)}><img src={p.thumb} alt={p.title} loading="lazy"/>{has(p)&&<span className="photo-check"><Check size={18}/></span>}<small>{p.license} · {p.author.slice(0,40)}</small></button>)}</div>
  <section><div className="section-title"><div><h2>Your picks ({picks.length})</h2></div><button className="button primary" onClick={copy} disabled={!picks.length}><Copy size={16}/>Copy my picks</button></div>
  <div className="photo-grid">{picks.map(p=><button key={p.full} className="photo-tile picked" onClick={()=>toggle(p)}><img src={p.thumb} alt={p.title}/><small>Tap to remove</small></button>)}</div>
  <p className="small-note">Photos stay on Wikimedia until we add them to the app with credits. Some licences need a credit line, and we will add it.</p></section></>;
}
