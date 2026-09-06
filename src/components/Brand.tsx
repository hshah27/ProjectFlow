export function Brand({manager=false}:{manager?:boolean}){return <div className="brand"><span className="hex"/><span>ProjectFlow</span>{manager&&<small>MANAGER PORTAL</small>}</div>}
