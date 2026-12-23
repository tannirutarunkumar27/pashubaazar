import {describe,it,expect} from 'vitest';
import {sampleAnimals,score,suggested,fees,planner,defaultPlan,callPrice,freshDate,dues,dueLabel,milkAmount,defaultRates,type Herd} from '@/lib/bazaar';
const now=Date.parse('2026-12-22T12:00:00Z');
const animal=sampleAnimals(now)[0]!;
describe('Pashu Passport',()=>{it('uses the 30 / 25 / 15 / 15 / 15 weights',()=>{expect(score(animal,now)).toBe(100);expect(score({...animal,video:false},now)).toBe(75);expect(score({...animal,tag:'invalid'},now)).toBe(85);expect(score({...animal,vetDate:'2026-09-01'},now)).toBe(70);expect(score({...animal,fmdDate:'2025-01-01'},now)).toBe(85);expect(score({...animal,brucellosis:false},now)).toBe(85);});it('rejects future vet dates and accepts recent checks',()=>{expect(freshDate('2026-12-23',60,now)).toBe(false);expect(freshDate('2026-12-01',60,now)).toBe(true);});});
describe('suggested prices',()=>{it('uses milk, breed and lactation factors',()=>{expect(suggested(animal,now)).toBe(139650);});it('prices calves by gender',()=>{expect(suggested({...animal,status:'Calf',gender:'Male'},now)).toBe(35000);expect(suggested({...animal,status:'Calf'},now)).toBe(55000);});it('adds 6% for pregnancy',()=>{expect(suggested({...animal,status:'Pregnant'},now)).toBe(Math.round(139650*1.06));});it('applies health multipliers',()=>{expect(suggested({...animal,health:['Active mastitis']},now)).toBe(97755);});it('reduces stale certificates by 3%',()=>{expect(suggested({...animal,vetDate:'2026-09-01'},now)).toBe(Math.round(139650*0.97));});});
describe('fees',()=>{it('charges buyer 2% rounded to 500 with minimum 1500',()=>{expect(fees(120000,'buyer')).toMatchObject({buyer:2500,seller:0,receives:120000});expect(fees(10000,'buyer').buyer).toBe(1500);});it('charges each side 3.3% with minimum 2000',()=>{expect(fees(120000,'both')).toMatchObject({buyer:3960,seller:3960,earnings:7920,receives:116040});expect(fees(10000,'both').earnings).toBe(4000);});it('charges a flat 2500 buyer fee',()=>{expect(fees(120000,'flat')).toMatchObject({buyer:2500,seller:0});});});
describe('farm planning',()=>{it('uses the supplied rough defaults and proportional labour',()=>{const p=planner(defaultPlan);expect(p.income).toBe(132000);expect(p.animalCost).toBe(1200000);expect(p.shedCost).toBe(250000);expect(p.running).toBe(214000);expect(p.investment).toBe(1664000);expect(p.cost).toBeCloseTo(74333.3333);expect(p.profit).toBeCloseTo(57666.6667);});it('does not promise payback for losses',()=>{expect(planner({...defaultPlan,milk:0}).payback).toBeNull();});});
describe('expert calls',()=>{it('makes the 10 minute intro free',()=>{expect(callPrice(600,10).total).toBe(0);});it('prorates paid time and takes 20%',()=>{expect(callPrice(600,15)).toEqual({total:300,commission:60,earnings:240});});});
describe('farm tools',()=>{
const base:Herd={id:'h1',name:'Lakshmi',tag:'',kind:'Buffalo',sex:'Female',born:'2025-01-01',fmd:'',bruc:true,deworm:'',hs:'',};
it('values milk by fat and SNF',()=>{expect(milkAmount(10,7,9,defaultRates.fat,defaultRates.snf)).toBeCloseTo(10*1.03*(7*550+9*165)/100,6);expect(milkAmount(0,7,9,550,165)).toBe(0);});
it('treats missing vaccine dates as due now',()=>{const list=dues([base],now);expect(list.map(d=>d.task)).toEqual(expect.arrayContaining(['FMD vaccine','Deworming']));expect(list.every(d=>d.due<=now)).toBe(true);});
it('schedules FMD six months after the last dose',()=>{const l=dues([{...base,fmd:'2026-12-01',deworm:'2026-12-01',hs:'2026-12-01'}],now);const fmd=l.find(d=>d.task==='FMD vaccine')!;expect(Math.round((fmd.due-Date.parse('2026-12-01'))/86400000)).toBe(183);expect(dueLabel(fmd.due,now).tone).toBe('ok');});
it('opens the brucellosis window for female calves between 4 and 8 months',()=>{const calf={...base,bruc:false,born:'2026-07-22',fmd:'2026-12-01',deworm:'2026-12-01',hs:'2026-12-01'};const b=dues([calf],now).find(d=>d.task.startsWith('Brucellosis'))!;expect(b.due).toBe(now);const old={...calf,born:'2025-01-01'};expect(dues([old],now).find(d=>d.task.startsWith('Brucellosis'))!.note).toMatch(/Ask your vet/);expect(dues([{...calf,bruc:true}],now).some(d=>d.task.startsWith('Brucellosis'))).toBe(false);expect(dues([{...calf,sex:'Male'}],now).some(d=>d.task.startsWith('Brucellosis'))).toBe(false);});
it('labels late and upcoming doses',()=>{expect(dueLabel(now-3*86400000,now)).toEqual({text:'3 days late',tone:'late'});expect(dueLabel(now+5*86400000,now).tone).toBe('soon');});
});

import {feedPlan,feedDefaults,hasOffAppContact,needsVet,loanEstimate,concentrateShare} from '@/lib/bazaar';
describe('feed, safety and loan helpers',()=>{
  it('feed plan scales with milk and costs add up',()=>{const a=feedPlan({...feedDefaults,milk:5}),b=feedPlan({...feedDefaults,milk:15});expect(b.dmi).toBeGreaterThan(a.dmi);expect(b.conc).toBeGreaterThan(a.conc);expect(a.cost).toBeGreaterThan(0);});
  it('concentrate share bands',()=>{expect(concentrateShare(4)).toBe(0);expect(concentrateShare(20)).toBe(0.5);});
  it('detects off-app contact',()=>{expect(hasOffAppContact('call me 9876543210')).toBe(true);expect(hasOffAppContact('pay ravi@ybl')).toBe(true);expect(hasOffAppContact('wa.me/123')).toBe(true);expect(hasOffAppContact('How do I build a shed for 10 buffaloes?')).toBe(false);});
  it('flags illness questions',()=>{expect(needsVet('my buffalo has fever')).toBe(true);expect(needsVet('best green fodder?')).toBe(false);});
  it('loan estimate keeps collateral-free cap',()=>{expect(loanEstimate(10,35000)).toEqual({total:350000,collateralFree:200000,extra:150000});});
});
describe('audit fixes',()=>{
  it('a 12-digit ear tag is not a phone number',()=>{expect(hasOffAppContact('tag 123456789012 on my buffalo')).toBe(false);});
  it('bad numbers do not break the feed plan',()=>{const r=feedPlan({...feedDefaults,milk:NaN,weight:-5});expect(Number.isFinite(r.cost)).toBe(true);expect(loanEstimate(-3,NaN).total).toBe(0);});
});
