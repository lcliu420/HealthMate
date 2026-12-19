export const days = ['05.12','05.13','05.14','05.15','05.16','05.17','05.18']
export const weekdays = ['周一','周二','周三','周四','周五','周六','周日']
export type Meal = { time: string; slot: string; food: string; kcal: number | null; macros: [number,number,number] | null; source: string }
export type Day = { meals: Meal[]; activity?: { name: string; duration: number; time: string } }
export const people = [
  { name:'lcliu', initial:'夏', goal:'保持体重', height:168, age:28, target:60, weights:[62.4,62.1,62.2,61.8,62,61.7,61.8], targets:[1900,95,65,235], preference:'偏爱清淡口味', diet:'午餐选择谷物、蔬菜与蛋白质的组合', move:'傍晚安排一次户外步行' },
  { name:'陈舟', initial:'舟', goal:'增肌', height:178, age:31, target:75, weights:[72,72.2,72.1,72.4,72.3,72.6,72.5], targets:[2400,125,80,295], preference:'习惯下班后训练', diet:'训练日安排规律的正餐', move:'下班后安排力量训练' }
]
const meal=(time:string,slot:string,food:string,kcal:number|null,macros:Meal['macros'],source='食物数据库'):Meal=>({time,slot,food,kcal,macros,source})
const first:Day[]=[
 {meals:[meal('12:20','午餐','糙米饭与菌菇鸡肉',580,[32,17,74])]},
 {meals:[],activity:{name:'户外步行',duration:25,time:'18:20'}},
 {meals:[meal('08:00','早餐','燕麦酸奶碗',340,[14,9,50])]},
 {meals:[]},
 {meals:[meal('12:15','午餐','食堂双拼饭',610,[30,20,78],'AI 估算')]},
 {meals:[],activity:{name:'慢跑',duration:35,time:'09:00'}},
 {meals:[meal('08:10','早餐','燕麦、牛奶与蓝莓',365,[16,11,50]),meal('12:30','午餐','香煎鸡胸肉配糙米饭',625,[38,18,78]),meal('15:40','加餐','酸奶与一小把坚果',258,[12,14,21],'AI 估算'),meal('15:45','加餐','自制果蔬汁',null,null,'份量待补充')],activity:{name:'户外步行',duration:32,time:'07:20'}}
]
export function weekFor(person:number):Day[] {
 if(person===0)return first
 return [{meals:[]},{meals:[meal('12:00','午餐','番茄牛肉饭',650,[36,18,86])]},{meals:[]},{meals:[],activity:{name:'力量训练',duration:40,time:'19:00'}},{meals:[]},{meals:[]},{meals:[meal('08:30','早餐','鸡蛋、吐司与牛奶',460,[25,17,52])],activity:{name:'力量训练',duration:45,time:'18:30'}}]
}
export function sums(meals:Meal[]){return meals.reduce((total,m)=>m.macros&&m.kcal!==null?total.map((v,i)=>v+[m.kcal!,...m.macros!][i]):total,[0,0,0,0])}
export const labels=['热量','蛋白质','脂肪','碳水化合物']
export const units=['kcal','g','g','g']
export const routes=['home','chat','meals','activity','nutrition','plan','profile'] as const
export type Route=typeof routes[number]
export const titles:Record<Route,string>={home:'健康总览',chat:'健康助手',meals:'饮食记录',activity:'运动记录',nutrition:'营养分析',plan:'周计划',profile:'健康档案'}
