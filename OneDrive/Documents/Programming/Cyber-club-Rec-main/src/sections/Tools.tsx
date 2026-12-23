'use client';
import {useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {SectionTitle} from '../components/SectionTitle';
import {tools} from '../data/tools';
import {Tabs,TabsList,TabsTrigger} from '@/components/ui/tabs';

export function Tools(){const [filter,setFilter]=useState('All');return <section id="tools" className="content-section"><SectionTitle node="04" label="THE LEARNING LAB" title="Cyber arsenal." description="Know your tools. Understand their purpose. Practice only in environments you own or have permission to test."/><Tabs value={filter} onValueChange={setFilter}><TabsList className="filter-tabs">{['All','Network','Web','Analysis','Passwords','Environment','Lab'].map(c=><TabsTrigger key={c} value={c}>{c}</TabsTrigger>)}</TabsList></Tabs><div className="tools-grid">{tools.filter(t=>filter==='All'||t.category===filter).map(t=><a href={t.url} target="_blank" rel="noopener noreferrer" className="tool-card" key={t.name}><div className="tool-top"><span className="tool-mark">{t.code}</span><span className="level">{t.level} <ArrowUpRight size={14} style={{display:'inline',verticalAlign:'middle',marginLeft:'2px'}}/></span></div><h3>{t.name}</h3><p>{t.description}</p><span className="tool-category">{t.category.toUpperCase()}</span></a>)}</div></section>}

