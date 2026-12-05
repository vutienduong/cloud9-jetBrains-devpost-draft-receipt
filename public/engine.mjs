import {games, roster, roles, metrics, currentBans} from './fixture.mjs';

export function indexHistory(history = games) {
  const index = new Map();
  for (const game of history) for (const [team,picks] of Object.entries(game.teams)) for (const [i,name] of picks.entries()) {
    const entry = {game:game.number, team, role:roles[i], source:game.source};
    index.set(name,[...(index.get(name) ?? []),entry]);
  }
  return index;
}
export function availability(name,index=indexHistory(),bans=currentBans){
  if (!Object.hasOwn(roster,name)) return {type:'unknown'};
  const origins=index.get(name);
  if (origins?.length) return {type:'prior-pick',origins};
  if (bans.includes(name)) return {type:'current-ban'};
  return {type:'available'};
}
export function validate(plan,index=indexHistory(),bans=currentBans){
  const issues=[];
  const seen=new Set();
  const picks=Array.isArray(plan)?plan:[];
  if(picks.length!==roles.length) issues.push({type:'length'});
  for(const [i,role] of roles.entries()){
    const name=picks[i];
    if(!name){issues.push({type:'empty',role});continue;}
    const a=availability(name,index,bans);
    if(a.type!=='available') issues.push({...a,role,name});
    if(a.type!=='unknown' && roster[name].role!==role) issues.push({type:'role',role,name});
    if(seen.has(name)) issues.push({type:'duplicate',role,name});
    seen.add(name);
  }
  return issues;
}
export function compare(plans,weights,index=indexHistory(),bans=currentBans) {
  if(!Array.isArray(plans) || plans.length!==2) throw new Error('Expected two alternatives');
  if(!Array.isArray(weights)||weights.length!==metrics.length||weights.some(v=>!Number.isInteger(v)||v<0||v>5)||weights.every(v=>v===0)){
    throw new Error('Use three weights from 0 to 5; at least one must be above 0.');
  }
  const results=plans.map(p=>{
    const issues=validate(p,index,bans);
    const totals=issues.length?null:metrics.map((_,i)=>p.reduce((sum,n)=>sum+roster[n].scores[i],0));
    return {issues,totals,score:totals?.reduce((sum,total,i)=>sum+total*weights[i],0)??null};
  });
  const [a,b]=results;
  // Incomplete or illegal plans may be edited, but no recommendation is shown.
  const recommendation=a.score===null||b.score===null?'blocked':a.score===b.score?'tie':a.score>b.score?'A':'B';
  return {results,recommendation};
}
export function receipt(plans,weights){
  const index=indexHistory();
  const comparison=compare(plans,weights,index);
  if(comparison.recommendation==='blocked') throw new Error('Both plans must be complete and legal.');
  return {
    format:'draft-receipt/v1', dataset:'synthetic-series-a/v1', game:3,
    rule:'Prior picks on either team are unavailable. Previous bans do not carry. Current bans apply; team slots are distinct and role-constrained in this fixture.',
    history:games, currentBans, roles, metrics, weights,
    assumption:'Scores are fictional coach inputs, not match stats or win probabilities.',
    formula:'Sum of role score per criterion multiplied by the coach weight, then sum across criteria.',
    coachInputs:plans.map(plan=>plan.map(name=>({name,...roster[name]}))),
    excluded:[...index.entries()].map(([name,origins])=>({name,origins})),
    plans, comparison,
  };
}
