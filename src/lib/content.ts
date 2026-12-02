import { getCollection, render as renderContentEntry, type CollectionEntry } from 'astro:content';
export const url = (path = '') => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
export const lessonUrl = (id: string) => url('concepts/' + id + '/');
export async function catalog() {
  const categories = (await getCollection('categories')).sort((a,b) => a.data.order-b.data.order);
  const concepts = (await getCollection('concepts', e => !e.data.draft)).sort((a,b) => a.data.order-b.data.order || a.id.localeCompare(b.id));
  const ids = new Set(concepts.map(x=>x.id));
  for (const e of concepts) {
    if (!categories.some(c=>c.id===e.data.category.id)) throw new Error('Unknown category: '+e.id);
    for (const ref of [...e.data.prerequisites,...e.data.related]) {
      if (!ids.has(ref.id)) throw new Error('Unavailable lesson reference: '+e.id+' -> '+ref.id);
    }
  }
  // Prerequisites form a directed acyclic graph; related links may be reciprocal.
  const byId=new Map(concepts.map(e=>[e.id,e]));
  const visiting=new Set<string>(),visited=new Set<string>();
  const visit=(id:string)=>{
    if(visiting.has(id))throw new Error('Cyclic lesson prerequisite: '+id);
    if(visited.has(id))return;
    visiting.add(id);
    for(const ref of byId.get(id)!.data.prerequisites)visit(ref.id);
    visiting.delete(id);visited.add(id);
  };
  for(const e of concepts){
    for(const refs of [e.data.prerequisites,e.data.related]){
      if(refs.some(ref=>ref.id===e.id)||new Set(refs.map(ref=>ref.id)).size!==refs.length)throw new Error('Self or duplicate lesson reference: '+e.id);
    }
    visit(e.id);
  }
  return { categories, concepts };
}
export type Lesson = CollectionEntry<'concepts'>;

// Keep content rendering outside Astro's generated page component scope.
export async function renderLesson(lesson: Lesson) {
  return await renderContentEntry(lesson);
}
