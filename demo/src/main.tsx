import { useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Activity, CalendarDays, ChartNoAxesCombined, ChevronDown, CircleUserRound, HeartPulse, LayoutDashboard, LogOut, MessageCircle, Utensils } from 'lucide-react'
import { Home } from './pages/Home'
import { Workspace } from './pages/Workspace'
import { Dialog } from './components/ui'
import { days, people, routes, titles, weekdays, type Route } from './data/samples'
import './style.css'

const icons = [LayoutDashboard, MessageCircle, Utensils, Activity, ChartNoAxesCombined, CalendarDays, CircleUserRound]

function App() {
  const [route, go] = useState<Route>('home')
  const [person, setPerson] = useState(0)
  const [day, setDay] = useState(6)
  const [modal, setModal] = useState<{title:string; body:ReactNode} | null>(null)
  const [loggedIn, setLoggedIn] = useState(true)
  const show = (title:string, body:ReactNode) => setModal({title, body})
  const selectPerson = (index:number) => { setPerson(index); setDay(6); go('home'); setLoggedIn(true); setModal(null) }
  const accounts = <div className="accounts">{people.map((p,i) => <button className="row" key={p.name} onClick={()=>selectPerson(i)}><span className="avatar">{p.initial}</span><b>{p.name}</b><span className="rowEnd">{p.goal}</span></button>)}</div>
  if(!loggedIn) return <main className="login"><section className="panel"><div className="brand"><HeartPulse/> HealthMate</div><h1>选择演示账号</h1><p className="muted">使用虚构档案进入个人健康空间。</p>{accounts}</section></main>
  const props = { person, day, setDay, go, show }
  return <div className="shell">
    <aside className="sidebar"><div className="brand"><span className="brand-icon"><HeartPulse size={23}/></span><div>HealthMate<small>个人健康工作台</small></div></div><nav>{routes.map((r,i)=>{const Icon=icons[i];return <button key={r} className={'nav '+(route===r?'active':'')} onClick={()=>go(r)} aria-current={route===r?'page':undefined}><Icon size={19}/>{titles[r]}</button>})}</nav><div className="sidebarBottom"><span>静态演示 · 虚构数据</span><button className="nav" onClick={()=>setLoggedIn(false)}><LogOut size={18}/>退出演示</button></div></aside>
    <div className="main"><header className="topbar"><span>工作台 <b>/ {titles[route]}</b></span><button className="account" onClick={()=>show('切换演示账号',accounts)}><span className="avatar">{people[person].initial}</span>{people[person].name}<ChevronDown size={16}/></button></header>
    <main className="content"><div className="pageHead"><div><h1>{titles[route]}</h1><p>{route==='home'?'记录生活，了解自己的健康趋势。':'查看和浏览你的健康数据。'}</p></div><label className="dateSelect"><CalendarDays size={17}/><select value={day} onChange={e=>setDay(Number(e.target.value))} aria-label="选择日期">{days.map((d,i)=><option key={d} value={i}>{d} · {weekdays[i]}</option>)}</select></label></div>{route==='home'?<Home {...props}/>:<Workspace key={route+person} {...props} route={route}/>}</main></div>
    {modal&&<Dialog title={modal.title} onClose={()=>setModal(null)}>{modal.body}</Dialog>}
  </div>
}

createRoot(document.getElementById('root')!).render(<App/>);
