export const statuses = ['draft','published','cancelled'];
export function createClass(state, input) {
  const title = String(input.title ?? '').trim(), description = String(input.description ?? '').trim(), level = String(input.level ?? '').trim();
  const date = String(input.date ?? ''), time = String(input.time ?? ''), capacity = Number(input.capacity);
  if (title.length < 3 || title.length > 100 || description.length > 1000 || !level || level.length > 50) throw Error('Check title, level and description.');
  const d = new Date(date+'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+d) || d.toISOString().slice(0,10)!==date || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw Error('Enter a valid date and time.');
  if (!Number.isInteger(capacity) || capacity<1 || capacity>100) throw Error('Capacity must be 1–100.');
  const item={id:state.nextId++,title,description,level,date,time,capacity,status:'draft',registrations:[]}; state.classes.push(item); return item;
}
export function setStatus(state,id,status){const c=state.classes.find(c=>c.id===id);if(!c || !statuses.includes(status))throw Error('Invalid class or status.');c.status=status;}
export function register(state,id,input){const c=state.classes.find(c=>c.id===id);const name=String(input.name??'').trim(),email=String(input.email??'').trim().toLowerCase();if(name.length<2||name.length>100||email.length>254||!/^\S+@example\.com$/.test(email))throw Error('Use a fictional name and an @example.com email.');if(!c||c.status!=='published')throw Error('Class is not open.');if(c.registrations.some(r=>r.email===email))throw Error('Already registered.');if(c.registrations.length>=c.capacity)throw Error('Class is full.');const r={name,email};c.registrations.push(r);return r;}
export function seed(){const state={nextId:1,classes:[]};const date=new Date(Date.now()+86400000*3).toISOString().slice(0,10);for(const [title,level,time,capacity,description] of [['Everyday Korean','Beginner','10:00',6,'Practice everyday introductions and conversation.'],['TOPIK Writing Workshop','Intermediate','14:00',3,'Develop structured answers and writing confidence.'],['Campus Korean','Beginner','16:00',1,'Useful expressions for campus life.']]){const c=createClass(state,{title,level,time,capacity,date,description});setStatus(state,c.id,'published');}return state;}
