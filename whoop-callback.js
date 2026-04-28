<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover"/>
  <meta name="theme-color" content="#07070F"/>
  <meta name="apple-mobile-web-app-capable" content="yes"/>
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>
  <meta name="apple-mobile-web-app-title" content="SoloGym"/>
  <title>SoloGym</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Orbitron:wght@700;900&family=Share+Tech+Mono&display=swap" rel="stylesheet"/>
  <style>*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}html,body,#root{height:100%;background:#07070F;}</style>
</head>
<body>
<div id="root"></div>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.2/babel.min.js"></script>
<script type="text/babel" data-presets="react">
const {useState,useEffect,useRef} = React;

// ── RPG ──────────────────────────────────────────────────────────────────────
const RANKS=["E","D","C","B","A","S","National"];
const RC={E:"#9CA3AF",D:"#34D399",C:"#60A5FA",B:"#A78BFA",A:"#F472B6",S:"#FBBF24",National:"#FF4D4D"};
const RANK_THR=[0,500,1200,2500,4500,7500,12000];
const XP_EX=45,XP_WO=250,XP_DAILY=150,LVL_XP=500;
const SC={STR:"#60A5FA",VIT:"#34D399",AGI:"#F472B6",END:"#FBBF24"};
function getRank(xp){let r=0;for(let i=RANK_THR.length-1;i>=0;i--){if(xp>=RANK_THR[i]){r=i;break;}}return RANKS[r];}
function getLevel(xp){return Math.floor(xp/LVL_XP)+1;}
function getLvPct(xp){return((xp%LVL_XP)/LVL_XP)*100;}
function getNextXP(xp){return LVL_XP-(xp%LVL_XP);}
function pad(n){return String(n).padStart(2,"0");}
function fmtTime(s){return `${pad(Math.floor(s/60))}:${pad(s%60)}`;}
const WDAYS=["SUN","MON","TUE","WED","THU","FRI","SAT"];
function todayStr(){return new Date().toDateString();}
function questGroup(n){const s=n.toLowerCase();if(s.includes("push"))return"Push";if(s.includes("pull"))return"Pull";if(s.includes("leg"))return"Legs";return"Other";}

// ── Skills ────────────────────────────────────────────────────────────────────
const SKILLS=[
  {name:"Iron Body",stat:"STR",threshold:20,icon:"⚔️",desc:"Your strikes land with unnatural force."},
  {name:"Monarch's Might",stat:"STR",threshold:40,icon:"👑",desc:"The strength of a shadow sovereign flows through you."},
  {name:"Shadow Step",stat:"AGI",threshold:20,icon:"💨",desc:"You move faster than the eye can follow."},
  {name:"Flash",stat:"AGI",threshold:40,icon:"⚡",desc:"A blur. Gone before they could react."},
  {name:"Enduring Spirit",stat:"VIT",threshold:20,icon:"🛡️",desc:"Pain is a language you no longer speak."},
  {name:"Indomitable Will",stat:"VIT",threshold:40,icon:"💎",desc:"You cannot be broken. You will not stop."},
  {name:"Steelborn",stat:"END",threshold:20,icon:"🔩",desc:"Fatigue is a distant memory."},
  {name:"Absolute Defense",stat:"END",threshold:40,icon:"🏰",desc:"Nothing gets through. Nothing ever will."},
];

// ── Equipment ─────────────────────────────────────────────────────────────────
const EQUIPMENT=[
  {id:"gauntlets",name:"Shadow Gauntlets",slot:"Hands",icon:"🥊",desc:"Forged from shadow essence.",unlock:{type:"stat",stat:"STR",val:25}},
  {id:"crown",name:"Monarch's Crown",slot:"Head",icon:"👑",desc:"Only one who transcended rank may wear this.",unlock:{type:"rank",rank:"S"}},
  {id:"cloak",name:"Shadow Cloak",slot:"Body",icon:"🌑",desc:"Woven from darkness. AGI unmatched.",unlock:{type:"stat",stat:"AGI",val:25}},
  {id:"greaves",name:"Iron Greaves",slot:"Legs",icon:"⚙️",desc:"Nothing slows you. END beyond limit.",unlock:{type:"stat",stat:"END",val:25}},
  {id:"fang",name:"Beru's Fang",slot:"Weapon",icon:"🦷",desc:"The Ant King's power flows through you.",unlock:{type:"quests",val:20}},
];

// ── Titles ────────────────────────────────────────────────────────────────────
const ALL_TITLES=[
  {id:"awakened",name:"Awakened One",desc:"Complete your first quest",icon:"🌅",unlock:{type:"quests",val:1}},
  {id:"iron",name:"Iron Hunter",desc:"Complete 10 quests",icon:"⚔️",unlock:{type:"quests",val:10}},
  {id:"monarch",name:"Shadow Monarch",desc:"Complete 25 quests",icon:"👑",unlock:{type:"quests",val:25}},
  {id:"undying",name:"Undying",desc:"7-day streak",icon:"💀",unlock:{type:"streak",val:7}},
  {id:"relentless",name:"Relentless",desc:"30-day streak",icon:"🔥",unlock:{type:"streak",val:30}},
  {id:"record",name:"Record Breaker",desc:"Set 5 personal records",icon:"★",unlock:{type:"prs",val:5}},
  {id:"apex",name:"Apex Hunter",desc:"All stats 30+",icon:"⚡",unlock:{type:"allstats",val:30}},
  {id:"srank",name:"S-Rank Hunter",desc:"Reach S rank",icon:"💎",unlock:{type:"rank",rank:"S"}},
  {id:"national",name:"National Level",desc:"Reach National Level",icon:"🌑",unlock:{type:"rank",rank:"National"}},
];

// ── Boss Raids ────────────────────────────────────────────────────────────────
const BOSSES=[
  {id:"cerberus",name:"Cerberus",icon:"🐺",maxHp:500,rank:"B",reward:"Shadow Fang",desc:"The three-headed guardian awakens."},
  {id:"dragon",name:"Iron Dragon",icon:"🐉",maxHp:1000,rank:"A",reward:"Dragon's Will",desc:"Ancient iron breathes fire once more."},
  {id:"shadow",name:"Shadow Monarch",icon:"💀",maxHp:2000,rank:"S",reward:"Monarch's Seal",desc:"Face yourself at absolute peak power."},
];

// ── Daily Quests ──────────────────────────────────────────────────────────────
const DAILY_Q=[
  {name:"Dawn Training",desc:"100 push-ups (any form, any rest)",icon:"💪",xp:XP_DAILY},
  {name:"Endurance Run",desc:"Walk or run 3km",icon:"🏃",xp:XP_DAILY},
  {name:"Iron Core",desc:"Hold a plank for 5 total minutes",icon:"🧱",xp:XP_DAILY},
  {name:"Leg Conditioning",desc:"200 bodyweight squats throughout the day",icon:"🦵",xp:XP_DAILY},
  {name:"Mobility Work",desc:"15 minutes of stretching or yoga",icon:"🧘",xp:100},
  {name:"Shadow Steps",desc:"Reach 10,000 steps today",icon:"👣",xp:200},
  {name:"Hydration Quest",desc:"Drink 3L of water today",icon:"💧",xp:100},
];
function getDailyQuest(){const d=new Date(),s=new Date(d.getFullYear(),0,0);return DAILY_Q[Math.floor((d-s)/86400000)%DAILY_Q.length];}

