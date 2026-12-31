import {verifyReceipt} from './engine.mjs';
import {games,currentBans,metrics,roles,roster,samplePlans} from './fixture.mjs';
import {availability,compare,indexHistory,receipt} from './engine.mjs';

const $ = id => document.getElementById(id);
const history = indexHistory();
const state = {plans:[],weights:[],filter:'all',search:''};
const groups = [['all','All evidence'],['1','Game 1'],['2','Game 2'],['bans','G3 bans']];
const el = (tag,className,label) => {
  const item=document.createElement(tag);
  if(className)item.className=className;
  if(label!==undefined)item.textContent=label;
  return item;
};

function renderPlans(){
  const pickLists=roles.map(role=>Object.entries(roster).filter(([,p])=>p.role===role).map(([name])=>name));
  state.plans.forEach((plan,index)=>{
    const letter=String.fromCharCode(65+index);
    const card=el('article','panel plan');
    const title=el('div','plan-header');
    title.append(el('span','plan-letter',letter),el('h3','',index?'Late-game insurance':'Set the pace'));
    const pill=el('span','pill pass','LEGAL');pill.id='legal-'+index;title.append(pill);card.append(title);
    roles.forEach((role,i)=>{
      const wrap=el('div','pick');
      const label=el('label','',role); label.htmlFor='pick-'+index+'-'+i;
      const select=el('select',''); select.id=label.htmlFor; select.setAttribute('aria-label',`Plan ${letter}, ${role}`);
      select.append(new Option('Choose pick',''));
      for(const name of pickLists[i]){
        const a=availability(name,history);
        const suffix=a.type==='prior-pick'?` · picked G${a.origins[0].game}`:a.type==='current-ban'?' · banned G3':'';
        select.append(new Option(name+suffix,name));
      }
      select.value=plan[i];
      select.addEventListener('change',()=>{state.plans[index][i]=select.value;renderComparison();});
      const help=el('small','pick-note'); help.id='why-'+index+'-'+i;
      select.setAttribute('aria-describedby',help.id);
      wrap.append(label,select,help);card.append(wrap);
    });
    $('plans').append(card);
  });
}

function renderWeights(){
  metrics.forEach((metric,i)=>{
    const wrap=el('div','weight');const label=el('label','',metric);const input=el('input','');const read=el('output','',state.weights[i]);
    input.id=label.htmlFor='weight-'+i; input.type='range'; input.min='0'; input.max='5'; input.step='1'; input.value=state.weights[i];
    input.addEventListener('input',()=>{state.weights[i]=Number(input.value);read.value=input.value;renderComparison();});
    wrap.append(label,input,read);$('weights').append(wrap);
  });
}
function renderComparison(){
  let model;let error;
  try{model=compare(state.plans,state.weights,history);}catch(e){error=e.message;model=compare(state.plans,[1,1,1],history);}
  model.results.forEach((p,index)=>{
    const pill=$('legal-'+index);
    pill.textContent=p.issues.length?'REVIEW':'LEGAL';
    pill.className='pill '+(p.issues.length?'warn':'pass');
    roles.forEach((role,i)=>{
      const hint=$('why-'+index+'-'+i);const issue=p.issues.find(q=>q.role===role);const select=$('pick-'+index+'-'+i);
      select.setAttribute('aria-invalid',String(Boolean(issue)));
      hint.textContent=issue?.type==='prior-pick'?`Unavailable: G${issue.origins[0].game} · ${issue.origins[0].team} pick`:issue?.type==='current-ban'?'Unavailable: Game 3 ban':issue?'Choose a legal pick.':'';
    });
  });
  const verdict=$('verdict');
  verdict.replaceChildren();
  $('export-status').textContent='';
  const blocked=error||model.recommendation==='blocked';
  $('export').disabled=Boolean(blocked);
  if(blocked){
    verdict.append(el('strong','',error||'Comparison paused'),el('span','',error?'':'Resolve incomplete or unavailable picks in both lineups.'));
    return;
  }
  const choice=model.recommendation==='tie'?'Tied under these weights':`Plan ${model.recommendation} fits your priorities`;
  verdict.append(el('strong','',choice),el('span','',`A · ${model.results[0].score} points   |   B · ${model.results[1].score} points`));
  const detail=el('small','',metrics.map((name,i)=>`${name}: A ${model.results[0].totals[i]} / B ${model.results[1].totals[i]} × ${state.weights[i]}`).join('  ·  '));
  verdict.append(detail);
}

