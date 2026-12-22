export type Lang = 'en' | 'te' | 'hi' | 'pa';
export type FeeModel = 'buyer' | 'both' | 'flat';
export const feeNames: Record<FeeModel,string> = { buyer:'Buyer pays 2%', both:'Both pay 3.3%', flat:'Flat 2500 buyer' };
export const money = (n:number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const rates: Record<string,number> = {Murrah:9500,Jaffrabadi:9000,Banni:9000,HF:3800,Gir:7500,Other:6500};
export const issues: Record<string,number> = {'Mild mastitis treated':0.88,'Active mastitis':0.7,'Repeat breeder':0.85,Lameness:0.8,'Skin or tick infection':0.92,Other:0.9};
export type Animal = {id:string; animal:string; breed:string; gender:string; status:string; lactation:number; milk:number; state:string; district:string; price:number; vetDate:string; vetName:string; health:string[]; tag:string; fmdDate:string; brucellosis:boolean; video:boolean; photos:string[]; certificate:string; sold:boolean};
export function freshDate(date:string,days:number,now:number){const age=now-Date.parse(date);return Number.isFinite(age)&&age>=0&&age<=days*86400000;}
export function passport(a:Animal,now:number){return [freshDate(a.vetDate,60,now)&&!!a.certificate,a.video,/^\d{12}$/.test(a.tag),freshDate(a.fmdDate,183,now),a.brucellosis];}
export const passportNames=['Vet check within 60 days','Milking video','12-digit Bharat Pashudhan ID','FMD vaccination within 6 months','Brucellosis negative test'];
export const weights=[30,25,15,15,15];
export function score(a:Animal,now:number){return passport(a,now).reduce((s,yes,i)=>s+(yes?(weights[i]??0):0),0);}
export function suggested(a:Animal,now:number){if(a.status==='Calf')return a.gender==='Male'?35000:55000;let price=a.milk*(rates[a.breed]??6500)*([1,1,1.05,1,0.9,0.78,0.65][Math.min(6,Math.max(0,a.lactation))]??1);if(a.status==='Pregnant')price*=1.06;for(const issue of a.health)price*=issues[issue]??0.9;if(!freshDate(a.vetDate,60,now))price*=0.97;return Math.round(price);}
export function fees(price:number,model:FeeModel){const buyer=model==='buyer'?Math.max(1500,Math.round(price*0.02/500)*500):model==='both'?Math.max(2000,price*0.033):2500;const seller=model==='both'?Math.max(2000,price*0.033):0;return {buyer,seller,receives:price-seller,earnings:buyer+seller,percent:price>0?(buyer+seller)/price*100:0};}
export type Plan={animals:number;price:number;shed:number;milk:number;milkPrice:number;feed:number};
export const defaultPlan:Plan={animals:10,price:120000,shed:25000,milk:10,milkPrice:55,feed:220};
export function planner(p:Plan){const labour=8000*p.animals/15;const animalCost=p.animals*p.price;const shedCost=p.animals*p.shed;const running=p.feed*p.animals*90+labour*3;const investment=animalCost+shedCost+running;const income=p.animals*0.8*p.milk*p.milkPrice*30;const cost=p.feed*p.animals*30+labour+300*p.animals;const profit=income-cost;return {labour,animalCost,shedCost,running,investment,income,cost,profit,payback:profit>0?investment/(profit*12):null};}
export function callPrice(rate:number,minutes:number){const total=minutes===10?0:rate*minutes/30;return {total,commission:total*0.2,earnings:total*0.8};}
export type Expert={id:string;name:string;state:string;years:number;herd:number;rating:number;languages:string;topics:string[];rate:number;initials:string;bio:string};
export const experts:Expert[]=[
{id:'e1',name:'Ramesh Reddy',state:'Telangana',years:18,herd:45,rating:4.9,languages:'Telugu, Hindi',topics:['Investment','Feed','Breeds'],rate:500,initials:'RR',bio:'From 5 buffaloes to a thriving dairy. Practical advice, farmer to farmer.'},
{id:'e2',name:'Gurpreet Singh',state:'Punjab',years:22,herd:80,rating:4.9,languages:'Punjabi, Hindi',topics:['Shed','Breeds','Feed'],rate:800,initials:'GS',bio:'Murrah breeding and comfortable, productive sheds.'},
{id:'e3',name:'Lakshmi Devi',state:'Andhra Pradesh',years:15,herd:32,rating:4.8,languages:'Telugu, English',topics:['Investment','Health'],rate:300,initials:'LD',bio:'Helping first-time farmers start small and grow confidently.'},
{id:'e4',name:'Suresh Patel',state:'Gujarat',years:25,herd:110,rating:4.9,languages:'Hindi, English',topics:['Breeds','Feed','Investment'],rate:1200,initials:'SP',bio:'Banni and Jaffrabadi specialist with a focus on feed economics.'},
{id:'e5',name:'Sunita Malik',state:'Haryana',years:16,herd:55,rating:4.8,languages:'Hindi, Punjabi',topics:['Health','Shed'],rate:600,initials:'SM',bio:'Everyday herd health, calf care and clean dairy routines.'},
{id:'e6',name:'Venkat Rao',state:'Telangana',years:12,herd:28,rating:4.7,languages:'Telugu, Hindi',topics:['Feed','Shed','Investment'],rate:400,initials:'VR',bio:'Affordable feed plans and sheds for growing family farms.'}];
export const topics=['All','Investment','Shed','Feed','Breeds','Health'];
export const states=['Telangana','Andhra Pradesh','Punjab','Haryana','Gujarat'];
export function sampleAnimals(now:number):Animal[]{const date=(days:number)=>new Date(now-days*86400000).toISOString().slice(0,10);return [
['a1','Buffalo','Murrah','Rohtak','Haryana',14,135000,2],['a2','Buffalo','Jaffrabadi','Junagadh','Gujarat',12,110000,3],['a3','Buffalo','Murrah','Karimnagar','Telangana',11,105000,2],['a4','Buffalo','Banni','Kutch','Gujarat',10,95000,1],['a5','Buffalo','Murrah','Ludhiana','Punjab',16,155000,3],['a6','Buffalo','Banni','Bhuj','Gujarat',0,55000,0],['a7','Cow','HF','Guntur','Andhra Pradesh',18,72000,2],['a8','Cow','Gir','Anand','Gujarat',10,80000,1]
].map((row,i)=>({id:String(row[0]),animal:String(row[1]),breed:String(row[2]),district:String(row[3]),state:String(row[4]),milk:Number(row[5]),price:Number(row[6]),lactation:Number(row[7]),gender:'Female',status:i===5?'Calf':i===3?'Pregnant':'Milking',vetDate:date(i===4?75:15+i),vetName:'Sample veterinarian',health:i===2?['Skin or tick infection']:[],tag:i===3?'':'123456789012',fmdDate:date(45),brucellosis:i!==2,video:i!==3&&i!==5,photos:[],certificate:'Sample vet certificate — not a real document',sold:false}));}
export const copy:Record<Lang,{nav:string[];hero:string;sub:string;actions:string[];listen:string;buy:string;book:string;sell:string;check:string}>={
en:{nav:['Home','Experts','Buy','Sell','Farm'],hero:'Better decisions.\nA better dairy.',sub:'Learn from farmers who’ve done it. Find healthy animals. Grow your dairy with confidence.',actions:['Talk to an expert','Buy an animal','Sell my animal','Plan my farm'],listen:'Listen',buy:'Request to buy',book:'Confirm demo booking',sell:'Publish sample listing',check:'Check my plan with an expert'},
te:{nav:['హోమ్','నిపుణులు','కొనండి','అమ్మండి','ఫామ్'],hero:'మంచి నిర్ణయాలు.\nమెరుగైన పాడి పరిశ్రమ.',sub:'అనుభవజ్ఞులైన రైతుల నుండి నేర్చుకోండి. ఆరోగ్యమైన పశువులను కనుగొనండి. నమ్మకంతో ఎదగండి.',actions:['నిపుణుడితో మాట్లాడండి','పశువును కొనండి','నా పశువును అమ్మండి','నా ఫారం ప్రణాళిక'],listen:'వినండి',buy:'కొనుగోలు అభ్యర్థన',book:'డెమో బుకింగ్ నిర్ధారించండి',sell:'నమూనా ప్రకటన ప్రచురించండి',check:'నా ప్రణాళికను నిపుణుడితో తనిఖీ చేయండి'},
hi:{nav:['होम','विशेषज्ञ','खरीदें','बेचें','फार्म'],hero:'बेहतर फैसले.\nबेहतर डेयरी.',sub:'अनुभवी किसानों से सीखें। स्वस्थ पशु खोजें। भरोसे के साथ अपनी डेयरी बढ़ाएं।',actions:['विशेषज्ञ से बात करें','पशु खरीदें','मेरा पशु बेचें','मेरे फार्म की योजना'],listen:'सुनें',buy:'खरीदने का अनुरोध',book:'डेमो बुकिंग पक्की करें',sell:'नमूना विज्ञापन प्रकाशित करें',check:'विशेषज्ञ से मेरी योजना जांचें'},
pa:{nav:['ਹੋਮ','ਮਾਹਿਰ','ਖਰੀਦੋ','ਵੇਚੋ','ਫਾਰਮ'],hero:'ਬਿਹਤਰ ਫੈਸਲੇ.\nਬਿਹਤਰ ਡੇਅਰੀ.',sub:'ਤਜਰਬੇਕਾਰ ਕਿਸਾਨਾਂ ਤੋਂ ਸਿੱਖੋ। ਸਿਹਤਮੰਦ ਪਸ਼ੂ ਲੱਭੋ। ਭਰੋਸੇ ਨਾਲ ਆਪਣੀ ਡੇਅਰੀ ਵਧਾਓ।',actions:['ਮਾਹਿਰ ਨਾਲ ਗੱਲ ਕਰੋ','ਪਸ਼ੂ ਖਰੀਦੋ','ਮੇਰਾ ਪਸ਼ੂ ਵੇਚੋ','ਮੇਰੇ ਫਾਰਮ ਦੀ ਯੋਜਨਾ'],listen:'ਸੁਣੋ',buy:'ਖਰੀਦਣ ਦੀ ਬੇਨਤੀ',book:'ਡੈਮੋ ਬੁਕਿੰਗ ਪੱਕੀ ਕਰੋ',sell:'ਨਮੂਨਾ ਇਸ਼ਤਿਹਾਰ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰੋ',check:'ਮਾਹਿਰ ਤੋਂ ਮੇਰੀ ਯੋਜਨਾ ਜਾਂਚੋ'}};
export function priceSpeech(lang:Lang,price:number,suggest:number,receive:number,passportScore:number){const p=money(price),s=money(suggest),r=money(receive);return lang==='te'?`ప్రకటన ధర ${p}. సూచించిన ధర ${s}. మీకు అందేది ${r}. పశు పాస్‌పోర్ట్ స్కోరు ${passportScore}, వందలో.`:lang==='hi'?`विज्ञापन कीमत ${p}। सुझाई गई कीमत ${s}। आपको मिलेंगे ${r}। पशु पासपोर्ट अंक ${passportScore}, सौ में से।`:lang==='pa'?`ਇਸ਼ਤਿਹਾਰ ਕੀਮਤ ${p}। ਸੁਝਾਈ ਕੀਮਤ ${s}। ਤੁਹਾਨੂੰ ਮਿਲਣਗੇ ${r}। ਪਸ਼ੂ ਪਾਸਪੋਰਟ ਅੰਕ ${passportScore}, ਸੌ ਵਿੱਚੋਂ।`:`Listing price ${p}. Suggested price ${s}. Seller receives ${r}. Pashu Passport score ${passportScore} out of one hundred.`;}
export const pageHead=(title:string,description:string)=>({meta:[{title:`${title} | Paalvaan`},{name:'description',content:description},{property:'og:title',content:`${title} | Paalvaan`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]});
/* ---------- Farm tools: herd reminders and milk rate (illustrative schedules, confirm with a local vet) ---------- */
export type Herd={id:string;name:string;tag:string;kind:string;sex:string;born:string;fmd:string;bruc:boolean;deworm:string;hs:string};
export type MilkEntry={id:string;date:string;session:string;litres:number;fat:number;snf:number;amount:number};
const DAY=86400000;
export const schedule={fmdDays:183,dewormDays:120,hsDays:365,brucFromMonths:4,brucToMonths:8};
export type Due={id:string;animal:string;task:string;due:number;note:string};
export function dues(herd:Herd[],now:number):Due[]{
  const out:Due[]=[];
  for(const h of herd){
    const name=h.name||h.tag||h.kind;
    const next=(last:string,days:number)=>{const t=Date.parse(last);return Number.isFinite(t)?t+days*DAY:now;};
    out.push({id:h.id+'-fmd',animal:name,task:'FMD vaccine',due:next(h.fmd,schedule.fmdDays),note:h.fmd?`Last given ${h.fmd}`:'No date recorded'});
    out.push({id:h.id+'-dw',animal:name,task:'Deworming',due:next(h.deworm,schedule.dewormDays),note:h.deworm?`Last given ${h.deworm}`:'No date recorded'});
    out.push({id:h.id+'-hs',animal:name,task:'HS vaccine (before monsoon)',due:next(h.hs,schedule.hsDays),note:h.hs?`Last given ${h.hs}`:'No date recorded'});
    if(h.sex==='Female'&&!h.bruc){
      const born=Date.parse(h.born);
      if(Number.isFinite(born)){
        const from=born+schedule.brucFromMonths*30.4*DAY,to=born+schedule.brucToMonths*30.4*DAY;
        if(now<from)out.push({id:h.id+'-br',animal:name,task:'Brucellosis vaccine (female calf)',due:from,note:'One dose between 4 and 8 months of age'});
        else if(now<=to)out.push({id:h.id+'-br',animal:name,task:'Brucellosis vaccine (female calf)',due:now,note:'Window open until 8 months of age'});
        else out.push({id:h.id+'-br',animal:name,task:'Brucellosis vaccine (female calf)',due:to,note:'Past the 8 month window. Ask your vet'});
      }
    }
  }
  return out.sort((a,b)=>a.due-b.due);
}
export function dueLabel(due:number,now:number){const d=Math.ceil((due-now)/DAY);return d<0?{text:`${-d} days late`,tone:'late'}:d===0?{text:'Due today',tone:'soon'}:d<=14?{text:`In ${d} days`,tone:'soon'}:{text:`In ${d} days`,tone:'ok'};}
/** Milk is paid on fat and SNF content. Rates are rupees per kg of fat and per kg of SNF. 1 litre of milk weighs about 1.03 kg. */
export function milkAmount(litres:number,fat:number,snf:number,fatRate:number,snfRate:number){return litres*1.03*(fat*fatRate+snf*snfRate)/100;}
export const defaultRates={fat:550,snf:165};
