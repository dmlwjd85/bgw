import type { GameState, BotLine } from './types';

// Only the investigator's own results. Never consult the target's hidden role.
export function privateFindings(s:GameState, seat:number) {
  const clear=new Set<number>(), found:number[]=[];
  if(s.secret.mystery && s.secret.roles[seat]==='police') {
    for(const r of s.secret.investigations) {
      if(r.seat!==seat || !s.public.seats[r.target]?.alive || r.day>s.public.day) continue;
      if(r.mafia) found.push(r.target);
      else clear.add(r.target);
    }
  }
  return {clear,found};
}

export type Memory = Pick<BotLine,'seat'|'text'|'tag'|'to'|'about'|'key'> & {day:number};
const kinds=['inquiry','defense','verdict','counter','object','recall','alibi','distance','deduction','police-clear','cleared','police-mafia','police-claim','intent','accuse','vouch','agree','vote','ans-vote','catch','audit','audit-response'];
export function remember(s:GameState,line:BotLine) {
  const m=s.secret.mystery;
  if(!m || !kinds.includes(line.tag??'')) return m;
  const {seat,text,tag,to,about,key}=line;
  // A public statement stays a claim. Private vote targets and role IDs never enter this record.
  const row={seat,text,tag,to,about,key,day:s.public.day};
  return {...m,history:[...(m.history??[]),row].slice(-128)};
}

export function pastSupport(s:GameState,seat:number) {
  const history=s.secret.mystery?.history??[];
  const toMe=history.filter(h=>h.seat===0 && h.to===seat && ['accuse','vouch','agree','intent','police-clear'].includes(h.tag??''));
  const last=toMe.at(-1);
  const kind=(h:Memory)=>h.tag==='vouch'||h.tag==='police-clear';
  if(!last) return;
  const previous=toMe.slice(0,-1).reverse().find(h=>kind(h)!==kind(last));
  return {backed:kind(last),switched:!!previous,priorDay:previous?.day};
}

const backing=['alibi','vouch','police-clear','cleared'];
const blaming=['accuse','agree','intent','counter','police-mafia','distance'];
export function reversal(s:GameState,seat:number) {
  const m=s.secret.mystery;
  const words=m?.history?.filter(r=>r.seat===seat&&r.to!=null&&
    (backing.includes(r.tag??'')||blaming.includes(r.tag??'')))??[];
  for(let k=words.length-1;k>=0;k--) {
    const last=words[k];
    if(last.day<s.public.day-1) break;
    const was=words.slice(0,k).reverse().find(r=>r.to===last.to);
    if(was&&backing.includes(was.tag!)!==backing.includes(last.tag!))
      return {prior:was.day,now:last.day,seat:last.to!,backed:backing.includes(was.tag!)};
  }
}