function renderEvidence(){
  $('filters').replaceChildren();
  for(const [f,title] of groups){
    const b=el('button','',title);b.type='button';b.setAttribute('aria-pressed',String(state.filter===f));
    b.addEventListener('click',()=>{state.filter=f;renderEvidence();[...$('filters').children].find(x=>x.textContent===title)?.focus();});
    $('filters').append(b);
  }
  const rows=[];
  const q=state.search.trim().toLowerCase();
  if(state.filter!=='bans')for(const [name,entries] of history)for(const item of entries){
    if(state.filter==='all'||state.filter===String(item.game))rows.push([name,`G${item.game} · ${item.team} · ${item.role}`,item.source]);
  }
  if(state.filter==='all'||state.filter==='bans')for(const name of currentBans)rows.push([name,'G3 · current ban','synthetic/series-a/game-3/bans']);
  if(q&&state.filter==='all')for(const [name,p] of Object.entries(roster))if(availability(name,history).type==='available'){
    const ban=games.find(g=>g.bans.includes(name));
    rows.push([name,ban?`Available · only banned in G${ban.number}`:'Available · no prior pick',ban?.source??'synthetic/series-a/roster',p.role]);
  }
  $('evidence').replaceChildren();
  for(const [name,why,source] of rows.filter(row=>row[0].toLowerCase().includes(q))){
    const row=el('div','evidence-row');row.append(el('strong','',name),el('span','',why),el('code','',source));$('evidence').append(row);
  }
  if(!$('evidence').children.length)$('evidence').append(el('p','note','No matching evidence in this filter.'));
}
function reset(){
  state.plans=samplePlans.map(p=>[...p]);state.weights=[4,3,2];state.filter='all';state.search='';$('search').value='';
  for(const id of ['plans','weights'])$(id).replaceChildren();
  renderPlans();renderWeights();renderComparison();renderEvidence();
}
const stats=[[history.size,'prior picks locked'],[currentBans.length,'current game bans'],[Object.keys(roster).length-history.size-currentBans.length,'eligible champions']];
for(const [value,label] of stats){const box=el('div','');box.append(el('strong','',value),el('span','',label));$('summary').append(box);}
$('search').addEventListener('input',e=>{state.search=e.target.value;renderEvidence();});
for(const n of [1,2])$('game'+n).addEventListener('click',()=>{state.filter=String(n);renderEvidence();$('evidence-title').scrollIntoView({block:'nearest'});});
$('reset').addEventListener('click',reset);
$('export').addEventListener('click',()=>{
  const content=JSON.stringify(receipt(state.plans,state.weights),null,2);
  const href=URL.createObjectURL(new Blob([content],{type:'application/json'}));
  const a=document.createElement('a');a.href=href;a.download='draft-receipt-game-3.json';a.click();
  window.setTimeout(()=>URL.revokeObjectURL(href),1000);
  $('export-status').textContent='Receipt exported: picks, source games, weights and scores.';
});
reset();

$('import-file').addEventListener('change',async ({target})=>{
  const file=target.files[0];
  const output=$('verification');
  output.textContent=file?'Checking receipt…':'';
  if(!file) return;
  try {
    const text=await file.text();
    if(target.files[0]!==file) return;
    const {comparison,mismatches}=verifyReceipt(text);
    output.replaceChildren(el('strong','',mismatches.length?'Verification failed':'Internally consistent'));
    for(const mismatch of mismatches) output.append(el('small','',mismatch));
    if(comparison.recommendation==='blocked') return;
    comparison.results.forEach(({score,totals},i)=>{
      output.append(el('span','',`Plan ${'AB'[i]} · ${score} points · ${metrics.map((m,j)=>m+' '+totals[j]).join(' / ')}`));
    });
    output.append(el('strong','',`Recomputed recommendation · ${comparison.recommendation}`));
  } catch(error){
    if(target.files[0]===file) output.textContent='Cannot verify receipt. '+error.message;
  }
});
