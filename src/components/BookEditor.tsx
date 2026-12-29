import React,{useState} from 'react';
import {X,Loader2} from 'lucide-react';
import {backend} from '../lib/backend';
import {categories,availabilityLabels,type Book,type Category} from '../lib/domain';
import {Notice} from './ui';
const blankBook={title:'',author:'',category:categories[0],description:'',isbn:'',cover_url:null,featured:false,archived:false};
export function BookEditor({book,onDone,onCancel,catalogOnly=false}:{catalogOnly?:boolean;book?:Book;onDone:()=>Promise<void>;onCancel:()=>void}){
 const [form,setForm]=useState(book??blankBook);const [cover,setCover]=useState<File|null>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const [secondary,setSecondary]=useState<Category[]>(book?.secondary_categories??[]);
 const [availability,setAvailability]=useState(book?.availability??'unknown');
 const field=(key:string,value:unknown)=>setForm(f=>({...f,[key]:value}));
 return <form className="form-card book-editor" onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{let url=form.cover_url;if(cover)url=await backend.uploadCover(cover);const values={title:form.title.trim(),author:form.author.trim(),category:form.category,secondary_categories:secondary,availability,description:form.description.trim(),isbn:form.isbn.trim(),cover_url:url||null};if(catalogOnly)await backend.rpc('save_catalog_book',{p_book:values,p_book_id:book?.id??null});else await backend.write('books',{...values,archived:form.archived},book?.id);await onDone();}catch(e){setError((e as Error).message);}finally{setBusy(false);}}}>
 <div className="section-head"><h2>{book?'Editar libro':'Agregar un libro físico'}</h2><button type="button" className="icon-button" onClick={onCancel} aria-label="Cerrar editor"><X size={20}/></button></div><div className="form-grid"><label>Título<input name="title" value={form.title} required maxLength={200} onChange={e=>field('title',e.target.value)}/></label><label>Autor<input value={form.author} required maxLength={200} onChange={e=>field('author',e.target.value)}/></label><label>Categoría principal<select value={form.category} onChange={e=>{
   const next=e.target.value as Category;
   setSecondary(prev=>prev.map(c=>c===next?form.category:c));
   field('category',next);
 }}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Disponibilidad<select value={availability} onChange={e=>setAvailability(e.target.value as typeof availability)}>
 {Object.entries(availabilityLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}
 </select></label>
 <fieldset className="secondary-categories"><legend>Otras categorías</legend>
 {categories.filter(c=>c!==form.category).map(c=><label key={c}>
 <input type="checkbox" checked={secondary.includes(c)} onChange={()=>setSecondary(prev=>prev.includes(c)?prev.filter(item=>item!==c):[...prev,c])}/>{c}
 </label>)}
 </fieldset><label>ISBN (opcional)<input value={form.isbn} maxLength={32} onChange={e=>field('isbn',e.target.value)}/></label></div><label>Descripción<textarea rows={5} value={form.description} required maxLength={3000} onChange={e=>field('description',e.target.value)}/></label><label>Portada · JPG, PNG o WebP, hasta 2 MB<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setCover(e.target.files?.[0]??null)}/></label><label>O URL HTTPS de la portada<input type="url" value={form.cover_url??''} onChange={e=>field('cover_url',e.target.value)} placeholder="https://…"/></label>{error&&<Notice error>{error}</Notice>}<div className="form-actions"><button className="button" disabled={busy}>{busy&&<Loader2 size={17} className="spin"/>}Guardar libro</button><button className="button secondary" type="button" onClick={onCancel}>Cancelar</button></div></form>;
}
