alter table public.books
  add column availability text not null default 'unknown'
    check (availability in ('unknown','available','loaned')),
  add column secondary_categories text[] not null default '{}'
    check (secondary_categories <@ array['Espiritualidad','Biblia y lectio divina','Vida cristiana y formación','Testimonios','Oración y vida monástica']
      and not category = any(secondary_categories)
      and cardinality(secondary_categories) <= 4);

-- Preserve existing values when an older catalog client omits these fields.
create or replace function public.save_catalog_book(p_book jsonb,p_book_id uuid default null) returns void
language plpgsql security definer set search_path='' as $$
declare secondary text[];
begin
  if not private.can_edit_catalog() then raise exception 'Acceso reservado a ayudantes y administradores activos.' using errcode='42501'; end if;
  if p_book is null or jsonb_typeof(p_book)<>'object' then raise exception 'Indica los datos del libro.'; end if;
  if p_book ? 'secondary_categories' then
    secondary := array(select jsonb_array_elements_text(p_book->'secondary_categories'));
  end if;
  if p_book_id is null then
    insert into public.books(title,author,category,description,isbn,cover_url,secondary_categories,availability)
    values(btrim(p_book->>'title'),btrim(p_book->>'author'),p_book->>'category',btrim(p_book->>'description'),coalesce(btrim(p_book->>'isbn'),''),nullif(p_book->>'cover_url',''),
      coalesce(secondary,'{}'),coalesce(p_book->>'availability','unknown'));
  else
    update public.books set title=btrim(p_book->>'title'),author=btrim(p_book->>'author'),category=p_book->>'category',description=btrim(p_book->>'description'),isbn=coalesce(btrim(p_book->>'isbn'),''),cover_url=nullif(p_book->>'cover_url','')
      ,secondary_categories=coalesce(secondary,array_remove(secondary_categories,p_book->>'category')),
      availability=coalesce(p_book->>'availability',availability)
      where id=p_book_id and not archived;
    if not found then raise exception 'Este libro no está en el catálogo activo.'; end if;
  end if;
end $$;
revoke execute on function public.save_catalog_book(jsonb,uuid) from public,anon;
grant execute on function public.save_catalog_book(jsonb,uuid) to authenticated;