// ── Shadow Army ───────────────────────────────────────────────────────────────
const S_NAMES=["Igris","Tusk","Iron","Tank","Beru","Greed","Kaiser","Jima","Fang King","Archon","Void","Dusk","Crimson","Frost","Phantom","Elder","Wraith","Shade","Revenant","Sovereign"];
const S_ICONS=["⚔️","🗡️","🛡️","🏹","👁️","⛓️","💀","🌑","🔮","🩸","🦇","⚡","🔥","🌊","🌪️"];
function sName(i){return S_NAMES[i%S_NAMES.length];}
function sIcon(i){return S_ICONS[i%S_ICONS.length];}
function sigilPath(idx){
  const pts=[];const n=5+((idx*3)%4);const seed=idx*1.7;
  for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2+seed;const r=i%2===0?26:13;pts.push([40+Math.cos(a)*r,40+Math.sin(a)*r]);}
  return pts.map((p,i)=>`${i===0?"M":"L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")+"Z";
}

// ── Exercises ─────────────────────────────────────────────────────────────────
const USER_EX=[
  {name:"Smith Machine Incline Press",group:"Push",inc:2.5,label:"stack",stat:"STR",hint:"Weight on the Smith machine"},
  {name:"Machine Chest Press",group:"Push",inc:2.5,label:"stack",stat:"STR",hint:"Stack weight on the machine"},
  {name:"Machine Shoulder Press",group:"Push",inc:2.5,label:"stack",stat:"STR",hint:"Stack weight on the machine"},
  {name:"Lateral Shoulder Raise",group:"Push",inc:1.25,label:"each",stat:"AGI",hint:"Weight per dumbbell"},
  {name:"Tricep Pulldown",group:"Push",inc:1.25,label:"stack",stat:"STR",hint:"Cable stack weight"},
  {name:"Lat Pulldown",group:"Pull",inc:2.5,label:"stack",stat:"STR",hint:"Stack weight"},
  {name:"Lat Pulldown Narrow Grip",group:"Pull",inc:2.5,label:"stack",stat:"STR",hint:"Stack weight"},
  {name:"Seated Row",group:"Pull",inc:2.5,label:"stack",stat:"STR",hint:"Cable stack weight"},
  {name:"Bicep Curl EZ Bar",group:"Pull",inc:1.25,label:"bar",stat:"AGI",hint:"Total bar + plates weight"},
  {name:"Hammer Curls",group:"Pull",inc:1.25,label:"each",stat:"AGI",hint:"Weight per dumbbell"},
  {name:"Leg Press",group:"Legs",inc:5,label:"plates",stat:"END",hint:"Total plate weight"},
  {name:"Seated Machine Leg Curl",group:"Legs",inc:2.5,label:"stack",stat:"AGI",hint:"Stack weight"},
  {name:"Leg Extensions",group:"Legs",inc:2.5,label:"stack",stat:"AGI",hint:"Stack weight"},
];
const EXTRA_POOL={
  Push:["Barbell Bench Press","Dumbbell Bench Press","Incline Dumbbell Press","Decline Bench Press","Cable Fly","Dumbbell Fly","Pec Deck","Weighted Dips","Overhead Press","Dumbbell Shoulder Press","Arnold Press","Lateral Raises","Cable Lateral Raise","Front Raises","Tricep Pushdown","Overhead Tricep Extension","Skull Crushers","Close Grip Bench Press"],
  Pull:["Pull-Ups","Chin-Ups","Barbell Row","Dumbbell Row","Chest-Supported Row","T-Bar Row","Straight Arm Pulldown","Face Pulls","Rear Delt Fly","Shrugs","Dumbbell Curl","Barbell Curl","EZ Bar Curl","Incline Dumbbell Curl","Preacher Curl","Cable Curl","Reverse Curl"],
  Legs:["Barbell Squat","Front Squat","Hack Squat","Bulgarian Split Squat","Single Leg Press","Walking Lunges","Step Ups","Romanian Deadlift","Sumo Deadlift","Hip Thrust","Glute Bridge","Leg Curl","Seated Leg Curl","Leg Extension","Standing Calf Raises","Seated Calf Raises"],
};
const POOL={Push:[...USER_EX.filter(e=>e.group==="Push").map(e=>e.name),...EXTRA_POOL.Push],Pull:[...USER_EX.filter(e=>e.group==="Pull").map(e=>e.name),...EXTRA_POOL.Pull],Legs:[...USER_EX.filter(e=>e.group==="Legs").map(e=>e.name),"Stairmaster",...EXTRA_POOL.Legs]};
const EX_STAT={...Object.fromEntries(USER_EX.map(e=>[e.name,e.stat])),Stairmaster:"VIT","Barbell Bench Press":"STR","Dumbbell Bench Press":"STR","Incline Dumbbell Press":"STR","Decline Bench Press":"STR","Cable Fly":"STR","Dumbbell Fly":"STR","Pec Deck":"STR","Weighted Dips":"STR","Overhead Press":"STR","Dumbbell Shoulder Press":"STR","Arnold Press":"STR","Lateral Raises":"AGI","Cable Lateral Raise":"AGI","Front Raises":"AGI","Tricep Pushdown":"STR","Overhead Tricep Extension":"STR","Skull Crushers":"STR","Close Grip Bench Press":"STR","Pull-Ups":"STR","Chin-Ups":"STR","Barbell Row":"STR","Dumbbell Row":"STR","Chest-Supported Row":"STR","T-Bar Row":"STR","Straight Arm Pulldown":"STR","Face Pulls":"VIT","Rear Delt Fly":"VIT","Shrugs":"STR","Dumbbell Curl":"AGI","Barbell Curl":"AGI","EZ Bar Curl":"AGI","Incline Dumbbell Curl":"AGI","Preacher Curl":"AGI","Cable Curl":"AGI","Reverse Curl":"AGI","Barbell Squat":"STR","Front Squat":"STR","Hack Squat":"STR","Bulgarian Split Squat":"STR","Single Leg Press":"END","Walking Lunges":"AGI","Step Ups":"AGI","Romanian Deadlift":"STR","Sumo Deadlift":"STR","Hip Thrust":"STR","Glute Bridge":"VIT","Leg Curl":"AGI","Seated Leg Curl":"AGI","Leg Extension":"AGI","Standing Calf Raises":"VIT","Seated Calf Raises":"VIT","Hammer Curl":"AGI"};

function calcWeight(exName,uw,week,isHyper,unit,qStats,qId){
  if(!uw||exName==="Stairmaster")return null;
  const base=parseFloat(uw[exName]);if(!base)return null;
  const meta=USER_EX.find(e=>e.name===exName);
  const inc=meta?meta.inc:2.5,label=meta?meta.label:"",u=unit==="lbs"?"lbs":"kg";
  const scaled=isHyper?Math.round(base*.72/2.5)*2.5:base;
  const qs=qStats&&qId?qStats[qId]:null;
  let sm=1;if(qs&&qs.sessions>=2){if(qs.avgC<.75)sm=.93;else if(qs.avgC>=1)sm=1.025;}
  const final=Math.round((scaled+(week-1)*inc)*sm/2.5)*2.5;
  return{display:`${final}${u}`,label,next:`→ ${final+inc}${u} wk${week+1}${sm<1?" ↓":sm>1?" ↑":""}`};
}

const INIT_QUESTS=[
  {id:1,name:"Push — Strength",rank:"D",tag:"Chest · Shoulders · Triceps",hyper:false,exercises:[{name:"Smith Machine Incline Press",sets:4,reps:"6–8",rest:120,stat:"STR"},{name:"Machine Chest Press",sets:3,reps:"8–10",rest:90,stat:"STR"},{name:"Machine Shoulder Press",sets:3,reps:"8–10",rest:90,stat:"STR"},{name:"Lateral Shoulder Raise",sets:3,reps:"12–15",rest:60,stat:"AGI"},{name:"Tricep Pulldown",sets:3,reps:"10–12",rest:60,stat:"STR"}]},
  {id:2,name:"Push — Hypertrophy",rank:"A",tag:"High Volume · Chest · Shoulders · Triceps",hyper:true,exercises:[{name:"Machine Chest Press",sets:4,reps:"10–12",rest:90,stat:"STR"},{name:"Smith Machine Incline Press",sets:4,reps:"12–15",rest:75,stat:"STR"},{name:"Machine Shoulder Press",sets:3,reps:"10–12",rest:75,stat:"STR"},{name:"Lateral Shoulder Raise",sets:4,reps:"15–20",rest:45,stat:"AGI"},{name:"Tricep Pulldown",sets:4,reps:"12–15",rest:60,stat:"STR"}]},
  {id:3,name:"Pull — Strength",rank:"D",tag:"Back · Biceps",hyper:false,exercises:[{name:"Lat Pulldown",sets:4,reps:"6–8",rest:120,stat:"STR"},{name:"Lat Pulldown Narrow Grip",sets:3,reps:"8–10",rest:90,stat:"STR"},{name:"Seated Row",sets:4,reps:"6–8",rest:120,stat:"STR"},{name:"Bicep Curl EZ Bar",sets:3,reps:"10–12",rest:60,stat:"AGI"},{name:"Hammer Curls",sets:3,reps:"10–12",rest:60,stat:"AGI"}]},
  {id:4,name:"Pull — Hypertrophy",rank:"A",tag:"High Volume · Back · Biceps",hyper:true,exercises:[{name:"Lat Pulldown",sets:4,reps:"10–15",rest:75,stat:"STR"},{name:"Lat Pulldown Narrow Grip",sets:4,reps:"12–15",rest:60,stat:"STR"},{name:"Seated Row",sets:4,reps:"10–15",rest:75,stat:"STR"},{name:"Bicep Curl EZ Bar",sets:4,reps:"12–15",rest:60,stat:"AGI"},{name:"Hammer Curls",sets:3,reps:"12–15",rest:45,stat:"AGI"}]},
  {id:5,name:"Legs — Strength",rank:"D",tag:"Quads · Hamstrings · Cardio",hyper:false,exercises:[{name:"Leg Press",sets:4,reps:"8–10",rest:120,stat:"END"},{name:"Seated Machine Leg Curl",sets:3,reps:"10–12",rest:90,stat:"AGI"},{name:"Leg Extensions",sets:3,reps:"10–12",rest:75,stat:"AGI"},{name:"Stairmaster",sets:1,reps:"20 min",rest:0,stat:"VIT"}]},
  {id:6,name:"Legs — Hypertrophy",rank:"S",tag:"High Volume · Quads · Hamstrings · Cardio",hyper:true,exercises:[{name:"Leg Press",sets:5,reps:"12–15",rest:90,stat:"END"},{name:"Seated Machine Leg Curl",sets:4,reps:"12–15",rest:75,stat:"AGI"},{name:"Leg Extensions",sets:4,reps:"15–20",rest:60,stat:"AGI"},{name:"Stairmaster",sets:1,reps:"25 min",rest:0,stat:"VIT"}]},
];

const NAV=[{id:"status",label:"Status",icon:"⚡"},{id:"quests",label:"Quests",icon:"⚔️"},{id:"log",label:"Log",icon:"📜"},{id:"body",label:"Body",icon:"📊"},{id:"recovery",label:"Rest",icon:"🔮"}];
const PRESETS=[{label:"30s",val:30},{label:"45s",val:45},{label:"60s",val:60},{label:"90s",val:90},{label:"2m",val:120},{label:"3m",val:180}];

// ── Hunter Classes (based on stat distribution) ───────────────────────────────
const HUNTER_CLASSES=[
  {id:"berserker",name:"Berserker",icon:"⚔️",color:"#60A5FA",desc:"Dominant physical force. Power above all.",condition:s=>s.STR>=Math.max(s.VIT,s.AGI,s.END)+5},
  {id:"assassin",name:"Shadow Assassin",icon:"💨",color:"#F472B6",desc:"Speed and precision. Strike before they react.",condition:s=>s.AGI>=Math.max(s.STR,s.VIT,s.END)+5},
  {id:"guardian",name:"Iron Guardian",icon:"🛡️",color:"#34D399",desc:"Unbreakable vitality. Pain is irrelevant.",condition:s=>s.VIT>=Math.max(s.STR,s.AGI,s.END)+5},
  {id:"endurance",name:"Eternal Runner",icon:"🔩",color:"#FBBF24",desc:"Outlasts everyone. The last one standing.",condition:s=>s.END>=Math.max(s.STR,s.VIT,s.AGI)+5},
  {id:"monarch",name:"Shadow Monarch",icon:"👑",color:"#A78BFA",desc:"All attributes in perfect balance. True sovereign.",condition:s=>{const v=Object.values(s);const avg=v.reduce((a,b)=>a+b,0)/v.length;return v.every(x=>Math.abs(x-avg)<=4);}},
  {id:"hunter",name:"Hunter",icon:"🗡️",color:"#9CA3AF",desc:"Still finding your path. Keep training.",condition:()=>true},
];
function getHunterClass(stats){return HUNTER_CLASSES.find(c=>c.condition(stats))||HUNTER_CLASSES[HUNTER_CLASSES.length-1];}

// ── Dungeon Gates (48hr limited quests) ───────────────────────────────────────
const GATE_POOL=[
  {name:"Gate: Burning Summit",tag:"Endurance · Full Body",rank:"A",xpBonus:200,exercises:[{name:"Barbell Squat",sets:5,reps:"5",rest:120,stat:"STR"},{name:"Barbell Bench Press",sets:5,reps:"5",rest:120,stat:"STR"},{name:"Pull-Ups",sets:5,reps:"max",rest:90,stat:"STR"},{name:"Stairmaster",sets:1,reps:"30 min",rest:0,stat:"VIT"}]},
  {name:"Gate: Shadow Abyss",tag:"Hypertrophy · Push & Pull",rank:"S",xpBonus:350,exercises:[{name:"Machine Chest Press",sets:6,reps:"12–15",rest:60,stat:"STR"},{name:"Lat Pulldown",sets:6,reps:"12–15",rest:60,stat:"STR"},{name:"Lateral Shoulder Raise",sets:5,reps:"20",rest:45,stat:"AGI"},{name:"Bicep Curl EZ Bar",sets:5,reps:"15",rest:45,stat:"AGI"},{name:"Tricep Pulldown",sets:5,reps:"15",rest:45,stat:"STR"}]},
  {name:"Gate: Iron Dungeon",tag:"Strength · Legs",rank:"B",xpBonus:150,exercises:[{name:"Leg Press",sets:6,reps:"6–8",rest:180,stat:"END"},{name:"Seated Machine Leg Curl",sets:5,reps:"8–10",rest:120,stat:"AGI"},{name:"Leg Extensions",sets:5,reps:"10–12",rest:90,stat:"AGI"}]},
  {name:"Gate: Crimson Trial",tag:"Peak Output · Full Body",rank:"S",xpBonus:400,exercises:[{name:"Smith Machine Incline Press",sets:5,reps:"6",rest:120,stat:"STR"},{name:"Seated Row",sets:5,reps:"6",rest:120,stat:"STR"},{name:"Leg Press",sets:5,reps:"8",rest:120,stat:"END"},{name:"Hammer Curls",sets:4,reps:"10",rest:60,stat:"AGI"},{name:"Stairmaster",sets:1,reps:"20 min",rest:0,stat:"VIT"}]},
];
function getDungeonGate(){
  const now=new Date();
  // New gate every Monday and Thursday — 48hr windows
  const dayOfWeek=now.getDay();
  const weekNum=Math.floor(now.getTime()/(7*24*3600000));
  const gateIdx=(weekNum*2+(dayOfWeek>=4?1:0))%GATE_POOL.length;
  const isActive=dayOfWeek===1||dayOfWeek===4||(dayOfWeek===2&&now.getHours()<24)||(dayOfWeek===5&&now.getHours()<24);
  // Time remaining
  let hoursLeft=0;
  if(dayOfWeek===1||dayOfWeek===4){hoursLeft=48-now.getHours();}
  else if(dayOfWeek===2&&now.getHours()<24){hoursLeft=24-now.getHours();}
  else if(dayOfWeek===5&&now.getHours()<24){hoursLeft=24-now.getHours();}
  return{...GATE_POOL[gateIdx],isActive,hoursLeft:Math.max(0,hoursLeft),gateId:`gate-${gateIdx}-${weekNum}`};
}

// ── Penalty Quest ─────────────────────────────────────────────────────────────
const PENALTY_QUEST={
  name:"Penalty — System Punishment",rank:"E",tag:"The System does not forgive weakness.",hyper:false,
  exercises:[
    {name:"Push-Ups",sets:3,reps:"30",rest:60,stat:"STR"},
    {name:"Bodyweight Squats",sets:3,reps:"50",rest:60,stat:"END"},
    {name:"Plank Hold",sets:3,reps:"60s",rest:45,stat:"VIT"},
    {name:"Burpees",sets:3,reps:"20",rest:90,stat:"AGI"},
  ],
};

// ── Sound effects via Web Audio API ──────────────────────────────────────────
function createSound(){
  try{return new(window.AudioContext||window.webkitAudioContext)();}catch{return null;}
}
const audioCtx={current:null};
function playSound(type){
  try{
    if(!audioCtx.current)audioCtx.current=createSound();
    const ctx=audioCtx.current;if(!ctx)return;
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.connect(gain);gain.connect(ctx.destination);
    if(type==="check"){osc.frequency.setValueAtTime(880,ctx.currentTime);gain.gain.setValueAtTime(.15,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.12);osc.start();osc.stop(ctx.currentTime+.12);}
    else if(type==="pr"){
      const o2=ctx.createOscillator(),g2=ctx.createGain();o2.connect(g2);g2.connect(ctx.destination);
      osc.frequency.setValueAtTime(660,ctx.currentTime);o2.frequency.setValueAtTime(990,ctx.currentTime+.1);
      gain.gain.setValueAtTime(.2,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.2);
      g2.gain.setValueAtTime(.2,ctx.currentTime+.1);g2.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.3);
      osc.start();osc.stop(ctx.currentTime+.2);o2.start(ctx.currentTime+.1);o2.stop(ctx.currentTime+.3);
    }
    else if(type==="complete"){
      [0,.12,.24].forEach((t,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.frequency.setValueAtTime([440,550,660][i],ctx.currentTime+t);g.gain.setValueAtTime(.18,ctx.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+t+.18);o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+.18);});
    }
    else if(type==="notif"){osc.type="sine";osc.frequency.setValueAtTime(440,ctx.currentTime);osc.frequency.setValueAtTime(520,ctx.currentTime+.08);gain.gain.setValueAtTime(.12,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);osc.start();osc.stop(ctx.currentTime+.25);}
    else if(type==="levelup"){[0,.1,.2,.35].forEach((t,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.connect(g);g.connect(ctx.destination);o.frequency.setValueAtTime([330,440,550,880][i],ctx.currentTime+t);g.gain.setValueAtTime(.2,ctx.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+t+.25);o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+.25);});}
    else if(type==="gate"){osc.type="sawtooth";osc.frequency.setValueAtTime(80,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(40,ctx.currentTime+.6);gain.gain.setValueAtTime(.3,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.6);osc.start();osc.stop(ctx.currentTime+.6);}
  }catch(e){/* audio blocked */}
}
function haptic(pattern){try{navigator.vibrate&&navigator.vibrate(pattern);}catch{}}


function usePersist(key,def){
  const [v,sv]=useState(()=>{try{const s=localStorage.getItem(key);return s!=null?JSON.parse(s):(typeof def==="function"?def():def);}catch{return typeof def==="function"?def():def;}});
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(v));}catch{};},[v]);
  return [v,sv];
}

const css=`
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
body{font-family:'Rajdhani',sans-serif;background:#07070F;color:#E8EEFF;-webkit-font-smoothing:antialiased;}
.app{max-width:430px;min-height:100dvh;margin:0 auto;display:flex;flex-direction:column;background:#07070F;position:relative;overflow:hidden;}
.app::before{content:'';position:fixed;inset:0;max-width:430px;left:50%;transform:translateX(-50%);background-image:linear-gradient(rgba(61,139,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(61,139,255,.04) 1px,transparent 1px);background-size:40px 40px;pointer-events:none;z-index:0;}
.stars{position:fixed;inset:0;max-width:430px;left:50%;transform:translateX(-50%);pointer-events:none;z-index:0;overflow:hidden;}
.star{position:absolute;width:2px;height:2px;background:#3D8BFF;border-radius:50%;animation:twinkle var(--dur,3s) ease-in-out infinite var(--delay,0s);opacity:0;}
@keyframes twinkle{0%,100%{opacity:0;}50%{opacity:var(--op,.6);}}
.hdr{position:relative;z-index:10;padding:48px 20px 14px;border-bottom:1px solid rgba(61,139,255,.2);background:linear-gradient(180deg,rgba(7,7,15,.97) 0%,rgba(7,7,15,.85) 100%);backdrop-filter:blur(8px);}
.sys-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(61,139,255,.1);border:1px solid rgba(61,139,255,.5);border-radius:4px;padding:3px 10px;font-family:'Share Tech Mono',monospace;font-size:10px;color:#3D8BFF;letter-spacing:.12em;text-transform:uppercase;margin-bottom:8px;animation:pb 2s ease-in-out infinite;}
@keyframes pb{0%,100%{border-color:rgba(61,139,255,.3);}50%{border-color:rgba(61,139,255,.9);}}
.sys-badge::before{content:'';width:6px;height:6px;background:#3D8BFF;border-radius:50%;animation:blink 1.5s ease-in-out infinite;}
@keyframes blink{0%,100%{opacity:1;}50%{opacity:.2;}}
.hdr-title{font-family:'Orbitron',sans-serif;font-size:19px;font-weight:700;letter-spacing:.06em;text-shadow:0 0 20px rgba(61,139,255,.5);}
.hdr-title .ac{color:#3D8BFF;}
.scroll{flex:1;overflow-y:auto;padding:14px 14px 110px;position:relative;z-index:10;scrollbar-width:none;}
.scroll::-webkit-scrollbar{display:none;}
.nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:rgba(7,7,15,.97);backdrop-filter:blur(16px);border-top:1px solid rgba(61,139,255,.2);display:flex;padding:8px 0 18px;z-index:100;}
.nav::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,#3D8BFF,transparent);animation:nl 3s ease-in-out infinite;}
@keyframes nl{0%,100%{opacity:.3;}50%{opacity:1;}}
.nav-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:none;cursor:pointer;padding:5px 0;}
.nav-icon{font-size:16px;}
.nav-lbl{font-size:8px;letter-spacing:.08em;font-weight:600;color:#4A5070;font-family:'Rajdhani',sans-serif;text-transform:uppercase;}
.nav-btn.active .nav-lbl{color:#3D8BFF;text-shadow:0 0 8px rgba(61,139,255,.6);}
.ndot{width:3px;height:3px;background:#3D8BFF;border-radius:50%;box-shadow:0 0 6px #3D8BFF;margin:0 auto;}
.panel{background:rgba(13,13,26,.88);border:1px solid rgba(61,139,255,.2);border-radius:4px;margin-bottom:10px;position:relative;backdrop-filter:blur(8px);}
.panel::before{content:'';position:absolute;top:-1px;left:-1px;width:10px;height:10px;border-top:2px solid #3D8BFF;border-left:2px solid #3D8BFF;pointer-events:none;}
.panel::after{content:'';position:absolute;bottom:-1px;right:-1px;width:10px;height:10px;border-bottom:2px solid #3D8BFF;border-right:2px solid #3D8BFF;pointer-events:none;}
.pi{padding:14px 16px;}
.ptitle{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#3D8BFF;margin-bottom:12px;display:flex;align-items:center;gap:8px;}
.ptitle::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(61,139,255,.3),transparent);}
.rbadge{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:3px;font-family:'Orbitron',sans-serif;font-size:12px;font-weight:900;border:1px solid currentColor;flex-shrink:0;}
.xpbg{background:rgba(255,255,255,.05);border-radius:2px;height:6px;overflow:hidden;}
.xpfill{height:100%;border-radius:2px;background:linear-gradient(90deg,#3D8BFF,#60EFFF);box-shadow:0 0 8px rgba(61,139,255,.5);transition:width .6s cubic-bezier(.4,0,.2,1);}
.sbg{background:rgba(255,255,255,.05);border-radius:2px;height:6px;overflow:hidden;}
.sfill{height:100%;border-radius:2px;transition:width 1s cubic-bezier(.4,0,.2,1);position:relative;}
.sfill::after{content:'';position:absolute;top:0;right:0;width:14px;height:100%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.7));filter:blur(2px);animation:shine 2.5s ease-in-out infinite;}
@keyframes shine{0%,100%{opacity:0;}50%{opacity:1;}}
.exrow{display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.04);cursor:pointer;}
.exrow:last-child{border-bottom:none;}
.excheck{width:22px;height:22px;border-radius:3px;border:1px solid #4A5070;background:transparent;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:11px;font-family:'Orbitron',sans-serif;font-weight:900;margin-top:2px;transition:all .2s;}
.excheck.done{background:#3D8BFF;border-color:#3D8BFF;box-shadow:0 0 10px rgba(61,139,255,.5);color:white;}
.exname{font-size:14px;font-weight:600;line-height:1.2;}
.exname.done{color:#4A5070;text-decoration:line-through;}
.exdetail{font-size:11px;color:#4A5070;font-family:'Share Tech Mono',monospace;margin-top:1px;}
.exw{font-family:'Share Tech Mono',monospace;font-size:12px;color:#3D8BFF;font-weight:600;white-space:nowrap;text-align:right;}
.exwn{font-family:'Share Tech Mono',monospace;font-size:9px;color:#4A5070;margin-top:1px;text-align:right;}
.exwlbl{font-family:'Share Tech Mono',monospace;font-size:8px;color:#4A5070;text-align:right;}
.stat-pill{font-family:'Share Tech Mono',monospace;font-size:9px;padding:2px 5px;border-radius:3px;border:1px solid;letter-spacing:.06em;flex-shrink:0;margin-top:3px;}
.tbtn{font-size:13px;background:none;border:none;cursor:pointer;opacity:.4;transition:opacity .15s;padding:2px;flex-shrink:0;margin-top:3px;}
.tbtn:hover{opacity:1;}
.rmbtn{width:20px;height:20px;border-radius:50%;background:rgba(255,77,109,.15);border:1px solid rgba(255,77,109,.4);color:#FF4D6D;font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:3px;transition:all .15s;}
.set-section{padding:6px 0 4px;border-top:1px solid rgba(61,139,255,.1);margin-top:4px;}
.set-row{display:flex;align-items:center;gap:6px;padding:4px 0;}
.set-num{font-family:'Share Tech Mono',monospace;font-size:9px;color:#4A5070;width:34px;flex-shrink:0;}
.sinp{width:56px;background:rgba(7,7,15,.8);border:1px solid rgba(61,139,255,.2);border-radius:3px;padding:5px 6px;font-family:'Share Tech Mono',monospace;font-size:13px;color:#E8EEFF;outline:none;text-align:center;}
.sinp:focus{border-color:#3D8BFF;}
.rinp{width:42px;background:rgba(7,7,15,.8);border:1px solid rgba(61,139,255,.2);border-radius:3px;padding:5px 4px;font-family:'Share Tech Mono',monospace;font-size:12px;color:#E8EEFF;outline:none;text-align:center;}
.sx{font-family:'Share Tech Mono',monospace;font-size:11px;color:#4A5070;}
.sdone{width:26px;height:26px;border-radius:3px;border:1px solid #4A5070;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:11px;font-family:'Orbitron',sans-serif;font-weight:900;transition:all .2s;color:#4A5070;flex-shrink:0;}
.sdone.done{background:#3D8BFF;border-color:#3D8BFF;color:white;box-shadow:0 0 8px rgba(61,139,255,.5);}
.sdone.pr{background:#F5A623;border-color:#F5A623;color:#07070F;box-shadow:0 0 10px rgba(245,166,35,.6);}
.pr-star{font-size:9px;color:#F5A623;font-family:'Share Tech Mono',monospace;margin-left:2px;flex-shrink:0;}
.qcard{background:rgba(13,13,26,.88);border:1px solid rgba(61,139,255,.2);border-radius:4px;padding:14px;margin-bottom:10px;position:relative;transition:all .2s;overflow:visible;}
.qcard:not(.editing):hover{transform:translateY(-2px);}
.qcard.active-q{background:rgba(61,139,255,.07);}
.qname{font-family:'Orbitron',sans-serif;font-size:13px;font-weight:700;letter-spacing:.04em;}
.qtag{font-size:11px;color:#4A5070;margin-top:2px;font-family:'Share Tech Mono',monospace;}
.qex{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-family:'Share Tech Mono',monospace;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.03);}
.qex:last-child{border-bottom:none;}
.qex-w{color:#3D8BFF;font-size:11px;}
.qex-s{color:#4A5070;}
.boss-card{background:linear-gradient(135deg,rgba(255,77,109,.08),rgba(155,92,246,.05));border:1px solid rgba(255,77,109,.4);border-radius:4px;padding:14px;margin-bottom:12px;position:relative;}
.boss-card::before{content:'';position:absolute;top:-1px;left:-1px;width:10px;height:10px;border-top:2px solid #FF4D6D;border-left:2px solid #FF4D6D;}
.boss-card::after{content:'';position:absolute;bottom:-1px;right:-1px;width:10px;height:10px;border-bottom:2px solid #FF4D6D;border-right:2px solid #FF4D6D;}
.boss-hp-bg{background:rgba(255,255,255,.05);border-radius:2px;height:10px;overflow:hidden;margin:10px 0;}
.boss-hp-fill{height:100%;border-radius:2px;background:linear-gradient(90deg,#FF4D6D,#FF8C69);box-shadow:0 0 10px rgba(255,77,109,.5);transition:width .8s cubic-bezier(.4,0,.2,1);}
.btn{background:linear-gradient(135deg,#3D8BFF,#1a5fd6);color:white;border:none;border-radius:3px;padding:10px 18px;font-family:'Rajdhani',sans-serif;font-size:13px;font-weight:700;cursor:pointer;letter-spacing:.1em;text-transform:uppercase;transition:all .15s;box-shadow:0 0 12px rgba(61,139,255,.3);}
.btn:hover{opacity:.9;box-shadow:0 0 20px rgba(61,139,255,.5);transform:translateY(-1px);}
.btn:active{transform:translateY(0);}
.btn:disabled{opacity:.3;cursor:not-allowed;transform:none;}
.btn-g{background:transparent;color:#3D8BFF;border:1px solid rgba(61,139,255,.5);border-radius:3px;padding:8px 14px;font-family:'Rajdhani',sans-serif;font-size:12px;font-weight:600;cursor:pointer;letter-spacing:.08em;text-transform:uppercase;transition:all .15s;}
.btn-g:hover{background:rgba(61,139,255,.1);}
.btn-sm{padding:6px 10px;font-size:11px;}
.btn-red{background:linear-gradient(135deg,#FF4D6D,#c0392b);box-shadow:0 0 12px rgba(255,77,109,.3);}
.overlay{position:fixed;inset:0;background:rgba(0,0,0,.85);z-index:999;backdrop-filter:blur(4px);}
.notif{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(.8);width:306px;background:rgba(7,7,15,.99);border:1px solid #3D8BFF;border-radius:4px;z-index:1000;padding:24px 20px;text-align:center;box-shadow:0 0 60px rgba(61,139,255,.4);opacity:0;animation:ni .4s cubic-bezier(.34,1.56,.64,1) forwards;}
@keyframes ni{to{opacity:1;transform:translate(-50%,-50%) scale(1);}}
.n-lbl{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.2em;color:#3D8BFF;margin-bottom:12px;text-transform:uppercase;}
.n-title{font-family:'Orbitron',sans-serif;font-size:17px;font-weight:900;margin-bottom:8px;line-height:1.2;}
.n-desc{font-size:13px;color:#4A5070;margin-bottom:14px;line-height:1.6;font-family:'Share Tech Mono',monospace;white-space:pre-line;}
.n-rew{background:rgba(61,139,255,.08);border:1px solid rgba(61,139,255,.3);border-radius:3px;padding:8px;margin-bottom:16px;font-family:'Share Tech Mono',monospace;font-size:12px;color:#3D8BFF;}
@keyframes rank-in{0%{opacity:0;}10%{opacity:1;}85%{opacity:1;}100%{opacity:0;}}
@keyframes rank-pop{0%{transform:scale(2.5);opacity:0;}18%{transform:scale(1);opacity:1;}82%{transform:scale(1);opacity:1;}100%{transform:scale(.8);opacity:0;}}
@keyframes rank-border{0%,100%{opacity:.15;}50%{opacity:.7;}}
@keyframes pfly{0%{opacity:1;transform:translate(0,0) scale(1);}100%{opacity:0;transform:translate(var(--tx),var(--ty)) scale(0);}}
@keyframes sil-float{0%,100%{transform:translateY(0);}50%{transform:translateY(-5px);}}
@keyframes sil-aura{0%,100%{opacity:.2;}50%{opacity:.65;}}
.wrow{display:flex;align-items:center;justify-content:space-between;background:rgba(13,13,26,.88);border:1px solid rgba(61,139,255,.2);border-radius:4px;padding:10px 14px;margin-bottom:10px;}
.wbtn{background:rgba(61,139,255,.1);border:1px solid rgba(61,139,255,.4);border-radius:3px;color:#3D8BFF;font-family:'Orbitron',sans-serif;font-weight:700;font-size:16px;width:30px;height:30px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s;}
.wbtn:hover{background:rgba(61,139,255,.25);}
.wbtn:disabled{opacity:.25;cursor:not-allowed;}
.dq{background:rgba(13,13,26,.88);border:1px solid rgba(245,166,35,.35);border-radius:4px;padding:14px 16px;margin-bottom:10px;position:relative;}
.dq::before{content:'';position:absolute;top:-1px;left:-1px;width:10px;height:10px;border-top:2px solid #F5A623;border-left:2px solid #F5A623;}
.dq::after{content:'';position:absolute;bottom:-1px;right:-1px;width:10px;height:10px;border-bottom:2px solid #F5A623;border-right:2px solid #F5A623;}
.dq.dq-done{opacity:.5;}
.dq-title{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#F5A623;margin-bottom:10px;display:flex;align-items:center;gap:8px;}
.dq-title::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(245,166,35,.3),transparent);}
@keyframes warn-pulse{0%,100%{border-color:rgba(255,77,109,.25);}50%{border-color:rgba(255,77,109,.8);}}
.rest-warn{background:rgba(255,77,109,.06);border:1px solid rgba(255,77,109,.3);border-radius:4px;padding:12px 14px;margin-bottom:10px;animation:warn-pulse 2s ease-in-out infinite;}
.skill-chip{display:inline-flex;align-items:center;gap:5px;background:rgba(61,139,255,.08);border:1px solid rgba(61,139,255,.25);border-radius:100px;padding:4px 10px;font-family:'Share Tech Mono',monospace;font-size:10px;color:#3D8BFF;margin:3px 3px 0 0;cursor:pointer;transition:all .15s;}
.skill-chip:hover{background:rgba(61,139,255,.15);}
.skill-locked{background:rgba(255,255,255,.02);border-color:rgba(255,255,255,.07);color:#4A5070;}
.eq-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;}
.eq-slot{background:rgba(7,7,15,.6);border:1px dashed rgba(61,139,255,.2);border-radius:4px;padding:8px 10px;display:flex;align-items:center;gap:8px;cursor:pointer;transition:all .15s;}
.eq-slot.eq-on{border-style:solid;border-color:rgba(245,166,35,.5);background:rgba(245,166,35,.06);}
.eq-slot.eq-avail{border-style:solid;border-color:rgba(61,139,255,.35);}
.eq-slot.eq-locked{opacity:.32;cursor:default;}
.title-badge{display:inline-flex;align-items:center;gap:5px;background:rgba(245,166,35,.08);border:1px solid rgba(245,166,35,.3);border-radius:100px;padding:3px 10px;font-family:'Share Tech Mono',monospace;font-size:10px;color:#F5A623;cursor:pointer;}
.title-item{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.04);}
.title-item:last-child{border-bottom:none;}
.shadow-scroll{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;scrollbar-width:none;}
.shadow-scroll::-webkit-scrollbar{display:none;}
.shadow-card{flex-shrink:0;width:82px;background:rgba(13,13,26,.9);border:1px solid rgba(61,139,255,.2);border-radius:4px;padding:8px 6px;text-align:center;position:relative;}
.shadow-card::before{content:'';position:absolute;top:-1px;left:-1px;width:6px;height:6px;border-top:1px solid #3D8BFF;border-left:1px solid #3D8BFF;}
.vol-bg{background:rgba(255,255,255,.05);border-radius:2px;height:8px;overflow:hidden;flex:1;}
.vol-fill{height:100%;border-radius:2px;transition:width .8s cubic-bezier(.4,0,.2,1);}
.pr-row{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04);}
.pr-row:last-child{border-bottom:none;}
.toast{position:fixed;right:16px;background:rgba(61,139,255,.12);border:1px solid rgba(61,139,255,.6);border-radius:4px;padding:7px 12px;font-family:'Share Tech Mono',monospace;font-size:12px;color:#3D8BFF;z-index:200;animation:ta 2.5s ease-in-out forwards;pointer-events:none;}
@keyframes ta{0%{opacity:0;transform:translateX(20px);}12%{opacity:1;transform:translateX(0);}78%{opacity:1;}100%{opacity:0;}}
.lflash{position:fixed;inset:0;background:rgba(61,139,255,.18);z-index:998;animation:lfo .7s ease-out forwards;pointer-events:none;}
@keyframes lfo{to{opacity:0;}}
.streak-badge{display:inline-flex;align-items:center;gap:4px;background:rgba(245,166,35,.1);border:1px solid rgba(245,166,35,.35);border-radius:100px;padding:2px 10px;font-family:'Share Tech Mono',monospace;font-size:11px;color:#F5A623;}
.srow{display:flex;align-items:center;gap:8px;margin-bottom:10px;}
.slbl{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.08em;width:28px;flex-shrink:0;}
.sval{font-family:'Orbitron',sans-serif;font-size:12px;font-weight:700;width:34px;text-align:right;flex-shrink:0;}
.setup{position:fixed;inset:0;background:#07070F;z-index:500;overflow-y:auto;display:flex;flex-direction:column;max-width:430px;left:50%;transform:translateX(-50%);}
.sinner{padding:52px 20px 48px;flex:1;}
.s-group{font-family:'Share Tech Mono',monospace;font-size:9px;letter-spacing:.18em;color:#3D8BFF;text-transform:uppercase;padding:14px 0 8px;border-bottom:1px solid rgba(61,139,255,.15);margin-bottom:10px;}
.s-row{display:flex;align-items:center;gap:10px;margin-bottom:10px;}
.s-exname{flex:1;min-width:0;}
.s-exname-text{font-size:14px;font-weight:600;color:#E8EEFF;line-height:1.2;}
.s-exname-hint{font-family:'Share Tech Mono',monospace;font-size:10px;color:#4A5070;margin-top:2px;}
.s-input-wrap{display:flex;align-items:center;gap:4px;flex-shrink:0;}
.setupinput{width:72px;background:rgba(13,13,26,.9);border:1px solid rgba(61,139,255,.3);border-radius:4px;padding:9px 10px;font-family:'Share Tech Mono',monospace;font-size:15px;color:#E8EEFF;outline:none;text-align:center;transition:border-color .15s;}
.setupinput:focus{border-color:#3D8BFF;}
.s-unit-badge{font-family:'Share Tech Mono',monospace;font-size:10px;color:#4A5070;min-width:32px;}
.s-unit-row{display:flex;gap:8px;margin-bottom:24px;}
.s-unit{flex:1;padding:10px;background:rgba(13,13,26,.9);border:1px solid rgba(61,139,255,.3);border-radius:4px;font-family:'Orbitron',sans-serif;font-size:13px;font-weight:700;color:#4A5070;cursor:pointer;transition:all .15s;letter-spacing:.08em;}
.s-unit.sel{border-color:#3D8BFF;color:#3D8BFF;background:rgba(61,139,255,.1);}
.sheet{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:#0D0D1A;border-top:1px solid #3D8BFF;border-radius:16px 16px 0 0;z-index:600;padding:20px 18px 40px;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 -20px 60px rgba(61,139,255,.2);animation:su .3s ease-out;}
@keyframes su{from{transform:translateX(-50%) translateY(100%);}to{transform:translateX(-50%) translateY(0);}}
.sheet-handle{width:36px;height:4px;background:rgba(61,139,255,.4);border-radius:2px;margin:0 auto 16px;}
.ssearch{width:100%;background:rgba(7,7,15,.9);border:1px solid rgba(61,139,255,.3);border-radius:4px;padding:10px 14px;font-family:'Share Tech Mono',monospace;font-size:14px;color:#E8EEFF;outline:none;margin-bottom:14px;}
.ssearch:focus{border-color:#3D8BFF;}
.slist{flex:1;overflow-y:auto;scrollbar-width:none;}
.slist::-webkit-scrollbar{display:none;}
.cat-lbl{font-family:'Share Tech Mono',monospace;font-size:9px;color:#3D8BFF;letter-spacing:.14em;text-transform:uppercase;padding:8px 0 4px;}
.ex-opt{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:4px;cursor:pointer;transition:background .15s;border:1px solid transparent;margin-bottom:3px;}
.ex-opt:hover{background:rgba(61,139,255,.08);border-color:rgba(61,139,255,.2);}
.ex-opt.sel-opt{background:rgba(61,139,255,.15);border-color:rgba(61,139,255,.5);}
.ex-opt-stat{font-family:'Share Tech Mono',monospace;font-size:10px;padding:2px 6px;border-radius:3px;border:1px solid;}
.add-form{background:rgba(7,7,15,.8);border:1px solid rgba(61,139,255,.3);border-radius:4px;padding:14px;margin-top:10px;}
.form-row{display:flex;gap:8px;margin-bottom:10px;}
.form-field{flex:1;}
.flbl{font-family:'Share Tech Mono',monospace;font-size:9px;color:#3D8BFF;letter-spacing:.1em;text-transform:uppercase;margin-bottom:4px;}
.finput{width:100%;background:rgba(13,13,26,.9);border:1px solid rgba(61,139,255,.25);border-radius:3px;padding:8px 10px;font-family:'Share Tech Mono',monospace;font-size:14px;color:#E8EEFF;outline:none;text-align:center;}
.finput:focus{border-color:#3D8BFF;}
.twrap{position:relative;width:220px;height:220px;margin:0 auto 20px;}
.twrap svg{transform:rotate(-90deg);}
.toverlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;}
.tbig{font-family:'Orbitron',sans-serif;font-size:44px;font-weight:700;text-shadow:0 0 20px rgba(61,139,255,.5);line-height:1;}
.tsub{font-family:'Share Tech Mono',monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;margin-top:6px;}
.tpreset{background:rgba(13,13,26,.8);border:1px solid rgba(61,139,255,.2);border-radius:3px;padding:6px 14px;font-family:'Share Tech Mono',monospace;font-size:11px;cursor:pointer;color:#4A5070;transition:all .15s;}
.tpreset:hover,.tpreset.sel{border-color:#3D8BFF;color:#3D8BFF;background:rgba(61,139,255,.1);}
.logitem{background:rgba(13,13,26,.88);border:1px solid rgba(61,139,255,.2);border-radius:4px;padding:14px 16px;margin-bottom:8px;position:relative;}
.logitem::before{content:'';position:absolute;top:-1px;left:-1px;width:8px;height:8px;border-top:2px solid #3D8BFF;border-left:2px solid #3D8BFF;}
.ldate{font-family:'Share Tech Mono',monospace;font-size:10px;color:#4A5070;letter-spacing:.1em;text-transform:uppercase;margin-bottom:4px;}
.lname{font-family:'Orbitron',sans-serif;font-size:14px;font-weight:700;margin-bottom:8px;letter-spacing:.04em;}
.lstats{display:flex;gap:12px;font-family:'Share Tech Mono',monospace;font-size:11px;color:#4A5070;}
.lstats strong{color:#3D8BFF;}
.meas-form{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;}
.meas-field{display:flex;flex-direction:column;gap:4px;}
.mlbl{font-family:'Share Tech Mono',monospace;font-size:9px;color:#3D8BFF;letter-spacing:.1em;text-transform:uppercase;}
.minput{background:rgba(13,13,26,.9);border:1px solid rgba(61,139,255,.3);border-radius:3px;padding:8px;font-family:'Share Tech Mono',monospace;font-size:14px;color:#E8EEFF;outline:none;text-align:center;}
.minput:focus{border-color:#3D8BFF;}
.mrow{display:grid;grid-template-columns:64px 1fr 1fr 1fr 1fr;gap:4px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04);align-items:center;}
.mrow:last-child{border-bottom:none;}
.mdate{font-family:'Share Tech Mono',monospace;font-size:10px;color:#4A5070;}
.mval{font-family:'Share Tech Mono',monospace;font-size:11px;color:#3D8BFF;text-align:center;}
.empty{text-align:center;padding:40px 20px;}
.ei{font-size:36px;margin-bottom:10px;opacity:.3;}
.et{font-family:'Share Tech Mono',monospace;font-size:12px;color:#4A5070;letter-spacing:.06em;}
.whoop-panel{border-radius:4px;margin-bottom:10px;position:relative;padding:14px 16px;}
.whoop-panel::before{content:'';position:absolute;top:-1px;left:-1px;width:10px;height:10px;border-top:2px solid currentColor;border-left:2px solid currentColor;pointer-events:none;}
.whoop-panel::after{content:'';position:absolute;bottom:-1px;right:-1px;width:10px;height:10px;border-bottom:2px solid currentColor;border-right:2px solid currentColor;pointer-events:none;}
.whoop-score{font-family:'Orbitron',sans-serif;font-size:44px;font-weight:900;line-height:1;text-shadow:0 0 20px currentColor;}
.whoop-stat{background:rgba(7,7,15,.5);border:1px solid rgba(255,255,255,.06);border-radius:4px;padding:8px 10px;text-align:center;flex:1;}
.whoop-stat-val{font-family:'Orbitron',sans-serif;font-size:16px;font-weight:700;}
.whoop-stat-lbl{font-family:'Share Tech Mono',monospace;font-size:9px;color:#4A5070;letter-spacing:.1em;text-transform:uppercase;margin-top:3px;}
.whoop-mult{display:inline-flex;align-items:center;gap:5px;border-radius:100px;padding:3px 10px;font-family:'Share Tech Mono',monospace;font-size:11px;font-weight:700;letter-spacing:.06em;}
@keyframes whoop-pulse{0%,100%{opacity:.7;}50%{opacity:1;}}
.whoop-connecting{animation:whoop-pulse 1.5s ease-in-out infinite;}
/* Gate cinematic */
@keyframes gate-open{0%{clip-path:polygon(50% 50%,50% 50%,50% 50%,50% 50%);opacity:0;}30%{opacity:1;}100%{clip-path:polygon(0% 0%,100% 0%,100% 100%,0% 100%);opacity:1;}}
@keyframes gate-crack{0%{opacity:0;transform:scaleX(0);}50%{opacity:1;}100%{opacity:0;transform:scaleX(1.2);}}
@keyframes gate-particles{0%{opacity:1;transform:translate(0,0);}100%{opacity:0;transform:translate(var(--gx),var(--gy));}}
@keyframes penalty-pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,77,109,.4);}50%{box-shadow:0 0 0 8px rgba(255,77,109,0);}}
/* Hunter class */
.hclass-badge{display:inline-flex;align-items:center;gap:5px;border-radius:3px;padding:3px 8px;font-family:'Share Tech Mono',monospace;font-size:10px;font-weight:700;letter-spacing:.08em;border:1px solid currentColor;}
/* Gate card */
.gate-card{border-radius:4px;padding:14px 16px;margin-bottom:10px;position:relative;overflow:hidden;}
.gate-card::before{content:'';position:absolute;top:-1px;left:-1px;width:12px;height:12px;border-top:2px solid currentColor;border-left:2px solid currentColor;}
.gate-card::after{content:'';position:absolute;bottom:-1px;right:-1px;width:12px;height:12px;border-bottom:2px solid currentColor;border-right:2px solid currentColor;}
@keyframes gate-glow{0%,100%{opacity:.4;}50%{opacity:1;}}
/* Heatmap */
.heatmap-wrap{position:relative;width:120px;margin:0 auto;}
/* 1RM */
.orm-row{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.04);}
.orm-row:last-child{border-bottom:none;}
/* Deload */
.deload-banner{background:rgba(245,166,35,.08);border:1px solid rgba(245,166,35,.35);border-radius:4px;padding:12px 14px;margin-bottom:10px;display:flex;align-items:center;gap:10px;}
/* Gate cinematic overlay */
.gate-cin{position:fixed;inset:0;z-index:2000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;}
@keyframes gate-rift{0%{height:0;opacity:0;}20%{opacity:1;}100%{height:100%;opacity:1;}}
@keyframes gate-fade{0%{opacity:1;}100%{opacity:0;pointer-events:none;}}
/* Share card */
.share-card{background:linear-gradient(135deg,rgba(13,13,26,.98),rgba(7,7,15,1));border:1px solid rgba(61,139,255,.4);border-radius:8px;padding:20px;margin-top:10px;}
/* Sound toggle */
.sound-toggle{display:flex;align-items:center;gap:8px;background:rgba(13,13,26,.88);border:1px solid rgba(61,139,255,.2);border-radius:4px;padding:8px 12px;margin-bottom:10px;cursor:pointer;}
.toggle-track{width:36px;height:20px;border-radius:100px;position:relative;transition:background .2s;flex-shrink:0;}
.toggle-thumb{position:absolute;top:2px;width:16px;height:16px;border-radius:50%;background:white;transition:left .2s;box-shadow:0 1px 3px rgba(0,0,0,.4);}
`;

// ── Visual Components ─────────────────────────────────────────────────────────

function Stars(){
  const d=useRef(Array.from({length:24},()=>({top:Math.random()*100,left:Math.random()*100,dur:2+Math.random()*4,delay:Math.random()*4,op:.2+Math.random()*.55}))).current;
  return <div className="stars">{d.map((s,i)=> <div key={i} className="star" style={{top:`${s.top}%`,left:`${s.left}%`,"--dur":`${s.dur}s`,"--delay":`${-s.delay}s`,"--op":s.op}}/>)}</div>;
}

function Notif({n,close}){
  if(!n)return null;
  return <><div className="overlay" onClick={close}/>
    <div className="notif">
      <div className="n-lbl">◈ System Notification ◈</div>
      <div className="n-title" style={{color:n.color||"#E8EEFF"}}>{n.title}</div>
      <div className="n-desc">{n.desc}</div>
      {n.reward&&<div className="n-rew">+ {n.reward}</div>}
      <button className="btn" style={{width:"100%"}} onClick={close}>[ CONFIRM ]</button>
    </div></>;
}

function RankCinematic({rank,onDone}){
  useEffect(()=>{const t=setTimeout(onDone,2900);return()=>clearTimeout(t);},[]);
  const rc=RC[rank];
  return <div style={{position:"fixed",inset:0,zIndex:2000,background:"rgba(0,0,0,.97)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",animation:"rank-in 2.9s ease-in-out forwards"}}>
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:rc,letterSpacing:"0.3em",marginBottom:24,textTransform:"uppercase",opacity:.8}}>◈ Rank Advancement ◈</div>
    <div style={{fontFamily:"Orbitron,sans-serif",fontSize:100,fontWeight:900,color:rc,textShadow:`0 0 40px ${rc}, 0 0 100px ${rc}50`,animation:"rank-pop 2.9s ease-out forwards",lineHeight:1}}>{rank}</div>
    <div style={{fontFamily:"Orbitron,sans-serif",fontSize:14,color:"#E8EEFF",marginTop:22,letterSpacing:"0.22em"}}>RANK {rank} HUNTER</div>
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",marginTop:8}}>The System acknowledges your power</div>
    <div style={{position:"absolute",inset:8,border:`1px solid ${rc}`,opacity:.2,animation:"rank-border 1.4s ease-in-out infinite",pointerEvents:"none"}}/>
  </div>;
}

function ParticleBurst({onDone}){
  const pts=useRef(Array.from({length:22},(_,i)=>{const a=(i/22)*Math.PI*2+(Math.random()-.5)*.6;const dist=55+Math.random()*85;return{tx:`${Math.cos(a)*dist}px`,ty:`${Math.sin(a)*dist}px`,c:Math.random()<.6?"#3D8BFF":Math.random()<.5?"#9B5CF6":"#60EFFF",sz:3+Math.random()*4,dur:.5+Math.random()*.5};})).current;
  useEffect(()=>{const t=setTimeout(onDone,1100);return()=>clearTimeout(t);},[]);
  return <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:997,display:"flex",alignItems:"center",justifyContent:"center"}}>
    {pts.map((p,i)=> <div key={i} style={{position:"absolute",width:p.sz,height:p.sz,borderRadius:"50%",background:p.c,boxShadow:`0 0 ${p.sz*2}px ${p.c}`,"--tx":p.tx,"--ty":p.ty,animation:`pfly ${p.dur}s ease-out forwards`}}/>)}
  </div>;
}

function HunterSilhouette({rank,equipped}){
  const idx=RANKS.indexOf(rank);
  const rc=RC[rank];
  const glow=idx*12;
  const hasCloak=idx>=4,hasAura=idx>=5;
  const eqItems=EQUIPMENT.filter(e=>equipped.includes(e.id));
  return <div style={{position:"relative",width:86,height:160,margin:"0 auto 6px",animation:"sil-float 3s ease-in-out infinite",flexShrink:0}}>
    {hasAura&&<div style={{position:"absolute",inset:-18,background:`radial-gradient(circle,${rc}28 0%,transparent 70%)`,animation:"sil-aura 2s ease-in-out infinite",borderRadius:"50%",pointerEvents:"none"}}/>}
    <svg viewBox="0 0 80 155" width="86" height="160" style={{filter:`drop-shadow(0 0 ${glow}px ${rc})`,overflow:"visible"}}>
      <defs>
        <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={idx>=3?rc:"#505070"}/>
          <stop offset="100%" stopColor={idx>=2?`${rc}80`:"#2A2A44"}/>
        </linearGradient>
      </defs>
      {hasCloak&&<path d="M18,42 Q4,82 6,128 Q20,140 40,135 Q60,140 74,128 Q76,82 62,42" fill={rc} opacity={idx>=5?.28:.13}/>}
      <circle cx="40" cy="18" r="13" fill="url(#fg)"/>
      <rect x="35" y="31" width="10" height="5" fill="url(#fg)"/>
      <path d="M23,38 L57,38 L62,92 L18,92 Z" fill="url(#fg)"/>
      <path d="M23,45 L7,80 Q5,86 11,85 L25,55" fill="url(#fg)"/>
      <path d="M57,45 L73,80 Q75,86 69,85 L55,55" fill="url(#fg)"/>
      <path d="M27,90 L20,150 Q18,155 28,154 L36,104 L44,104 L52,154 Q62,155 60,150 L53,90 Z" fill="url(#fg)"/>
      {idx>=5&&<><circle cx="35" cy="17" r="2.5" fill={rc} opacity=".95"/><circle cx="45" cy="17" r="2.5" fill={rc} opacity=".95"/></>}
      {idx>=4&&<path d="M23,38 L8,90 Q5,96 11,94 L25,48" fill={rc} opacity=".35"/>}
      {idx>=4&&<path d="M57,38 L72,90 Q75,96 69,94 L55,48" fill={rc} opacity=".35"/>}
    </svg>
    {eqItems.length>0&&<div style={{position:"absolute",bottom:0,left:"50%",transform:"translateX(-50%)",display:"flex",gap:2}}>
      {eqItems.slice(0,4).map(e=> <span key={e.id} style={{fontSize:9}}>{e.icon}</span>)}
    </div>}
  </div>;
}

// ── Setup ─────────────────────────────────────────────────────────────────────
function Setup({onDone,existing}){
  const [unit,setUnit]=useState(existing?.unit||"kg");
  const [weights,setWeights]=useState(()=>{const init={};USER_EX.forEach(e=>{init[e.name]=existing?.weights?.[e.name]??""});return init;});
  const ok=USER_EX.every(e=>weights[e.name]!=="");
  function submit(){const p={};USER_EX.forEach(e=>{p[e.name]=parseFloat(weights[e.name])||0;});onDone(p,unit);}
  return <div className="setup"><div className="sinner">
    <div className="sys-badge" style={{marginBottom:20}}>System Calibration</div>
    <div style={{fontFamily:"Orbitron,sans-serif",fontSize:22,fontWeight:900,marginBottom:6}}>Hunter <span style={{color:"#3D8BFF"}}>Registration</span></div>
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:12,color:"#4A5070",marginBottom:24,lineHeight:1.6}}>Enter your current working weight for each exercise.</div>
    <div style={{marginBottom:20}}>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#3D8BFF",letterSpacing:".12em",textTransform:"uppercase",marginBottom:8}}>Unit</div>
      <div className="s-unit-row">
        <button className={`s-unit ${unit==="kg"?"sel":""}`} onClick={()=>setUnit("kg")}>KG</button>
        <button className={`s-unit ${unit==="lbs"?"sel":""}`} onClick={()=>setUnit("lbs")}>LBS</button>
      </div>
    </div>
    {["Push","Pull","Legs"].map(g=>(
      <div key={g}>
        <div className="s-group">— {g} Day —</div>
        {USER_EX.filter(e=>e.group===g).map(ex=>(
          <div key={ex.name} className="s-row">
            <div className="s-exname"><div className="s-exname-text">{ex.name}</div><div className="s-exname-hint">{ex.hint}</div></div>
            <div className="s-input-wrap">
              <input className="setupinput" type="number" min="0" placeholder="—" value={weights[ex.name]} onChange={e=>setWeights(w=>({...w,[ex.name]:e.target.value}))}/>
              <span className="s-unit-badge">{unit}<br/><span style={{fontSize:8}}>{ex.label}</span></span>
            </div>
          </div>
        ))}
        {g==="Legs"&&<div style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",opacity:.4}}>
          <span>🏃</span><span style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070"}}>Stairmaster — cardio, no weight tracked</span>
        </div>}
      </div>
    ))}
    <div style={{marginTop:24}}>
      <button className="btn" style={{width:"100%",padding:14,fontSize:15}} onClick={submit} disabled={!ok}>◈ ENTER THE SYSTEM ◈</button>
      {!ok&&<div style={{textAlign:"center",fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginTop:8}}>Fill all weights to continue</div>}
    </div>
  </div></div>;
}

// ── Set Tracker ───────────────────────────────────────────────────────────────
function SetTracker({ex,defaultWeight,onAllDone,prs,onPR}){
  const defReps=ex.reps.includes("–")?ex.reps.split("–")[0]:ex.reps.replace(/\D/g,"");
  const [sets,setSets]=useState(()=>Array.from({length:ex.sets},()=>({weight:defaultWeight||"",reps:defReps,done:false,isPR:false})));
  const allDone=sets.every(s=>s.done);
  useEffect(()=>{if(allDone)onAllDone();},[allDone]);
  function upd(i,f,v){setSets(s=>s.map((x,j)=>j===i?{...x,[f]:v}:x));}
  function tog(i){setSets(s=>{const ns=s.map((x,j)=>j===i?{...x,done:!x.done}:x);if(!s[i].done){const w=parseFloat(ns[i].weight);const curPR=prs[ex.name]?.weight||0;if(w&&w>curPR){ns[i].isPR=true;onPR(ex.name,w);}}return ns;});}
  if(ex.name==="Stairmaster"||ex.reps.includes("min")){
    return <div className="set-section"><button className="btn" style={{width:"100%",padding:10,fontSize:12}} onClick={()=>{setSets(s=>s.map(x=>({...x,done:true})));onAllDone();}}>MARK COMPLETE</button></div>;
  }
  return <div className="set-section" onClick={e=>e.stopPropagation()}>
    {sets.map((s,i)=>(
      <div key={i} className="set-row">
        <span className="set-num">SET {i+1}</span>
        <input className="sinp" type="number" min="0" value={s.weight} onChange={e=>upd(i,"weight",e.target.value)} onClick={e=>e.stopPropagation()}/>
        <span className="sx">×</span>
        <input className="rinp" value={s.reps} onChange={e=>upd(i,"reps",e.target.value)} onClick={e=>e.stopPropagation()}/>
        <button className={`sdone ${s.done?(s.isPR?"pr":"done"):""}`} onClick={()=>tog(i)}>{s.done?(s.isPR?"★":"✓"):""}</button>
        {s.isPR&&<span className="pr-star">NEW PR</span>}
      </div>
    ))}
  </div>;
}

// ── Daily Quest ───────────────────────────────────────────────────────────────
function DailyQuestPanel({daily,onComplete}){
  const dq=getDailyQuest();
  const isDone=daily.date===todayStr()&&daily.done;
  return <div className={`dq ${isDone?"dq-done":""}`}>
    <div className="dq-title">Daily Quest</div>
    <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
      <div style={{fontSize:28,flexShrink:0}}>{dq.icon}</div>
      <div style={{flex:1}}>
        <div style={{fontFamily:"Orbitron,sans-serif",fontSize:14,fontWeight:700,marginBottom:4,color:"#F5A623"}}>{dq.name}</div>
        <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",lineHeight:1.5,marginBottom:10}}>{dq.desc}</div>
        {isDone
          ? <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#F5A623"}}>✓ COMPLETE · +{dq.xp} XP</div>
          : <button className="btn" style={{fontSize:11,padding:"7px 14px",background:"linear-gradient(135deg,#F5A623,#d4880e)",boxShadow:"0 0 12px rgba(245,166,35,.3)"}} onClick={onComplete}>COMPLETE (+{dq.xp} XP)</button>
        }
      </div>
    </div>
  </div>;
}

// ── Rest Warning ──────────────────────────────────────────────────────────────
function RestWarning({lastWorkout}){
  if(!lastWorkout)return null;
  const days=Math.floor((Date.now()-new Date(lastWorkout).getTime())/86400000);
  if(days<2)return null;
  return <div className="rest-warn">
    <div style={{display:"flex",alignItems:"center",gap:10}}>
      <span style={{fontSize:20}}>⚠️</span>
      <div>
        <div style={{fontFamily:"Orbitron,sans-serif",fontSize:12,fontWeight:700,color:"#FF4D6D",marginBottom:2}}>SYSTEM WARNING</div>
        <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",lineHeight:1.5}}>{days===2?"The System grows impatient. 2 days without training.":`${days} days idle. Your rank is at risk, Hunter.`}</div>
      </div>
    </div>
  </div>;
}

// ── Skills ────────────────────────────────────────────────────────────────────
function SkillsPanel({stats,unlocked}){
  const [tip,setTip]=useState(null);
  return <div className="panel"><div className="pi">
    <div className="ptitle">Skills</div>
    <div style={{display:"flex",flexWrap:"wrap"}}>
      {SKILLS.map(sk=>{const isU=unlocked.includes(sk.name);
        return <div key={sk.name} className={`skill-chip ${isU?"":"skill-locked"}`} onClick={()=>setTip(tip===sk.name?null:sk.name)}>
          <span>{sk.icon}</span><span>{sk.name}</span>
          {!isU&&<span style={{marginLeft:2,fontSize:9,color:"#4A5070"}}>{sk.stat}{sk.threshold}</span>}
        </div>;
      })}
    </div>
    {tip&&(()=>{const sk=SKILLS.find(s=>s.name===tip);const isU=unlocked.includes(sk.name);
      return <div style={{marginTop:10,background:"rgba(7,7,15,.6)",border:"1px solid rgba(61,139,255,.2)",borderRadius:4,padding:"10px 12px"}}>
        <div style={{fontFamily:"Orbitron,sans-serif",fontSize:12,fontWeight:700,marginBottom:4,color:isU?"#3D8BFF":"#4A5070"}}>{sk.icon} {sk.name}</div>
        <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",lineHeight:1.5}}>{isU?sk.desc:`Requires ${sk.stat} ${sk.threshold} · Currently ${stats[sk.stat]}`}</div>
      </div>;
    })()}
  </div></div>;
}

// ── Equipment ─────────────────────────────────────────────────────────────────
function EquipmentPanel({equipped,setEquipped,stats,rank,completedCount}){
  function isUnlocked(item){const u=item.unlock;if(u.type==="stat")return stats[u.stat]>=u.val;if(u.type==="rank")return RANKS.indexOf(rank)>=RANKS.indexOf(u.rank);if(u.type==="quests")return completedCount>=u.val;return false;}
  function toggle(id){setEquipped(e=>e.includes(id)?e.filter(x=>x!==id):[...e,id]);}
  return <div className="panel"><div className="pi">
    <div className="ptitle">Equipment</div>
    <div className="eq-grid">
      {EQUIPMENT.map(item=>{
        const unlocked=isUnlocked(item),isOn=equipped.includes(item.id);
        return <div key={item.id} className={`eq-slot ${isOn?"eq-on":unlocked?"eq-avail":"eq-locked"}`} onClick={()=>unlocked&&toggle(item.id)}>
          <span style={{fontSize:20}}>{item.icon}</span>
          <div>
            <div style={{fontSize:11,fontWeight:600,color:isOn?"#F5A623":unlocked?"#E8EEFF":"#4A5070"}}>{item.name}</div>
            <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#4A5070",marginTop:1}}>{item.slot.toUpperCase()}</div>
            {!unlocked&&<div style={{fontFamily:"Share Tech Mono,monospace",fontSize:8,color:"#4A5070",marginTop:1}}>
              {item.unlock.type==="stat"?`${item.unlock.stat} ${item.unlock.val}`:item.unlock.type==="rank"?`Rank ${item.unlock.rank}`:`${item.unlock.val} quests`}
            </div>}
          </div>
        </div>;
      })}
    </div>
  </div></div>;
}

// ── Titles ────────────────────────────────────────────────────────────────────
function TitlesPanel({earned,active,setActive}){
  const [open,setOpen]=useState(false);
  const act=ALL_TITLES.find(t=>t.id===active);
  return <div>
    {act&&<div style={{marginBottom:8}}>
      <div className="title-badge" onClick={()=>setOpen(o=>!o)}>{act.icon} {act.name} ▾</div>
    </div>}
    {!act&&earned.length>0&&<div style={{marginBottom:8}}>
      <button className="btn-g btn-sm" onClick={()=>setOpen(o=>!o)}>Select Title ▾</button>
    </div>}
    {open&&<div className="panel"><div className="pi">
      <div className="ptitle">Titles</div>
      {ALL_TITLES.map(t=>{const isE=earned.includes(t.id);
        return <div key={t.id} className="title-item" style={{opacity:isE?1:.3}} onClick={()=>{if(isE){setActive(t.id);setOpen(false);}}}>
          <span style={{fontSize:16,width:24}}>{t.icon}</span>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:600,color:active===t.id?"#F5A623":isE?"#E8EEFF":"#4A5070"}}>{t.name}</div>
            <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginTop:1}}>{t.desc}</div>
          </div>
          {active===t.id&&<span style={{fontSize:9,color:"#F5A623",fontFamily:"Share Tech Mono,monospace"}}>ACTIVE</span>}
        </div>;
      })}
    </div></div>}
  </div>;
}

// ── Boss Raid ─────────────────────────────────────────────────────────────────
function BossRaidPanel({bossState,setBossState,setNotifQ,onDamage}){
  const boss=BOSSES.find(b=>b.id===bossState.id)||BOSSES[0];
  const hp=bossState.hp,maxHp=boss.maxHp,pct=Math.max(0,(hp/maxHp)*100),defeated=hp<=0;
  const dmg=Math.floor(maxHp*.12);

  function selectBoss(b){setBossState({id:b.id,hp:b.maxHp,contributions:[]});}
  function attack(){
    const d=dmg+Math.floor(Math.random()*20);
    const newHp=Math.max(0,hp-d);
    setBossState(s=>({...s,hp:newHp,contributions:[...s.contributions,{date:new Date().toLocaleDateString(),damage:d}]}));
    onDamage(d);
    if(newHp<=0){setNotifQ(q=>[...q,{title:`${boss.name.toUpperCase()} DEFEATED`,color:"#FF4D6D",desc:`The boss has fallen, Hunter.\nYour army grows stronger.`,reward:`★ ${boss.reward} acquired`}]);}
  }

  return <div>
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#FF4D6D",letterSpacing:".14em",textTransform:"uppercase",marginBottom:10,display:"flex",alignItems:"center",gap:8}}>
      ◈ Boss Raids<div style={{flex:1,height:1,background:"linear-gradient(90deg,rgba(255,77,109,.3),transparent)",marginLeft:8}}/>
    </div>
    <div style={{display:"flex",gap:8,marginBottom:10}}>
      {BOSSES.map(b=>{const rc=RC[b.rank];return <button key={b.id} onClick={()=>selectBoss(b)} style={{flex:1,background:bossState.id===b.id?"rgba(255,77,109,.1)":"rgba(13,13,26,.8)",border:`1px solid ${bossState.id===b.id?"rgba(255,77,109,.6)":"rgba(255,77,109,.2)"}`,borderRadius:4,padding:"8px 4px",cursor:"pointer",transition:"all .15s"}}>
        <div style={{fontSize:20}}>{b.icon}</div>
        <div style={{fontFamily:"Orbitron,sans-serif",fontSize:9,fontWeight:700,color:rc,marginTop:2}}>{b.rank}</div>
      </button>;})}
    </div>
    <div className={`boss-card ${defeated?"":"" }`}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
        <span style={{fontSize:30}}>{boss.icon}</span>
        <div style={{flex:1}}>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:15,fontWeight:700,color:"#FF4D6D"}}>{boss.name}</div>
          <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginTop:2}}>{boss.desc}</div>
        </div>
        <div className="rbadge" style={{color:RC[boss.rank],borderColor:RC[boss.rank]}}>{boss.rank}</div>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>
        <span>HP</span><span style={{color:"#FF4D6D"}}>{defeated?"DEFEATED":`${hp.toLocaleString()} / ${maxHp.toLocaleString()}`}</span>
      </div>
      <div className="boss-hp-bg"><div className="boss-hp-fill" style={{width:`${pct}%`}}/></div>
      {!defeated
        ? <button className="btn btn-red" style={{width:"100%",marginTop:10,fontSize:12}} onClick={attack}>⚔️ STRIKE (-{dmg}~{dmg+19} HP)</button>
        : <div style={{textAlign:"center",fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#FF4D6D",marginTop:8}}>★ {boss.reward} — Claimed</div>
      }
    </div>
  </div>;
}

// ── Add Exercise Sheet ────────────────────────────────────────────────────────
function AddExSheet({questId,isHyper,onAdd,onClose,uw,setUW}){
  const [search,setSearch]=useState(""),[sel,setSel]=useState(null),[custom,setCustom]=useState("");
  const [sets,setSets]=useState("3"),[reps,setReps]=useState(isHyper?"12–15":"8–10"),[rest,setRest]=useState(isHyper?"60":"90"),[cw,setCW]=useState("");
  const q=search.toLowerCase();
  const filtered=Object.entries(POOL).map(([cat,exs])=>({cat,exs:exs.filter(e=>e.toLowerCase().includes(q))})).filter(({exs})=>exs.length>0);
  const selName=sel==="__custom__"?custom.trim():sel;
  const needsWeight=selName&&!uw?.[selName]&&selName!=="Stairmaster";
  function submit(){if(!selName)return;if(needsWeight&&cw)setUW(p=>({...p,[selName]:parseFloat(cw)||0}));onAdd(questId,{name:selName,sets:parseInt(sets)||3,reps,rest:parseInt(rest)||60,stat:EX_STAT[selName]||"STR"});onClose();}
  return <><div className="overlay" onClick={onClose}/>
    <div className="sheet">
      <div className="sheet-handle"/>
      <div style={{fontFamily:"Orbitron,sans-serif",fontSize:15,fontWeight:700,marginBottom:14,color:"#3D8BFF"}}>ADD EXERCISE</div>
      <input className="ssearch" placeholder="Search exercises..." value={search} onChange={e=>setSearch(e.target.value)} autoFocus/>
      <div className="slist">
        {filtered.map(({cat,exs})=>(
          <div key={cat}><div className="cat-lbl">{cat}</div>
            {exs.map(e=>{const s=EX_STAT[e]||"STR";const isUser=USER_EX.some(u=>u.name===e);
              return <div key={e} className={`ex-opt ${sel===e?"sel-opt":""}`} onClick={()=>setSel(e)}>
                <span style={{fontSize:14,fontWeight:600}}>{e}{isUser&&<span style={{color:"#3D8BFF",fontSize:10,marginLeft:6}}>★</span>}</span>
                <span className="ex-opt-stat" style={{color:SC[s],borderColor:`${SC[s]}50`,background:`${SC[s]}10`}}>{s}</span>
              </div>;
            })}
          </div>
        ))}
        <div><div className="cat-lbl">Custom</div>
          <div className={`ex-opt ${sel==="__custom__"?"sel-opt":""}`} onClick={()=>setSel("__custom__")}>
            <span style={{fontSize:14,fontWeight:600}}>✦ Type a custom exercise...</span>
          </div>
        </div>
      </div>
      {sel&&<div className="add-form">
        {sel==="__custom__"&&<div style={{marginBottom:10}}><div className="flbl">Name</div><input className="finput" style={{textAlign:"left"}} placeholder="e.g. Cable Crunch" value={custom} onChange={e=>setCustom(e.target.value)}/></div>}
        <div className="form-row">
          <div className="form-field"><div className="flbl">Sets</div><input className="finput" type="number" min="1" value={sets} onChange={e=>setSets(e.target.value)}/></div>
          <div className="form-field"><div className="flbl">Reps</div><input className="finput" value={reps} onChange={e=>setReps(e.target.value)}/></div>
          <div className="form-field"><div className="flbl">Rest (s)</div><input className="finput" type="number" min="0" value={rest} onChange={e=>setRest(e.target.value)}/></div>
        </div>
        {needsWeight&&selName&&<div style={{marginBottom:10}}><div className="flbl">Working Weight</div><input className="finput" type="number" min="0" placeholder="e.g. 40" value={cw} onChange={e=>setCW(e.target.value)} style={{textAlign:"left"}}/></div>}
        <button className="btn" style={{width:"100%"}} onClick={submit} disabled={!selName||(sel==="__custom__"&&!custom.trim())}>◈ ADD TO QUEST</button>
      </div>}
    </div>
  </>;
}

// ── Gate Cinematic ────────────────────────────────────────────────────────────
function GateCinematic({gate,onDone}){
  useEffect(()=>{playSound("gate");haptic([50,30,100,30,200]);const t=setTimeout(onDone,2800);return()=>clearTimeout(t);},[]);
  const rc=RC[gate.rank];
  const pts=useRef(Array.from({length:16},(_,i)=>{const a=(i/16)*Math.PI*2;const d=60+Math.random()*80;return{gx:`${Math.cos(a)*d}px`,gy:`${Math.sin(a)*d}px`,dur:.4+Math.random()*.6,delay:Math.random()*.3};})).current;
  return <div className="gate-cin">
    {/* Rift crack */}
    <div style={{position:"absolute",width:3,background:rc,boxShadow:`0 0 20px ${rc}, 0 0 60px ${rc}`,borderRadius:2,animation:"gate-rift .6s ease-out forwards"}}/>
    {/* Gate particles */}
    {pts.map((p,i)=> <div key={i} style={{position:"absolute",width:4,height:4,borderRadius:"50%",background:rc,boxShadow:`0 0 8px ${rc}`,"--gx":p.gx,"--gy":p.gy,animation:`gate-particles ${p.dur}s ease-out ${p.delay}s forwards`,opacity:0}}/>)}
    <div style={{textAlign:"center",zIndex:1,marginTop:80}}>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:rc,letterSpacing:".3em",marginBottom:16,textTransform:"uppercase",opacity:.8}}>◈ Gate Detected ◈</div>
      <div style={{fontFamily:"Orbitron,sans-serif",fontSize:22,fontWeight:900,color:rc,textShadow:`0 0 30px ${rc}`,marginBottom:8}}>{gate.name}</div>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:12,color:"#4A5070",marginBottom:4}}>{gate.tag}</div>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#F5A623"}}>+{gate.xpBonus} BONUS XP</div>
    </div>
  </div>;
}

// ── Hunter Class Badge ────────────────────────────────────────────────────────
function HunterClassBadge({stats}){
  const cls=getHunterClass(stats);
  return <div className="hclass-badge" style={{color:cls.color,borderColor:`${cls.color}60`,background:`${cls.color}12`}}>
    {cls.icon} {cls.name}
  </div>;
}

// ── Muscle Heatmap ────────────────────────────────────────────────────────────
const MUSCLE_MAP={
  Push:["chest","front-delt","tricep"],
  Pull:["back","rear-delt","bicep"],
  Legs:["quad","hamstring","glute","calf"],
};
function MuscleHeatmap({cq}){
  const weekAgo=Date.now()-7*86400000;
  const recent=cq.filter(q=>q.id>weekAgo);
  const trained=new Set(recent.flatMap(q=>{const g=q.group;return MUSCLE_MAP[g]||[];}));
  const intensity=grp=>recent.filter(q=>q.group===grp).length;
  function col(grp){const n=intensity(grp);if(n===0)return"rgba(255,255,255,.05)";if(n===1)return"rgba(61,139,255,.35)";if(n>=2)return"rgba(61,139,255,.75)";}
  const PC=col("Push"),PLC=col("Pull"),LC=col("Legs");
  return <svg viewBox="0 0 100 200" width="100" height="200" style={{display:"block",margin:"0 auto"}}>
    {/* Head */}
    <circle cx="50" cy="18" r="13" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.1)" strokeWidth="1"/>
    {/* Chest */}
    <path d="M30,38 L70,38 L68,58 L32,58 Z" fill={PC} stroke={PC} strokeWidth=".5"/>
    {/* Front delts */}
    <ellipse cx="23" cy="46" rx="7" ry="10" fill={PC} stroke={PC} strokeWidth=".5"/>
    <ellipse cx="77" cy="46" rx="7" ry="10" fill={PC} stroke={PC} strokeWidth=".5"/>
    {/* Triceps */}
    <path d="M15,46 L8,72 L14,74 L20,50" fill={PC} stroke={PC} strokeWidth=".5"/>
    <path d="M85,46 L92,72 L86,74 L80,50" fill={PC} stroke={PC} strokeWidth=".5"/>
    {/* Biceps */}
    <path d="M17,46 L12,68 L18,70 L22,48" fill={PLC} stroke={PLC} strokeWidth=".5"/>
    <path d="M83,46 L88,68 L82,70 L78,48" fill={PLC} stroke={PLC} strokeWidth=".5"/>
    {/* Back (shown on sides) */}
    <path d="M28,38 L22,58 L28,62 L32,44" fill={PLC} stroke={PLC} strokeWidth=".5"/>
    <path d="M72,38 L78,58 L72,62 L68,44" fill={PLC} stroke={PLC} strokeWidth=".5"/>
    {/* Rear delts */}
    <ellipse cx="24" cy="40" rx="5" ry="6" fill={PLC} stroke={PLC} strokeWidth=".5"/>
    <ellipse cx="76" cy="40" rx="5" ry="6" fill={PLC} stroke={PLC} strokeWidth=".5"/>
    {/* Core */}
    <path d="M32,58 L68,58 L66,90 L34,90 Z" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.08)" strokeWidth=".5"/>
    {/* Quads */}
    <path d="M34,92 L48,92 L50,148 L36,148 Z" fill={LC} stroke={LC} strokeWidth=".5"/>
    <path d="M52,92 L66,92 L64,148 L50,148 Z" fill={LC} stroke={LC} strokeWidth=".5"/>
    {/* Hamstrings */}
    <path d="M35,94 L48,94 L49,146 L37,146 Z" fill={LC} stroke={LC} strokeWidth=".5" opacity=".6"/>
    <path d="M52,94 L65,94 L63,146 L51,146 Z" fill={LC} stroke={LC} strokeWidth=".5" opacity=".6"/>
    {/* Glutes */}
    <path d="M32,88 L68,88 L66,96 L34,96 Z" fill={LC} stroke={LC} strokeWidth=".5"/>
    {/* Calves */}
    <path d="M36,150 L48,150 L47,185 L37,185 Z" fill={LC} stroke={LC} strokeWidth=".5" opacity=".7"/>
    <path d="M52,150 L64,150 L63,185 L53,185 Z" fill={LC} stroke={LC} strokeWidth=".5" opacity=".7"/>
    {/* Forearms */}
    <path d="M9,72 L7,95 L13,96 L14,73" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.08)" strokeWidth=".5"/>
    <path d="M91,72 L93,95 L87,96 L86,73" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.08)" strokeWidth=".5"/>
  </svg>;
}

// ── Dungeon Gate Card ─────────────────────────────────────────────────────────
function DungeonGateCard({gate,onStart,completedGates}){
  const rc=RC[gate.rank];
  const done=completedGates.includes(gate.gateId);
  return <div className="gate-card" style={{background:`rgba(13,13,26,.92)`,border:`1px solid ${rc}50`,color:rc}}>
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,letterSpacing:".14em",textTransform:"uppercase",color:rc,display:"flex",alignItems:"center",gap:6}}>
        <span style={{animation:"gate-glow 2s ease-in-out infinite",display:"inline-block"}}>◈</span> DUNGEON GATE
        <div className="rbadge" style={{color:rc,borderColor:rc,fontSize:9,width:18,height:18}}>{gate.rank}</div>
      </div>
      {gate.isActive&&!done&&<div style={{marginLeft:"auto",fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#F5A623"}}>⏱ {gate.hoursLeft}h left</div>}
    </div>
    <div style={{fontFamily:"Orbitron,sans-serif",fontSize:14,fontWeight:700,marginBottom:3,color:rc}}>{gate.name}</div>
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",marginBottom:10}}>{gate.tag}</div>
    {gate.exercises.map((ex,i)=> <div key={i} style={{display:"flex",justifyContent:"space-between",fontFamily:"Share Tech Mono,monospace",fontSize:11,padding:"3px 0",borderBottom:"1px solid rgba(255,255,255,.03)"}}>
      <span style={{color:"#E8EEFF"}}>{ex.name}</span><span style={{color:"#4A5070"}}>{ex.sets}×{ex.reps}</span>
    </div>)}
    <div style={{marginTop:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#F5A623"}}>+{gate.xpBonus} BONUS XP</div>
      {done
        ? <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#34D399"}}>✓ GATE CLEARED</div>
        : gate.isActive
          ? <button className="btn" style={{fontSize:11,padding:"7px 14px",background:`linear-gradient(135deg,${rc},${rc}90)`,boxShadow:`0 0 12px ${rc}40`}} onClick={()=>onStart(gate)}>ENTER GATE ◈</button>
          : <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070"}}>Gate opens Mon & Thu</div>
      }
    </div>
  </div>;
}

// ── Penalty Quest Banner ───────────────────────────────────────────────────────
function PenaltyBanner({daysIdle,onStart}){
  if(daysIdle<3)return null;
  return <div style={{background:"rgba(255,77,109,.08)",border:"1px solid rgba(255,77,109,.5)",borderRadius:4,padding:"14px 16px",marginBottom:10,animation:"penalty-pulse 2s ease-in-out infinite"}}>
    <div style={{fontFamily:"Orbitron,sans-serif",fontSize:13,fontWeight:700,color:"#FF4D6D",marginBottom:4}}>⚠ SYSTEM PENALTY</div>
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",lineHeight:1.6,marginBottom:10}}>{daysIdle} days absent, Hunter.\nThe System demands restitution.\nComplete the penalty quest to restore access.</div>
    <button className="btn btn-red" style={{width:"100%"}} onClick={onStart}>ACCEPT PUNISHMENT</button>
  </div>;
}

// ── 1RM Calculator ────────────────────────────────────────────────────────────
function OneRMPanel({uw,unit,oneRMHistory,setOneRMHistory}){
  const [exName,setExName]=useState(USER_EX[0].name);
  const [weight,setWeight]=useState("");
  const [reps,setReps]=useState("");
  const u=unit==="lbs"?"lbs":"kg";
  const orm=weight&&reps?Math.round(parseFloat(weight)*(1+parseInt(reps)/30)):null;
  function save(){
    if(!orm)return;
    const d=new Date();const ds=`${WDAYS[d.getDay()]} ${d.getDate()}/${d.getMonth()+1}`;
    setOneRMHistory(h=>[{id:Date.now(),name:exName,orm,weight:parseFloat(weight),reps:parseInt(reps),date:ds},...h].slice(0,30));
    setWeight("");setReps("");
  }
  return <div className="panel"><div className="pi">
    <div className="ptitle">1RM Calculator</div>
    <div style={{display:"flex",gap:8,marginBottom:10}}>
      <select value={exName} onChange={e=>setExName(e.target.value)} style={{flex:1,background:"rgba(13,13,26,.9)",border:"1px solid rgba(61,139,255,.3)",borderRadius:3,padding:"8px 10px",fontFamily:"Share Tech Mono,monospace",fontSize:12,color:"#E8EEFF",outline:"none"}}>
        {USER_EX.map(e=> <option key={e.name} value={e.name}>{e.name}</option>)}
      </select>
    </div>
    <div style={{display:"flex",gap:8,marginBottom:10}}>
      <div style={{flex:1}}><div className="flbl">Weight ({u})</div><input className="finput" type="number" min="0" placeholder="e.g. 80" value={weight} onChange={e=>setWeight(e.target.value)}/></div>
      <div style={{flex:1}}><div className="flbl">Reps done</div><input className="finput" type="number" min="1" max="30" placeholder="e.g. 8" value={reps} onChange={e=>setReps(e.target.value)}/></div>
    </div>
    {orm&&<div style={{textAlign:"center",marginBottom:10}}>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>ESTIMATED 1RM</div>
      <div style={{fontFamily:"Orbitron,sans-serif",fontSize:36,fontWeight:900,color:"#3D8BFF",textShadow:"0 0 16px rgba(61,139,255,.5)"}}>{orm}{u}</div>
    </div>}
    <button className="btn" style={{width:"100%"}} onClick={save} disabled={!orm}>◈ SAVE 1RM</button>
    {oneRMHistory.length>0&&<div style={{marginTop:14}}>
      <div className="ptitle" style={{marginBottom:8}}>History</div>
      {oneRMHistory.slice(0,6).map(r=> <div key={r.id} className="orm-row">
        <div><div style={{fontSize:13,fontWeight:600}}>{r.name}</div><div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginTop:1}}>{r.date} · {r.weight}{u}×{r.reps}</div></div>
        <div style={{fontFamily:"Orbitron,sans-serif",fontSize:16,fontWeight:700,color:"#3D8BFF"}}>★ {r.orm}{u}</div>
      </div>)}
    </div>}
  </div></div>;
}

// ── Deload Warning ────────────────────────────────────────────────────────────
function DeloadBanner({week}){
  if(week%5!==0||week===0)return null;
  return <div className="deload-banner">
    <span style={{fontSize:20}}>🔄</span>
    <div>
      <div style={{fontFamily:"Orbitron,sans-serif",fontSize:12,fontWeight:700,color:"#F5A623",marginBottom:2}}>DELOAD WEEK RECOMMENDED</div>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",lineHeight:1.5}}>After {week-1} weeks of progressive overload, the System recommends training at 60% weight. Recovery drives growth.</div>
    </div>
  </div>;
}

// ── Share Card ────────────────────────────────────────────────────────────────
function ShareCard({xp,stats,cq,prs,streak,earnedTitles,activeTitle,unlockedSkills}){
  const [show,setShow]=useState(false);
  const rank=getRank(xp),lv=getLevel(xp),rc=RC[rank];
  const act=ALL_TITLES.find(t=>t.id===activeTitle);
  const cls=getHunterClass(stats);
  const prCount=Object.keys(prs).length;

  const shareText=`🗡️ SoloGym Hunter Card\n\nRank: ${rank} · Level ${lv}\nClass: ${cls.name}\n${act?`Title: ${act.icon} ${act.name}\n`:""}\nSTR ${stats.STR} · VIT ${stats.VIT} · AGI ${stats.AGI} · END ${stats.END}\n\nQuests: ${cq.length} · PRs: ${prCount} · Streak: ${streak.count}🔥\nSkills: ${unlockedSkills.length}/${SKILLS.length}\n\nBuilt with SoloGym`;

  function copy(){navigator.clipboard?.writeText(shareText).then(()=>alert("Copied to clipboard!")).catch(()=>alert(shareText));}

  return <div>
    <button className="btn-g" style={{width:"100%",marginBottom:8}} onClick={()=>setShow(s=>!s)}>
      {show?"▲ HIDE":"◈ SHARE HUNTER CARD"}
    </button>
    {show&&<div className="share-card">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
        <div>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:18,fontWeight:900,color:rc,marginBottom:4}}>Rank {rank} · LV.{lv}</div>
          <div className="hclass-badge" style={{color:cls.color,borderColor:`${cls.color}60`,background:`${cls.color}12`}}>{cls.icon} {cls.name}</div>
          {act&&<div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#F5A623",marginTop:6}}>{act.icon} {act.name}</div>}
        </div>
        <div style={{textAlign:"right",fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070"}}>
          <div>{cq.length} quests</div><div>{prCount} PRs</div><div>{streak.count}🔥 streak</div>
        </div>
      </div>
      <div style={{display:"flex",gap:8,marginBottom:12}}>
        {Object.entries(stats).map(([k,v])=> <div key={k} style={{flex:1,textAlign:"center"}}>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:14,fontWeight:700,color:SC[k]}}>{v}</div>
          <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#4A5070"}}>{k}</div>
        </div>)}
      </div>
      {unlockedSkills.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:12}}>
        {unlockedSkills.map(s=>{const sk=SKILLS.find(x=>x.name===s);return sk?<span key={s} style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#9B5CF6",background:"rgba(155,92,246,.1)",border:"1px solid rgba(155,92,246,.3)",borderRadius:100,padding:"2px 8px"}}>{sk.icon} {sk.name}</span>:null;})}
      </div>}
      <button className="btn" style={{width:"100%",fontSize:12}} onClick={copy}>📋 COPY CARD</button>
    </div>}
  </div>;
}

// ── Sound & Haptic Toggle ─────────────────────────────────────────────────────
function SoundToggle({soundOn,setSoundOn}){
  return <div className="sound-toggle" onClick={()=>setSoundOn(s=>!s)}>
    <span style={{fontSize:16}}>{soundOn?"🔊":"🔇"}</span>
    <div style={{flex:1}}>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#E8EEFF"}}>System Sounds & Haptics</div>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#4A5070",marginTop:1}}>Sound effects + vibration feedback</div>
    </div>
    <div className="toggle-track" style={{background:soundOn?"#3D8BFF":"rgba(255,255,255,.1)"}}>
      <div className="toggle-thumb" style={{left:soundOn?18:2}}/>
    </div>
  </div>;
}

// ── WHOOP Panel ───────────────────────────────────────────────────────────────
function WhoopPanel({whoopTokens,whoopData,onConnect,onFetch,onDisconnect,fetching}){
  const connected=!!whoopTokens?.refresh_token;
  const rec=whoopData?.recovery?.records?.[0];
  const cycle=whoopData?.cycle?.records?.[0];
  const sleep=whoopData?.sleep?.records?.[0];
  const profile=whoopData?.profile;

  const score=rec?.score?.recovery_score!=null?Math.round(rec.score.recovery_score):null;
  const hrv=rec?.score?.hrv_rmssd_milli!=null?Math.round(rec.score.hrv_rmssd_milli):null;
  const rhr=rec?.score?.resting_heart_rate!=null?Math.round(rec.score.resting_heart_rate):null;
  const strain=cycle?.score?.strain!=null?cycle.score.strain.toFixed(1):null;
  const sleepPerf=sleep?.score?.sleep_performance_percentage!=null?Math.round(sleep.score.sleep_performance_percentage):null;

  const recColor=score==null?"#4A5070":score>=67?"#34D399":score>=34?"#F5A623":"#FF4D6D";
  const recLabel=score==null?"—":score>=67?"OPTIMAL":score>=34?"MODERATE":"CRITICAL";
  const xpMult=score==null?1:score>=67?1.5:score>=34?1.0:0.75;
  const multColor=xpMult>1?"#34D399":xpMult<1?"#FF4D6D":"#F5A623";

  if(!connected) return (
    <div className="whoop-panel" style={{background:"rgba(13,13,26,.88)",border:"1px solid rgba(255,255,255,.08)",color:"#4A5070"}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{fontSize:28}}>⌚</div>
        <div style={{flex:1}}>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:13,fontWeight:700,color:"#E8EEFF",marginBottom:3}}>Connect WHOOP</div>
          <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",lineHeight:1.5}}>Sync your recovery score, HRV, strain and sleep data. Recovery affects your XP multiplier.</div>
        </div>
        <button className="btn" style={{fontSize:11,padding:"8px 14px",flexShrink:0}} onClick={onConnect}>CONNECT</button>
      </div>
    </div>
  );

  return (
    <div className="whoop-panel" style={{background:`rgba(13,13,26,.92)`,border:`1px solid ${recColor}40`,color:recColor}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:16}}>⌚</span>
          <span style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,letterSpacing:".14em",textTransform:"uppercase",color:recColor}}>WHOOP{profile?` · ${profile.first_name}`:""}</span>
        </div>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          {fetching
            ? <span className="whoop-connecting" style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#4A5070"}}>SYNCING...</span>
            : <button className="btn-g btn-sm" style={{fontSize:9,padding:"3px 8px"}} onClick={onFetch}>↻ SYNC</button>
          }
          <button className="btn-g btn-sm" style={{fontSize:9,padding:"3px 8px",borderColor:"rgba(255,77,109,.4)",color:"#FF4D6D"}} onClick={onDisconnect}>✕</button>
        </div>
      </div>
      {score!=null ? (
        <>
          <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:12}}>
            <div>
              <div className="whoop-score" style={{color:recColor}}>{score}</div>
              <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,color:recColor,letterSpacing:".12em",textTransform:"uppercase",marginTop:2}}>{recLabel}</div>
            </div>
            <div style={{flex:1}}>
              <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:6}}>XP MULTIPLIER</div>
              <div className="whoop-mult" style={{background:`${multColor}15`,border:`1px solid ${multColor}50`,color:multColor}}>{xpMult}× {xpMult>1?"BONUS":xpMult<1?"REDUCED":"NORMAL"}</div>
              {xpMult<1&&<div style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#FF4D6D",marginTop:5}}>Recovery critical. Reduce load, Hunter.</div>}
            </div>
          </div>
          <div style={{display:"flex",gap:6}}>
            {hrv!=null&&<div className="whoop-stat"><div className="whoop-stat-val" style={{color:recColor}}>{hrv}</div><div className="whoop-stat-lbl">HRV ms</div></div>}
            {rhr!=null&&<div className="whoop-stat"><div className="whoop-stat-val" style={{color:"#60A5FA"}}>{rhr}</div><div className="whoop-stat-lbl">RHR bpm</div></div>}
            {strain!=null&&<div className="whoop-stat"><div className="whoop-stat-val" style={{color:"#F472B6"}}>{strain}</div><div className="whoop-stat-lbl">Strain</div></div>}
            {sleepPerf!=null&&<div className="whoop-stat"><div className="whoop-stat-val" style={{color:"#A78BFA"}}>{sleepPerf}%</div><div className="whoop-stat-lbl">Sleep</div></div>}
          </div>
        </>
      ) : (
        <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",textAlign:"center",padding:"8px 0"}}>
          {fetching?"Fetching your data...":"Tap ↻ SYNC to load your recovery data"}
        </div>
      )}
    </div>
  );
}

// ── Status Tab ────────────────────────────────────────────────────────────────
function StatusTab({xp,stats,unlockedSkills,activeQuest,setActiveQuest,setCQ,addXP,setLogs,setSetLogs,prs,setPRs,expandedEx,setExpEx,xpAwarded,setXPA,setTab,setTimerDur,setNQ,setLF,uw,qStats,week,setWeek,unit,onEditW,streak,daily,onDailyComplete,equipped,setEquipped,earnedTitles,activeTitle,setActiveTitle,completedCount,lastWorkout,bossState,setBossState,whoopTokens,whoopData,onWhoopConnect,onWhoopFetch,onWhoopDisconnect,whoopFetching,soundOn,setSoundOn,oneRMHistory,setOneRMHistory,completedGates,penaltyActive,onPenaltyStart}){
  const lv=getLevel(xp),rank=getRank(xp),rc=RC[rank];
  const exs=activeQuest?.exercises||[];
  const exDone=i=>setLogs[i]?.every(s=>s.done)??false;
  const allDone=exs.length>0&&exs.every((_,i)=>exDone(i));
  const doneCount=exs.filter((_,i)=>exDone(i)).length;
  const qpct=exs.length?(doneCount/exs.length)*100:0;

  function handleExDone(i){if(!xpAwarded.has(i)){setXPA(new Set([...xpAwarded,i]));addXP(XP_EX,exs[i].stat);if(soundOn){playSound("check");haptic(30);}}}
  function handlePR(name,weight){setPRs(p=>({...p,[name]:{weight,date:new Date().toLocaleDateString()}}));setNQ(q=>[...q,{title:"NEW RECORD",color:"#F5A623",desc:`You lifted more than ever on ${name}.`,reward:`Personal Record: ${weight}${unit}`}]);if(soundOn){playSound("pr");haptic([50,30,100]);}}

  function finish(){
    const pl=lv;addXP(XP_WO,"VIT");
    const nx=xp+XP_WO,nl=getLevel(nx);
    const d=new Date(),ds=`${WDAYS[d.getDay()]} ${d.getDate()}/${d.getMonth()+1}`;
    const totalSets=exs.reduce((a,e)=>a+e.sets,0),completion=doneCount/exs.length;
    setCQ(prev=>[{id:Date.now(),name:activeQuest.name,rank:activeQuest.rank,date:ds,exercises:exs.length,xpGained:XP_WO+exs.length*XP_EX,week,group:questGroup(activeQuest.name),totalSets,completion},...prev]);
    const sIdx=Date.now()%S_NAMES.length;
    setActiveQuest(null);setSetLogs([]);setExpEx(null);setXPA(new Set());
    if(soundOn){playSound("complete");haptic([50,50,50,50,200]);}
    const notes=[];
    if(nl>pl){setLF(true);setTimeout(()=>setLF(false),700);notes.push({title:`LEVEL ${nl} ACHIEVED`,color:"#F5A623",desc:`Your power grows, Hunter.\nYou are becoming something greater.`,reward:`All Stats +2 · Rank recalculated`});}
    notes.push({title:"QUEST COMPLETE",color:"#3D8BFF",desc:`"${activeQuest.name}" conquered.\nA new shadow has risen.`,reward:`+${XP_WO+exs.length*XP_EX} XP · ${sIcon(sIdx)} ${sName(sIdx)} joins your army`});
    setNQ(q=>[...q,...notes]);
  }

  return <div>
    <SoundToggle soundOn={soundOn} setSoundOn={setSoundOn}/>
    {penaltyActive&&<PenaltyBanner daysIdle={Math.floor((Date.now()-new Date(lastWorkout||0).getTime())/86400000)} onStart={onPenaltyStart}/>}
    <DeloadBanner week={week}/>
    <RestWarning lastWorkout={lastWorkout}/>
    <WhoopPanel whoopTokens={whoopTokens} whoopData={whoopData} onConnect={onWhoopConnect} onFetch={onWhoopFetch} onDisconnect={onWhoopDisconnect} fetching={whoopFetching}/>
    {/* Profile card */}
    <div className="panel"><div className="pi">
      <div className="ptitle">Hunter Status</div>
      <div style={{display:"flex",gap:14,marginBottom:14}}>
        <HunterSilhouette rank={rank} equipped={equipped}/>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
            <div style={{fontFamily:"Orbitron,sans-serif",fontSize:15,fontWeight:700}}>HUNTER</div>
            {streak.count>0&&<div className="streak-badge">🔥 {streak.count}d</div>}
          </div>
          <HunterClassBadge stats={stats}/>
          <TitlesPanel earned={earnedTitles} active={activeTitle} setActive={setActiveTitle}/>
          <div style={{display:"flex",alignItems:"center",gap:8,marginTop:5}}>
            <div className="rbadge" style={{color:rc,borderColor:rc,boxShadow:`0 0 8px ${rc}50`,fontSize:11}}>{rank}</div>
            <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070"}}>LV.{lv} · {xp.toLocaleString()} XP</div>
          </div>
          <button className="btn-g btn-sm" style={{marginTop:8}} onClick={onEditW}>WEIGHTS</button>
        </div>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
        <span style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#3D8BFF"}}>EXP</span>
        <span style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070"}}>{getNextXP(xp)} to next level</span>
      </div>
      <div className="xpbg"><div className="xpfill" style={{width:`${getLvPct(xp)}%`}}/></div>
    </div></div>
    {/* Week */}
    <div className="wrow">
      <button className="wbtn" onClick={()=>setWeek(w=>Math.max(1,w-1))} disabled={week<=1}>−</button>
      <div style={{textAlign:"center"}}>
        <div style={{fontFamily:"Orbitron,sans-serif",fontSize:14,fontWeight:700}}>WEEK {week}</div>
        <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginTop:2}}>Progressive overload active</div>
      </div>
      <button className="wbtn" onClick={()=>setWeek(w=>w+1)}>+</button>
    </div>
    <DailyQuestPanel daily={daily} onComplete={onDailyComplete}/>
    {/* Stats */}
    <div className="panel"><div className="pi">
      <div className="ptitle">Attributes</div>
      <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
        <div style={{flex:1}}>
          {Object.keys(stats).map(k=>(
            <div key={k} className="srow">
              <span className="slbl" style={{color:SC[k]}}>{k}</span>
              <div style={{flex:1}}><div className="sbg"><div className="sfill" style={{width:`${Math.min(stats[k],200)/2}%`,background:SC[k],boxShadow:`0 0 8px ${SC[k]}80`}}/></div></div>
              <span className="sval" style={{color:SC[k]}}>{stats[k]}</span>
            </div>
          ))}
        </div>
        <div style={{flexShrink:0}}>
          <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:8,color:"#4A5070",letterSpacing:".1em",textTransform:"uppercase",textAlign:"center",marginBottom:6}}>This Week</div>
          <MuscleHeatmap cq={[]}/>
        </div>
      </div>
    </div></div>
    <SkillsPanel stats={stats} unlocked={unlockedSkills}/>
    <EquipmentPanel equipped={equipped} setEquipped={setEquipped} stats={stats} rank={rank} completedCount={completedCount}/>
    <OneRMPanel uw={uw} unit={unit} oneRMHistory={oneRMHistory} setOneRMHistory={setOneRMHistory}/>
    <ShareCard xp={xp} stats={stats} cq={[]} prs={prs} streak={streak} earnedTitles={earnedTitles} activeTitle={activeTitle} unlockedSkills={unlockedSkills}/>
    {/* Active quest */}
    {!activeQuest
      ? <div className="panel"><div className="pi">
          <div className="empty"><div className="ei">⚔️</div>
            <div className="et" style={{marginBottom:4}}>NO ACTIVE QUEST</div>
            <div className="et" style={{fontSize:11,marginBottom:20}}>Select a quest from the board, Hunter</div>
            <button className="btn" onClick={()=>setTab("quests")}>QUEST BOARD →</button>
          </div>
        </div></div>
      : <div className="panel"><div className="pi">
          <div className="ptitle">Active Quest · Week {week}</div>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
            <div className="rbadge" style={{color:RC[activeQuest.rank],borderColor:RC[activeQuest.rank],boxShadow:`0 0 8px ${RC[activeQuest.rank]}40`}}>{activeQuest.rank}</div>
            <div style={{flex:1,fontFamily:"Orbitron,sans-serif",fontSize:13,fontWeight:700}}>{activeQuest.name}</div>
            <button className="btn-g btn-sm" onClick={()=>{setActiveQuest(null);setSetLogs([]);setExpEx(null);setXPA(new Set());}}>QUIT</button>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>
            <span>Progress</span><span>{doneCount}/{exs.length}</span>
          </div>
          <div className="xpbg" style={{marginBottom:12}}>
            <div className="xpfill" style={{width:`${qpct}%`,background:"linear-gradient(90deg,#9B5CF6,#3D8BFF)"}}/>
          </div>
          {exs.map((ex,i)=>{
            const done=exDone(i),expanded=expandedEx===i;
            const wt=calcWeight(ex.name,uw,week,activeQuest.hyper,unit,qStats,activeQuest.id);
            return <div key={i}>
              <div className="exrow" onClick={()=>setExpEx(expanded?null:i)}>
                <div className={`excheck ${done?"done":""}`}>{done?"✓":""}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div className={`exname ${done?"done":""}`}>{ex.name}</div>
                  <div className="exdetail">{ex.sets}×{ex.reps} {expanded?"▲":"▼"}</div>
                </div>
                {wt&&<div style={{textAlign:"right",flexShrink:0,minWidth:58}}>
                  <div className="exw">{wt.display}</div>
                  {wt.label&&<div className="exwlbl">{wt.label}</div>}
                  <div className="exwn">{wt.next}</div>
                </div>}
                <span className="stat-pill" style={{color:SC[ex.stat],borderColor:`${SC[ex.stat]}40`,background:`${SC[ex.stat]}10`}}>{ex.stat}</span>
                {ex.rest>0&&<button className="tbtn" onClick={e=>{e.stopPropagation();setTimerDur(ex.rest);setTab("recovery");}}>⏱</button>}
              </div>
              {expanded&&setLogs[i]&&<SetTracker ex={ex} defaultWeight={wt?wt.display.replace(/[^0-9.]/g,""):""} onAllDone={()=>handleExDone(i)} prs={prs} onPR={handlePR}/>}
            </div>;
          })}
          {allDone&&<div style={{marginTop:12}}><button className="btn" style={{width:"100%"}} onClick={finish}>◈ COMPLETE QUEST ◈</button></div>}
        </div></div>
    }
  </div>;
}

// ── Quests Tab ────────────────────────────────────────────────────────────────
function QuestsTab({quests,setQuests,activeQuest,setActiveQuest,setSetLogs,setExpEx,setXPA,uw,week,unit,qStats,setNQ,bossState,setBossState,onBossDamage,completedGates,setCompletedGates,addXP,soundOn}){
  const [editId,setEditId]=useState(null),[addTo,setAddTo]=useState(null);
  const [locUW,setLocUW]=useState(uw||{});
  const [showGateCin,setShowGateCin]=useState(null);
  const gate=getDungeonGate();

  function removeEx(qid,idx){setQuests(qs=>qs.map(q=>q.id===qid?{...q,exercises:q.exercises.filter((_,i)=>i!==idx)}:q));}
  function addEx(qid,ex){setQuests(qs=>qs.map(q=>q.id===qid?{...q,exercises:[...q.exercises,ex]}:q));}
  function startQuest(q){setSetLogs(q.exercises.map(ex=>Array.from({length:ex.sets},()=>({weight:"",reps:"",done:false,isPR:false}))));setActiveQuest(q);setExpEx(null);setXPA(new Set());}

  function startGate(g){
    setShowGateCin(g);
    if(soundOn)playSound("gate");
  }
  function onGateCinDone(){
    const g=showGateCin;setShowGateCin(null);
    const q={id:Date.now(),name:g.name,rank:g.rank,tag:g.tag,hyper:false,exercises:g.exercises,isGate:true,gateXpBonus:g.xpBonus};
    startQuest(q);
    setCompletedGates(prev=>[...prev.filter(x=>x!==g.gateId),g.gateId]);
  }
  return <div>
    {showGateCin&&<GateCinematic gate={showGateCin} onDone={onGateCinDone}/>}
    {addTo&&<AddExSheet questId={addTo.id} isHyper={addTo.hyper} onAdd={addEx} onClose={()=>setAddTo(null)} uw={locUW} setUW={setLocUW}/>}
    <DungeonGateCard gate={gate} onStart={startGate} completedGates={completedGates||[]}/>
    <BossRaidPanel bossState={bossState} setBossState={setBossState} setNotifQ={setNQ} onDamage={onBossDamage}/>
    <div style={{height:1,background:"linear-gradient(90deg,transparent,rgba(61,139,255,.2),transparent)",margin:"4px 0 14px"}}/>
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",letterSpacing:".08em",marginBottom:14}}>▶ SELECT YOUR QUEST · WEEK {week}</div>
    {quests.map(q=>{
      const rc=RC[q.rank],isActive=activeQuest?.id===q.id,isEditing=editId===q.id;
      const qs=qStats[q.id],scNote=qs&&qs.sessions>=2?(qs.avgC<.75?" ↓":qs.avgC>=1?" ↑":""):"";
      return <div key={q.id} className={`qcard ${isActive?"active-q":""} ${isEditing?"editing":""}`} style={{borderColor:isActive?rc:isEditing?"rgba(61,139,255,.5)":"rgba(61,139,255,.2)"}}>
        <div style={{position:"absolute",top:-1,left:-1,width:8,height:8,borderTop:`2px solid ${rc}`,borderLeft:`2px solid ${rc}`}}/>
        <div style={{position:"absolute",bottom:-1,right:-1,width:8,height:8,borderBottom:`2px solid ${rc}`,borderRight:`2px solid ${rc}`}}/>
        <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:10}}>
          <div className="rbadge" style={{color:rc,borderColor:rc,boxShadow:`0 0 8px ${rc}40`}}>{q.rank}</div>
          <div style={{flex:1}}>
            <div className="qname" style={{color:rc}}>{q.name}{scNote&&<span style={{fontSize:9,marginLeft:4,color:scNote.includes("↓")?"#FF4D6D":"#34D399"}}>{scNote}</span>}</div>
            <div className="qtag">{q.tag}</div>
          </div>
          <button className="btn-g btn-sm" style={{borderColor:isEditing?"#FF4D6D":"rgba(61,139,255,.5)",color:isEditing?"#FF4D6D":"#3D8BFF"}} onClick={()=>setEditId(isEditing?null:q.id)}>{isEditing?"DONE":"EDIT"}</button>
        </div>
        <div style={{marginBottom:10}}>
          {q.exercises.map((ex,i)=>{const w=calcWeight(ex.name,uw,week,q.hyper,unit,qStats,q.id);
            return <div key={i} className="qex"><span>{ex.name}</span>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>{w&&<span className="qex-w">{w.display}</span>}<span className="qex-s">{ex.sets}×{ex.reps}</span>{isEditing&&<button className="rmbtn" onClick={()=>removeEx(q.id,i)}>×</button>}</div>
            </div>;
          })}
        </div>
        {isEditing&&<button className="btn-g" style={{width:"100%",marginBottom:10,fontSize:12}} onClick={()=>setAddTo(q)}>+ ADD EXERCISE</button>}
        {q.hyper&&!isEditing&&<div style={{fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#F472B6",marginBottom:10}}>◈ HYPERTROPHY · weights auto-scaled ~72% for high-rep range</div>}
        {!isEditing&&<div style={{display:"flex",justifyContent:"flex-end"}}><button className="btn" style={{fontSize:11,padding:"7px 14px",boxShadow:`0 0 12px ${rc}30`}} onClick={()=>startQuest(q)}>{isActive?"▸ ACTIVE":"▸ START QUEST"}</button></div>}
      </div>;
    })}
  </div>;
}

// ── Log Tab ───────────────────────────────────────────────────────────────────
function LogTab({cq,xp,prs,streak,unit}){
  const rank=getRank(xp),lv=getLevel(xp),rc=RC[rank];
  const weekAgo=Date.now()-7*86400000;
  const weeklyQ=cq.filter(q=>q.id>weekAgo);
  const volMax=Math.max(1,...["Push","Pull","Legs"].map(g=>weeklyQ.filter(q=>q.group===g).reduce((a,q)=>a+q.totalSets,0)));
  const volData=["Push","Pull","Legs"].map(g=>({g,sets:weeklyQ.filter(q=>q.group===g).reduce((a,q)=>a+q.totalSets,0),color:g==="Push"?"#60A5FA":g==="Pull"?"#F472B6":"#34D399"}));
  const prEntries=Object.entries(prs);
  return <div>
    <div className="panel"><div className="pi">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>QUESTS DONE</div><div style={{fontFamily:"Orbitron,sans-serif",fontSize:28,fontWeight:900,color:rc,textShadow:`0 0 16px ${rc}50`}}>{cq.length}</div></div>
        <div style={{textAlign:"center"}}><div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>STREAK</div><div style={{fontFamily:"Orbitron,sans-serif",fontSize:28,fontWeight:900,color:"#F5A623",textShadow:"0 0 16px rgba(245,166,35,.5)"}}>{streak.count}🔥</div></div>
        <div style={{textAlign:"right"}}><div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginBottom:4}}>RANK · LV</div><div style={{fontFamily:"Orbitron,sans-serif",fontSize:28,fontWeight:900,color:rc,textShadow:`0 0 16px ${rc}50`}}>{rank}·{lv}</div></div>
      </div>
    </div></div>
    <div className="panel"><div className="pi">
      <div className="ptitle">Weekly Volume</div>
      {volData.map(v=>(<div key={v.g} style={{marginBottom:10}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#E8EEFF",fontWeight:600}}>{v.g}</span><span style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:v.color}}>{v.sets} sets</span></div>
        <div className="vol-bg"><div className="vol-fill" style={{width:`${(v.sets/volMax)*100}%`,background:v.color,boxShadow:`0 0 6px ${v.color}70`}}/></div>
      </div>))}
      {weeklyQ.length===0&&<div className="et" style={{padding:"8px 0"}}>No quests completed this week</div>}
    </div></div>
    {prEntries.length>0&&<div className="panel"><div className="pi">
      <div className="ptitle">Personal Records</div>
      {prEntries.map(([name,pr])=>(
        <div key={name} className="pr-row">
          <div><div style={{fontSize:13,fontWeight:600}}>{name}</div><div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",marginTop:1}}>{pr.date}</div></div>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:16,fontWeight:700,color:"#F5A623",textShadow:"0 0 8px rgba(245,166,35,.4)"}}>★ {pr.weight}{unit}</div>
        </div>
      ))}
    </div></div>}
    {cq.length>0&&<div className="panel"><div className="pi">
      <div className="ptitle">Shadow Army · {cq.length} Raised</div>
      <div className="shadow-scroll">
        {cq.map((q,i)=>{const rc2=RC[q.rank];return <div key={q.id} className="shadow-card">
          <svg viewBox="0 0 80 80" width="44" height="44" style={{margin:"0 auto 4px",display:"block"}}>
            <polygon points="68,40 54,66.4 26,66.4 12,40 26,13.6 54,13.6" fill="none" stroke="#3D8BFF" strokeWidth="1" opacity=".25"/>
            <path d={sigilPath(i)} fill="none" stroke={rc2} strokeWidth="1.5" opacity=".85"/>
            <text x="40" y="45" textAnchor="middle" fontSize="18" fill={rc2}>{sIcon(i)}</text>
          </svg>
          <div style={{fontFamily:"Orbitron,sans-serif",fontSize:9,fontWeight:700,color:"#3D8BFF",marginBottom:2,lineHeight:1.1}}>{sName(i)}</div>
          <div className="rbadge" style={{color:rc2,borderColor:rc2,fontSize:9,width:20,height:20,margin:"0 auto 2px"}}>{q.rank}</div>
          <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:8,color:"#4A5070"}}>{q.date}</div>
        </div>;})}
      </div>
    </div></div>}
    {cq.length>0&&<>
      <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:10,color:"#4A5070",letterSpacing:".1em",marginBottom:8}}>— BATTLE LOG —</div>
      {cq.map(q=>{const rc2=RC[q.rank];return <div key={q.id} className="logitem">
        <div className="ldate">{q.date}{q.week?` · WK ${q.week}`:""}</div>
        <div className="lname" style={{color:rc2}}>{q.name}</div>
        <div className="lstats"><span><strong>{q.exercises}</strong> ex</span><span><strong>{q.totalSets}</strong> sets</span><span><strong>+{q.xpGained}</strong> XP</span><div className="rbadge" style={{color:rc2,borderColor:rc2,fontSize:9,width:20,height:20}}>{q.rank}</div></div>
      </div>;})}
    </>}
    {cq.length===0&&<div className="empty" style={{paddingTop:60}}><div className="ei">📜</div><div className="et" style={{marginBottom:4}}>NO QUESTS COMPLETED</div><div className="et" style={{fontSize:11}}>Your legend has yet to be written</div></div>}
  </div>;
}

// ── Body Tab ──────────────────────────────────────────────────────────────────
function BodyTab({measurements,setMeasurements,unit}){
  const [form,setForm]=useState({weight:"",chest:"",arms:"",waist:""});
  const u=unit,cm=unit==="lbs"?"in":"cm";
  function addEntry(){if(!form.weight)return;const d=new Date();const ds=`${WDAYS[d.getDay()]} ${d.getDate()}/${d.getMonth()+1}`;setMeasurements(m=>[{id:Date.now(),date:ds,...Object.fromEntries(Object.entries(form).map(([k,v])=>[k,parseFloat(v)||null]))},...m].slice(0,30));setForm({weight:"",chest:"",arms:"",waist:""});}
  const wData=measurements.filter(m=>m.weight).slice(0,10).reverse();
  const wMin=Math.min(...wData.map(m=>m.weight)),wMax=Math.max(...wData.map(m=>m.weight)),wRange=wMax-wMin||1;
  const W=280;
  return <div>
    <div className="panel"><div className="pi">
      <div className="ptitle">Physical Analysis</div>
      <div className="meas-form">
        <div className="meas-field"><div className="mlbl">Weight ({u})</div><input className="minput" type="number" min="0" placeholder="—" value={form.weight} onChange={e=>setForm(f=>({...f,weight:e.target.value}))}/></div>
        <div className="meas-field"><div className="mlbl">Chest ({cm})</div><input className="minput" type="number" min="0" placeholder="—" value={form.chest} onChange={e=>setForm(f=>({...f,chest:e.target.value}))}/></div>
        <div className="meas-field"><div className="mlbl">Arms ({cm})</div><input className="minput" type="number" min="0" placeholder="—" value={form.arms} onChange={e=>setForm(f=>({...f,arms:e.target.value}))}/></div>
        <div className="meas-field"><div className="mlbl">Waist ({cm})</div><input className="minput" type="number" min="0" placeholder="—" value={form.waist} onChange={e=>setForm(f=>({...f,waist:e.target.value}))}/></div>
      </div>
      <button className="btn" style={{width:"100%"}} onClick={addEntry}>◈ LOG MEASUREMENTS</button>
    </div></div>
    {wData.length>1&&<div className="panel"><div className="pi">
      <div className="ptitle">Weight Trend</div>
      <svg viewBox={`0 0 ${W} 60`} width="100%" height="60">
        {wData.map((m,i)=>{
          const x=i*(W-20)/(wData.length-1)+10;
          const y=52-(m.weight-wMin)/wRange*42;
          return <g key={m.id}>
            {i>0&&(()=>{const pm=wData[i-1];const px=(i-1)*(W-20)/(wData.length-1)+10;const py=52-(pm.weight-wMin)/wRange*42;return <line x1={px} y1={py} x2={x} y2={y} stroke="#3D8BFF" strokeWidth="2" opacity=".8"/>;})()}
            <circle cx={x} cy={y} r="3" fill="#3D8BFF"/>
            <text x={x} y={y-7} textAnchor="middle" fontSize="8" fill="#4A5070">{m.weight}</text>
          </g>;
        })}
      </svg>
    </div></div>}
    {measurements.length>0&&<div className="panel"><div className="pi">
      <div className="ptitle">History</div>
      <div style={{display:"grid",gridTemplateColumns:"64px 1fr 1fr 1fr 1fr",gap:4,fontFamily:"Share Tech Mono,monospace",fontSize:9,color:"#4A5070",marginBottom:8,letterSpacing:".06em"}}>
        <span>DATE</span><span style={{textAlign:"center"}}>WT</span><span style={{textAlign:"center"}}>CHEST</span><span style={{textAlign:"center"}}>ARMS</span><span style={{textAlign:"center"}}>WAIST</span>
      </div>
      {measurements.slice(0,8).map(m=>(
        <div key={m.id} className="mrow">
          <span className="mdate">{m.date}</span>
          <span className="mval">{m.weight||"—"}</span><span className="mval">{m.chest||"—"}</span><span className="mval">{m.arms||"—"}</span><span className="mval">{m.waist||"—"}</span>
        </div>
      ))}
    </div></div>}
    {measurements.length===0&&<div className="empty" style={{paddingTop:40}}><div className="ei">📊</div><div className="et" style={{marginBottom:4}}>NO DATA YET</div><div className="et" style={{fontSize:11}}>Log your first measurement above</div></div>}
  </div>;
}

// ── Recovery Tab ──────────────────────────────────────────────────────────────
function RecoveryTab({init}){
  const [dur,setDur]=useState(init||60),[left,setLeft]=useState(init||60),[run,setRun]=useState(false),[done,setDone]=useState(false);
  const ref=useRef();
  useEffect(()=>{if(init){setDur(init);setLeft(init);setRun(true);setDone(false);}},[init]);
  useEffect(()=>{if(run){ref.current=setInterval(()=>setLeft(t=>{if(t<=1){clearInterval(ref.current);setRun(false);setDone(true);return 0;}return t-1;}),1000);}else clearInterval(ref.current);return()=>clearInterval(ref.current);},[run]);
  function sel(v){setDur(v);setLeft(v);setRun(false);setDone(false);}
  function tog(){if(done){setLeft(dur);setDone(false);setRun(true);}else setRun(r=>!r);}
  const R=88,circ=2*Math.PI*R,dash=circ*(left/dur);
  const stroke=done?"#FF4D6D":run?"#3D8BFF":"#9B5CF6";
  return <div>
    <div style={{fontFamily:"Share Tech Mono,monospace",fontSize:11,color:"#4A5070",letterSpacing:".08em",marginBottom:20}}>▶ RECOVERY PROTOCOL — REST BETWEEN SETS</div>
    <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap",marginBottom:20}}>
      {PRESETS.map(p=> <button key={p.val} className={`tpreset ${dur===p.val?"sel":""}`} onClick={()=>sel(p.val)}>{p.label}</button>)}
    </div>
    <div className="panel"><div className="pi" style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
      <div className="twrap">
        <svg width="220" height="220" viewBox="0 0 220 220">
          <circle cx="110" cy="110" r={R} fill="none" stroke="rgba(255,255,255,.04)" strokeWidth="10"/>
          <circle cx="110" cy="110" r={R} fill="none" stroke="rgba(61,139,255,.08)" strokeWidth="10"/>
          <circle cx="110" cy="110" r={R} fill="none" stroke={stroke} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${dash} ${circ}`} style={{filter:`drop-shadow(0 0 8px ${stroke})`,transition:"stroke-dasharray .8s linear,stroke .3s"}}/>
        </svg>
        <div className="toverlay">
          <div className="tbig" style={{color:done?"#FF4D6D":"#E8EEFF"}}>{fmtTime(left)}</div>
          <div className="tsub" style={{color:done?"#FF4D6D":run?"#3D8BFF":"#4A5070"}}>{done?"COMPLETE":run?"RECOVERING":"STANDBY"}</div>
        </div>
      </div>
      <div style={{display:"flex",gap:10}}>
        <button className="btn-g" onClick={()=>{setRun(false);setDone(false);setLeft(dur);}}>RESET</button>
        <button className="btn" style={{minWidth:110}} onClick={tog}>{done?"RESTART":run?"PAUSE":"START"}</button>
      </div>
      {done&&<div style={{marginTop:18,fontFamily:"Share Tech Mono,monospace",fontSize:12,color:"#3D8BFF",textAlign:"center"}}>◈ RECOVERY COMPLETE — RESUME TRAINING ◈</div>}
    </div></div>
  </div>;
}

// ── Main App ──────────────────────────────────────────────────────────────────
function SoloGym(){
  const [tab,setTab]=useState("status");
  const [xp,setXP]=usePersist("sg-xp",0);
  const [stats,setStats]=usePersist("sg-stats",{STR:10,VIT:10,AGI:10,END:10});
  const [unlockedSkills,setUS]=usePersist("sg-skills",[]);
  const [quests,setQuests]=usePersist("sg-quests",()=>INIT_QUESTS.map(q=>({...q,exercises:[...q.exercises]})));
  const [activeQuest,setAQ]=useState(null);
  const [cq,setCQ]=usePersist("sg-cq",[]);
  const [setLogs,setSetLogs]=useState([]);
  const [expandedEx,setExpEx]=useState(null);
  const [xpAwarded,setXPA]=useState(new Set());
  const [prs,setPRs]=usePersist("sg-prs",{});
  const [streak,setStreak]=usePersist("sg-streak",{count:0,lastDate:""});
  const [daily,setDaily]=usePersist("sg-daily",{date:"",done:false});
  const [timerDur,setTimerDur]=useState(null);
  const [notifQueue,setNQ]=useState([]);
  const [notif,setNotif]=useState(null);
  const [lf,setLF]=useState(false);
  const [toasts,setToasts]=useState([]);
  const [week,setWeek]=usePersist("sg-week",1);
  const [uw,setUW]=usePersist("sg-weights",null);
  const [unit,setUnit]=usePersist("sg-unit","kg");
  const [showSetup,setShowSetup]=useState(false);
  const [rankCin,setRankCin]=useState(null);
  const [showParticles,setShowPart]=useState(false);
  const [equipped,setEquipped]=usePersist("sg-equipped",[]);
  const [earnedTitles,setET]=usePersist("sg-titles",[]);
  const [activeTitle,setActiveTitle]=usePersist("sg-active-title",null);
  const [measurements,setMeasurements]=usePersist("sg-meas",[]);
  const [qStats,setQStats]=usePersist("sg-qstats",{});
  const [lastWorkout,setLastWorkout]=usePersist("sg-last-workout","");
  const [bossState,setBossState]=usePersist("sg-boss",{id:"cerberus",hp:500,contributions:[]});
  const [whoopTokens,setWhoopTokens]=usePersist("sg-whoop-tokens",null);
  const [whoopData,setWhoopData]=useState(null);
  const [whoopFetching,setWhoopFetching]=useState(false);
  const [soundOn,setSoundOn]=usePersist("sg-sound",true);
  const [completedGates,setCompletedGates]=usePersist("sg-gates",[]);
  const [oneRMHistory,setOneRMHistory]=usePersist("sg-orm",[]);
  const [penaltyDone,setPenaltyDone]=usePersist("sg-penalty-done","");
  const prevRank=useRef(getRank(xp));

  // ── WHOOP helpers ─────────────────────────────────────────────────────────
  function getWhoopRecoveryScore(){
    const rec=whoopData?.recovery?.records?.[0];
    return rec?.score?.recovery_score!=null?Math.round(rec.score.recovery_score):null;
  }
  function getWhoopXPMultiplier(){
    const s=getWhoopRecoveryScore();
    if(s==null)return 1;
    if(s>=67)return 1.5;
    if(s>=34)return 1.0;
    return 0.75;
  }

  async function fetchWhoopData(tokens){
    const t=tokens||whoopTokens;
    if(!t?.refresh_token)return;
    setWhoopFetching(true);
    try{
      const res=await fetch("/.netlify/functions/whoop-data",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({refresh_token:t.refresh_token}),
      });
      if(!res.ok){
        if(res.status===401){setWhoopTokens(null);setWhoopData(null);}
        return;
      }
      const data=await res.json();
      if(data.new_refresh_token){setWhoopTokens({...t,refresh_token:data.new_refresh_token});}
      setWhoopData(data);
    }catch(e){console.error("WHOOP fetch error",e);}
    finally{setWhoopFetching(false);}
  }

  function connectWhoop(){
    const clientId=window.__WHOOP_CLIENT_ID||"";
    const redirectUri=window.location.origin+"/.netlify/functions/whoop-callback";
    const scope="read:recovery read:sleep read:workout read:cycles read:body_measurement offline";
    const url=`https://api.prod.whoop.com/oauth/oauth2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${encodeURIComponent(scope)}&response_type=code`;
    const popup=window.open(url,"whoop-auth","width=500,height=700,scrollbars=yes");
    if(!popup)alert("Please allow popups for this site to connect WHOOP.");
  }

  function disconnectWhoop(){setWhoopTokens(null);setWhoopData(null);}

  // Listen for OAuth popup message
  useEffect(()=>{
    function onMsg(e){
      if(!e.data||e.data.type!=="whoop_auth")return;
      const tokens={access_token:e.data.access_token,refresh_token:e.data.refresh_token};
      setWhoopTokens(tokens);
      fetchWhoopData(tokens);
      setNQ(q=>[...q,{title:"WHOOP CONNECTED",color:"#34D399",desc:"Your biometric data is now synced.\nRecovery score affects your XP multiplier.",reward:"Live recovery tracking active"}]);
    }
    window.addEventListener("message",onMsg);
    return()=>window.removeEventListener("message",onMsg);
  },[]);

  // Auto-fetch on load if we have tokens
  useEffect(()=>{if(whoopTokens?.refresh_token)fetchWhoopData();},[]);

  // Notif queue processor
  useEffect(()=>{if(!notif&&notifQueue.length>0){setNotif(notifQueue[0]);setNQ(q=>q.slice(1));if(soundOn)playSound("notif");}},[notif,notifQueue]);

  // Title checker
  useEffect(()=>{
    const rank=getRank(xp),prCount=Object.keys(prs).length;
    const newT=ALL_TITLES.filter(t=>{
      if(earnedTitles.includes(t.id))return false;
      const u=t.unlock;
      if(u.type==="quests")return cq.length>=u.val;
      if(u.type==="streak")return streak.count>=u.val;
      if(u.type==="prs")return prCount>=u.val;
      if(u.type==="allstats")return Object.values(stats).every(v=>v>=u.val);
      if(u.type==="rank")return RANKS.indexOf(rank)>=RANKS.indexOf(u.rank);
      return false;
    });
    if(newT.length>0){
      const ids=newT.map(t=>t.id);
      setET(e=>[...e,...ids]);
      if(!activeTitle&&ids.length)setActiveTitle(ids[0]);
      newT.forEach(t=>setNQ(q=>[...q,{title:"TITLE UNLOCKED",color:"#F5A623",desc:`${t.icon} ${t.name}\n${t.desc}`,reward:"New title available"}]));
    }
  },[cq.length,streak.count,Object.keys(prs).length]);

  function addXP(amount,stat){
    const mult=getWhoopXPMultiplier();
    const final=Math.round(amount*mult);
    setXP(x=>{
    const nx=x+final,pl=getLevel(x),nl=getLevel(nx);
      if(nl>pl){setLF(true);setTimeout(()=>setLF(false),700);setShowPart(true);if(soundOn)setTimeout(()=>{playSound("levelup");haptic([100,50,100,50,300]);},200);}
      const pr=getRank(x),nr=getRank(nx);
      if(nr!==pr&&RANKS.indexOf(nr)>RANKS.indexOf(pr)){
        setTimeout(()=>setRankCin(nr),300);
        prevRank.current=nr;
      }
      return nx;
    });
    if(stat){
      setStats(s=>{
        const ns={...s,[stat]:s[stat]+1};
        SKILLS.forEach(sk=>{if(ns[sk.stat]>=sk.threshold&&!unlockedSkills.includes(sk.name)){setUS(u=>[...u,sk.name]);setNQ(q=>[...q,{title:"SKILL UNLOCKED",color:"#9B5CF6",desc:`${sk.icon} ${sk.name}\n${sk.desc}`,reward:"New passive ability acquired"}]);}});
        return ns;
      });
    }
    const id=Date.now()+Math.random();
    setToasts(t=>[...t,{id,amount:final,stat}]);
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),2500);
  }

  function handleSetActiveQuest(q){setAQ(q);}

  function handleCQ(fn){
    setCQ(prev=>{
      const next=typeof fn==="function"?fn(prev):fn;
      const today=todayStr(),yesterday=new Date(Date.now()-86400000).toDateString();
      setStreak(s=>{if(s.lastDate===today)return s;if(s.lastDate===yesterday)return{count:s.count+1,lastDate:today};return{count:1,lastDate:today};});
      setLastWorkout(today);
      if(next.length>prev.length){
        const newest=next[0];
        setQStats(qs=>{const old=qs[newest.id]||{sessions:0,totalC:0};const sessions=old.sessions+1;const totalC=old.totalC+(newest.completion||1);return{...qs,[newest.id]:{sessions,totalC,avgC:totalC/sessions}};});
      }
      return next;
    });
  }

  function handleDailyComplete(){const dq=getDailyQuest();setDaily({date:todayStr(),done:true});addXP(dq.xp,"VIT");setNQ(q=>[...q,{title:"DAILY QUEST COMPLETE",color:"#F5A623",desc:"Discipline rewarded, Hunter.\nThe System is watching your progress.",reward:`+${dq.xp} XP`}]);}
  function handleSetupDone(w,u){setUW(w);setUnit(u);setShowSetup(false);}
  function handleBossDamage(dmg){addXP(Math.floor(dmg/10),"END");}

  const daysIdle=lastWorkout?Math.floor((Date.now()-new Date(lastWorkout).getTime())/86400000):0;
  const penaltyActive=daysIdle>=3&&penaltyDone!==todayStr();

  function handlePenaltyStart(){
    const q={...PENALTY_QUEST,id:Date.now()};
    setSetLogs(q.exercises.map(ex=>Array.from({length:ex.sets},()=>({weight:"",reps:"",done:false,isPR:false}))));
    setAQ(q);setPenaltyDone(todayStr());setTab("status");
    setNQ(nq=>[...nq,{title:"PENALTY QUEST ACTIVE",color:"#FF4D6D",desc:"The System has assigned your punishment.\nComplete it to restore full access.",reward:"System restrictions lifted on completion"}]);
  }

  const titles={
    status:<>HUNTER <span className="ac">STATUS</span></>,
    quests:<>QUEST <span className="ac">BOARD</span></>,
    log:<>BATTLE <span className="ac">LOG</span></>,
    body:<>PHYSICAL <span className="ac">ANALYSIS</span></>,
    recovery:<>RECOVERY <span className="ac">PROTOCOL</span></>,
  };

  return <>
    <style>{css}</style>
    <div className="app">
      <Stars/>
      {lf&&<div className="lflash"/>}
      {showParticles&&<ParticleBurst onDone={()=>setShowPart(false)}/>}
      {rankCin&&<RankCinematic rank={rankCin} onDone={()=>setRankCin(null)}/>}
      {toasts.map((t,i)=> <div key={t.id} className="toast" style={{top:`${80+i*42}px`}}>+{t.amount} XP{t.stat?` · ${t.stat} ↑`:""}</div>)}
      <Notif n={notif} close={()=>setNotif(null)}/>
      {(!uw&&!showSetup||showSetup)&&<Setup onDone={handleSetupDone} existing={showSetup?{weights:uw,unit}:null}/>}

      <div className="hdr">
        <div className="sys-badge">System Online</div>
        <div className="hdr-title">{titles[tab]}</div>
      </div>

      <div className="scroll">
        {tab==="status"&&<StatusTab
          xp={xp} stats={stats} unlockedSkills={unlockedSkills}
          activeQuest={activeQuest} setActiveQuest={handleSetActiveQuest}
          setCQ={handleCQ} addXP={addXP}
          setLogs={setLogs} setSetLogs={setSetLogs}
          prs={prs} setPRs={setPRs}
          expandedEx={expandedEx} setExpEx={setExpEx}
          xpAwarded={xpAwarded} setXPA={setXPA}
          setTab={setTab} setTimerDur={v=>{setTimerDur(v);setTab("recovery");}}
          setNQ={setNQ} setLF={setLF}
          uw={uw} qStats={qStats} week={week} setWeek={setWeek} unit={unit}
          onEditW={()=>setShowSetup(true)}
          streak={streak} daily={daily} onDailyComplete={handleDailyComplete}
          equipped={equipped} setEquipped={setEquipped}
          earnedTitles={earnedTitles} activeTitle={activeTitle} setActiveTitle={setActiveTitle}
          completedCount={cq.length} lastWorkout={lastWorkout}
          bossState={bossState} setBossState={setBossState}
          whoopTokens={whoopTokens} whoopData={whoopData}
          onWhoopConnect={connectWhoop} onWhoopFetch={()=>fetchWhoopData()}
          onWhoopDisconnect={disconnectWhoop} whoopFetching={whoopFetching}
          soundOn={soundOn} setSoundOn={setSoundOn}
          oneRMHistory={oneRMHistory} setOneRMHistory={setOneRMHistory}
          completedGates={completedGates}
          penaltyActive={penaltyActive} onPenaltyStart={handlePenaltyStart}/>}

        {tab==="quests"&&<QuestsTab
          quests={quests} setQuests={setQuests}
          activeQuest={activeQuest} setActiveQuest={setAQ}
          setSetLogs={setSetLogs} setExpEx={setExpEx} setXPA={setXPA}
          uw={uw} week={week} unit={unit} qStats={qStats}
          setNQ={setNQ} bossState={bossState} setBossState={setBossState}
          onBossDamage={handleBossDamage}
          completedGates={completedGates} setCompletedGates={setCompletedGates}
          addXP={addXP} soundOn={soundOn}/>}

        {tab==="log"&&<LogTab cq={cq} xp={xp} prs={prs} streak={streak} unit={unit}/>}
        {tab==="body"&&<BodyTab measurements={measurements} setMeasurements={setMeasurements} unit={unit}/>}
        {tab==="recovery"&&<RecoveryTab key={timerDur} init={timerDur}/>}
      </div>

      <nav className="nav">
        {NAV.map(n=> <button key={n.id} className={`nav-btn ${tab===n.id?"active":""}`} onClick={()=>setTab(n.id)}>
          <span className="nav-icon">{n.icon}</span>
          <span className="nav-lbl">{n.label}</span>
          {tab===n.id&&<div className="ndot"/>}
        </button>)}
      </nav>
    </div>
  </>;
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(SoloGym));
</script>
</body>
</html>
