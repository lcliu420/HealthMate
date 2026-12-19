import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
export function Panel({title,action,onAction,children,sub}:{title:string;action?:string;onAction?:()=>void;children:ReactNode;sub?:string}){
 return <section className="panel"><div className="panelHead"><div><h2>{title}</h2>{sub&&<small>{sub}</small>}</div>{action&&<button className="link" onClick={onAction}>{action}<ArrowUpRight size={15}/></button>}</div>{children}</section>
}
export function Dialog({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current;el?.showModal();return()=>el?.close()},[])
 return <dialog ref={ref} onCancel={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose()}}><div className="dialogBody"><div className="panelHead"><h2>{title}</h2><button className="icon" aria-label="关闭" onClick={onClose}><X size={18}/></button></div>{children}</div></dialog>
}
export function WeightPlot({values,end}:{values:number[];end:number}){
 const data=values.slice(0,end+1), min=Math.floor(Math.min(...values)), max=Math.ceil(Math.max(...values))
 const x=(i:number)=>44+i*77, y=(v:number)=>16+(max-v)/(max-min)*104
 const pts=data.map((v,i)=>[x(i),y(v)])
 const line=pts.reduce((s,[px,py],i)=>{if(!i)return 'M '+px+' '+py;const [lx,ly]=pts[i-1];return s+' C '+(lx+39)+' '+ly+' '+(px-39)+' '+py+' '+px+' '+py},'')
 return <svg className="plot" viewBox="0 0 540 155" role="img" aria-label={'体重趋势，最近一次 '+data.at(-1)+' 千克'}><defs><linearGradient id="area" x2="0" y2="1"><stop stopColor="#46aa80" stopOpacity=".24"/><stop offset="1" stopColor="#46aa80" stopOpacity=".01"/></linearGradient></defs>{[max,(max+min)/2,min].map(v=><g key={v}><text x="2" y={y(v)+4}>{v.toFixed(1)}</text><path d={'M40 '+y(v)+' H522'} className="gridline"/></g>)}<path d={line+' L '+x(end)+' 120 L 44 120 Z'} fill="url(#area)"/><path d={line} stroke="#278364" strokeWidth="3" fill="none"/>{pts.map(([px,py],i)=><circle key={i} cx={px} cy={py} r={i===end?5:3} fill="white" stroke="#278364" strokeWidth="2"/>)}{Array.from({length:7},(_,i)=><text key={i} x={x(i)} y="149" textAnchor="middle">05/{12+i}</text>)}</svg>
}
