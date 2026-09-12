'use client';
import {useEffect,useState} from 'react';
import {HackerHero} from './components/hero/HackerHero';
import {TerminalDock} from './components/terminal/TerminalDock';
import {directories} from './components/terminal/terminalCommands';
import {NeonCursorTrail} from './components/NeonCursorTrail';
import {About} from './sections/About';
import {CyberWorld} from './sections/CyberWorld';
import {Tools} from './sections/Tools';
import {Events} from './sections/Events';
import {Team} from './sections/Team';
import {Contact} from './sections/Contact';

export default function CyberSite(){
 const [open,setOpen]=useState(false),[current,setCurrent]=useState('home'),[progress,setProgress]=useState(0);
 useEffect(()=>{let scheduled=false;const update=()=>{scheduled=false;const y=innerHeight*.35;let active='home';directories.forEach(d=>{const r=document.getElementById(d)?.getBoundingClientRect();if(r&&r.top<=y)active=d});setCurrent(active);setProgress(Math.round(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*100))};const scroll=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}};update();window.addEventListener('scroll',scroll,{passive:true});return()=>window.removeEventListener('scroll',scroll)},[]);
 useEffect(()=>{const context=(document as unknown as {modelContext?:{registerTool:(t:unknown,o:unknown)=>Promise<void>|void}}).modelContext;if(!context)return;const controller=new AbortController();try{void Promise.resolve(context.registerTool({name:'navigate_cyber_club',description:'Navigate to one of the seven Cyber Club sections.',inputSchema:{type:'object',properties:{section:{type:'string',enum:directories}},required:['section'],additionalProperties:false},annotations:{readOnlyHint:false},execute:async(input:unknown)=>{const section=(input as {section?:unknown})?.section;if(typeof section!=='string'||!directories.includes(section))throw new Error('Unknown section');document.getElementById(section)?.scrollIntoView({behavior:'instant'});setCurrent(section);await new Promise<void>(r=>requestAnimationFrame(()=>r()));return{section}}},{signal:controller.signal})).catch(()=>{})}catch{}return()=>controller.abort()},[]);
 return <><a className="skip-link" href="#about">Skip to club content</a><NeonCursorTrail/><header className="identity"><div className="logo-placeholder" aria-label="Placeholder for the final club logo">LOGO</div><div>CYBER CLUB<small>RAGHU ENGINEERING COLLEGE</small></div></header><TerminalDock open={open} setOpen={setOpen} current={current}/><main><HackerHero openTerminal={()=>setOpen(true)}/><About/><CyberWorld/><Tools/><Events/><Team/><Contact/></main><aside className="system-progress" aria-label={`System exploration ${progress}%`}><span>{current.toUpperCase()}</span><div><i style={{height:`${progress}%`}}/></div><small>{progress}%</small></aside><footer><div><b>CYBER CLUB<span>_</span></b><p>Raghu Engineering College · CSE — Cyber Security</p></div><button onClick={()=>{setOpen(true)}}>guest@cyberclub:/{current}$ <span>_</span></button><small>Learn ethically. Build responsibly.</small></footer></>
}


