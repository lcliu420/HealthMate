import type { ReactNode } from 'react'
import type { Route } from './data/samples'
export type ViewProps={ person:number; day:number; setDay:(day:number)=>void; go:(route:Route)=>void; show:(title:string,body:ReactNode)=>void }
