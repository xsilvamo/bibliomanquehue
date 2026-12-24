import React,{useId,useState,type ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,BookOpen,Bookmark,Loader2,MessageCircle,ArrowRight,Check,AlertCircle} from 'lucide-react';
import {useStore} from '../lib/store';
import {backend} from '../lib/backend';
import {bookCategories,availabilityLabels,formatDate,safeImage,type Book,type Reflection} from '../lib/domain';
export function Spinner(){return <div className="loading" role="status"><Loader2 className="spin" size={23}/><span>Cargando el librero…</span></div>;}
export function Notice({children,error=false}:{children:ReactNode;error?:boolean}){return <div className={`notice ${error?'error':''}`} role={error?'alert':'status'}><AlertCircle size={18}/><span>{children}</span></div>;}
export function Empty({title,children,icon='book',action}:{title:string;children:ReactNode;icon?:'book'|'message';action?:ReactNode}){return <div className="empty"><span className="empty-icon">{icon==='book'?<BookOpen size={32} strokeWidth={1.3}/>:<MessageCircle size={32} strokeWidth={1.3}/>}</span><h3>{title}</h3><p>{children}</p>{action}</div>;}
export function DataState({children}:{children:ReactNode}){const {loading,hasLoaded,error,reload}=useStore();if(loading&&!hasLoaded)return <Spinner/>;return <>{error&&<div className="data-error"><Notice error>{error}</Notice><button className="button secondary" onClick={()=>void reload()}>Volver a intentar</button></div>}{hasLoaded&&children}</>;}
export function Cover({book,large=false}:{book:Book;large?:boolean}){const [failed,setFailed]=useState(false);const url=safeImage(book.cover_url);return <div className={`book-cover ${large?'large':''}`}>
 {url&&!failed?<img src={url} alt={`Portada de ${book.title}`} loading="lazy" onError={()=>setFailed(true)}/>:<div className={`cover-fallback tone-${book.category.length%4}`}><BookOpen size={large?40:28} strokeWidth={1}/><strong>{book.title}</strong><span>{book.author}</span></div>}
 </div>;}
export function SaveBook({bookId,compact=false}:{bookId:string;compact?:boolean}){const {session,member,reading,reload}=useStore();const [busy,setBusy]=useState(false);const [error,setError]=useState('');const saved=reading.some(r=>r.user_id===session?.user.id&&r.book_id===bookId);
 if(!session)return <Link className={compact?'icon-button':'button secondary'} to="/entrar" aria-label={compact?'Entrar para guardar el libro':undefined}>{<Bookmark size={18}/>} {!compact&&'Quiero leer'}</Link>;
 return <><button className={compact?`icon-button ${saved?'saved':''}`:'button secondary'} aria-label={saved?'Quitar de Quiero leer':'Guardar en Quiero leer'} aria-pressed={saved} disabled={busy||!member||member.suspended} onClick={async()=>{setBusy(true);setError('');try{await backend.rpc('set_want_to_read',{p_book_id:bookId,p_saved:!saved});await reload();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>{busy?<Loader2 size={18} className="spin"/>:saved?<Check size={18}/>:<Bookmark size={18}/>} {!compact&&(saved?'En mi lista':'Quiero leer')}</button>{error&&<span role="alert" className="field-error">{error}</span>}</>;
}
export function Availability({book}:{book:Book}) {
 const state=book.availability ?? 'unknown';
 return <span className={`availability ${state}`}>{availabilityLabels[state]}</span>;
}
export function BookCard({book,readCount}:{book:Book;readCount?:number}){return <article className="book-card"><Link to={`/biblioteca/${book.id}`} className="cover-link"><Cover book={book}/><span className="cover-arrow"><ArrowUpRight size={20}/></span></Link><div className="book-card-meta"><span className="eyebrow">{bookCategories(book).join(" · ")}</span><SaveBook bookId={book.id} compact/></div><Link to={`/biblioteca/${book.id}`}><h3>{book.title}</h3></Link><p>{book.author}</p><Availability book={book}/>{readCount!==undefined&&<span className="read-count"><BookOpen size={14}/>{readCount} {readCount===1?'lector':'lectores'}</span>}</article>;}
export function ReflectionCard({reflection}:{reflection:Reflection}){
 const {books,profiles}=useStore();
 const [expanded,setExpanded]=useState(false);
 const bodyId=useId();
 const book=books.find(b=>b.id===reflection.book_id);
 const profile=profiles.find(p=>p.id===reflection.author_id);
 const characters=[...(reflection.body??'')];
 const hasPreview=characters.length>280;
 const body=hasPreview&&!expanded?`${characters.slice(0,280).join('').trimEnd()}…`:reflection.body;
 return <article className="reflection-card">
  {reflection.published_at&&<time className="reflection-date" dateTime={reflection.published_at}>{formatDate(reflection.published_at)}</time>}
  <span className="quote-mark" aria-hidden="true">“</span>
  <p id={bodyId} className="reflection-body">{body}</p>
  {hasPreview&&<button className="text-link reflection-toggle" aria-expanded={expanded} aria-controls={bodyId} onClick={()=>setExpanded(!expanded)}>{expanded?'Mostrar menos':'Mostrar más'}</button>}
  <div className="reflection-author"><span className="avatar">{profile?.alias?.slice(0,1).toUpperCase()??'L'}</span><div><Link to={`/lectores/${reflection.author_id}`}>{profile?.alias??'Lector'}</Link></div></div>
  {book&&<Link to={`/biblioteca/${book.id}`} className="reflection-book"><BookOpen size={15}/>{book.title}<ArrowUpRight size={15}/></Link>}
 </article>;
}
export function SectionHead({eyebrow,title,link,to}:{eyebrow?:string;title:string;link?:string;to?:string}){return <div className="section-head"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>{link&&to&&<Link to={to} className="text-link">{link}<ArrowRight size={18}/></Link>}</div>;}
