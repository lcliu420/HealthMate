import { ArrowDownRight, ArrowRight, CalendarDays, ChevronRight, Flame, Footprints, Leaf, Scale, Sparkles, Sprout, Utensils } from 'lucide-react'
import { Panel, WeightPlot } from '../components/ui'
import { days, people, sums, weekFor, weekdays } from '../data/samples'
import type { ViewProps } from '../types'

export function Home({person,day,go}:ViewProps){
 const p=people[person],week=weekFor(person),d=week[day],numbers=sums(d.meals),diff=p.weights[day]-p.weights[0]
 return <>
 <div className="hero"><div className="heroText"><div className="heroKicker"><Sprout size={16}/> 我的健康空间</div><h2>你好，{p.name.slice(1)}。</h2><p>查看今天的安排，回顾饮食与运动。</p><button onClick={()=>go('plan')}>查看周计划 <ArrowRight size={15}/></button></div>
 <svg className="landscape" viewBox="0 0 480 185" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{Array.from({length:33},(_,i)=><path key={i} d={'M -24 '+(218-i*2.5)+' C 66 '+(202-i*2.2)+' 89 '+(77-i*2.4)+' 167 '+(104-i*2)+' S 274 '+(147-i*3.7)+' 318 '+(102-i*3.1)+' S 438 '+(88-i*4.4)+' 522 '+(14-i*3.5)} fill="none" stroke={i%4===0?'#a3d4ac':'#76ad92'} strokeWidth=".85"/>)}</svg></div>
 <div className="stats">{[
  {title:'已记录摄入',icon:Flame,val:d.meals.length?numbers[0].toLocaleString():'—',unit:'kcal',hint:'每日目标 '+p.targets[0].toLocaleString()+' kcal',route:'nutrition' as const,c:'orange'},
  {title:'蛋白质摄入',icon:Utensils,val:d.meals.length?numbers[1]:'—',unit:'g',hint:'每日目标 '+p.targets[1]+' g',route:'nutrition' as const,c:'purple'},
  {title:'运动时长',icon:Footprints,val:d.activity?.duration??'—',unit:'分钟',hint:d.activity?.name??'当天暂无运动记录',route:'activity' as const,c:'green'},
  {title:'最近体重',icon:Scale,val:p.weights[day].toFixed(1),unit:'kg',hint:'管理目标 · '+p.goal,route:'profile' as const,c:'blue'}
 ].map(s=><button className="stat" onClick={()=>go(s.route)} key={s.title}><span className="statTop"><i className={'tone '+s.c}><s.icon size={17}/></i>{s.title}<ChevronRight size={14}/></span><strong>{s.val}<em>{s.unit}</em></strong><small>{s.hint}</small></button>)}</div>
 <div className="columns"><Panel title="体重趋势" sub="本周测量 · 单位 kg" action="查看档案" onAction={()=>go('profile')}><div className="chartSummary"><b>{p.weights[day].toFixed(1)} <em>kg</em></b><span><ArrowDownRight size={14}/>{diff>0?'+':''}{diff.toFixed(1)} kg 较周一</span></div><WeightPlot values={p.weights} end={day}/></Panel>
 <Panel title="今日安排" sub={'5 月 '+(12+day)+' 日 · '+weekdays[day]} action="周计划" onAction={()=>go('plan')}><div className="direction"><i className="tone green"><Leaf/></i><div><b>饮食方向</b><p>{p.diet}</p></div></div><div className="direction"><i className="tone orange"><Footprints/></i><div><b>运动方向</b><p>{p.move}</p></div></div><button className="nudge" onClick={()=>go('chat')}><Sparkles size={16}/> 向健康助手提问 <ArrowRight size={14}/></button></Panel></div>
 <Panel title="最近记录" sub={days[day]+' · 饮食与运动'} action="饮食明细" onAction={()=>go('meals')}>{[...d.meals.map(m=>({time:m.time,title:m.food,detail:m.slot,value:m.kcal===null?'份量待补充':m.kcal+' kcal',route:'meals' as const})),...(d.activity?[{time:d.activity.time,title:d.activity.name,detail:'运动',value:d.activity.duration+' 分钟',route:'activity' as const}]:[])].sort((a,b)=>b.time.localeCompare(a.time)).slice(0,3).map(r=><button className="row" onClick={()=>go(r.route)} key={r.time}><span className="stamp">{r.time}</span><b>{r.title}</b><small>{r.detail}</small><span className="rowEnd">{r.value}</span><ChevronRight size={15}/></button>)}{!d.meals.length&&!d.activity&&<p className="empty"><CalendarDays/>当天暂无记录</p>}</Panel></>
}
