(function(root){"use strict";
function finite(n,label){if(typeof n!=="number"||!Number.isFinite(n))throw Error(label+" must be a finite number.");return n;}
function positive(n,label){finite(n,label);if(n<=0)throw Error(label+" must be greater than zero.");return n;}
function nonnegative(n,label){finite(n,label);if(n<0)throw Error(label+" cannot be negative.");return n;}
function sign(d){if(d==="long")return 1;if(d==="short")return -1;throw Error("Select a valid direction.");}
function checked(obj){for(const n of Object.values(obj))if(!Number.isFinite(n))throw Error("Values exceed the supported numeric range.");return obj;}
function risk(x){const d=sign(x.direction),entry=finite(x.entry,"Entry"),stop=finite(x.stop,"Stop"),target=finite(x.target,"Target");
const budget=positive(x.balance,"Balance")*positive(x.risk,"Risk percentage")/100;if(x.risk>100)throw Error("Risk percentage cannot exceed 100.");
const scale=positive(x.multiplier,"Multiplier")*positive(x.conversion,"Conversion rate"),cost=nonnegative(x.cost,"Costs"),step=positive(x.step,"Quantity increment");
const sd=d*(entry-stop),td=d*(target-entry);if(sd<=0||td<=0)throw Error("Stop and target must be on opposite, correct sides of entry for the selected direction.");
const perLoss=positive(sd*scale+cost,"Stop loss per quantity"),perGain=td*scale-cost;
let count=Math.floor(budget/perLoss/step);if(!Number.isSafeInteger(count))throw Error("Quantity increment is too small for this budget.");
let quantity=count*step;if(quantity*perLoss>budget&&count>0)quantity=--count*step;
const gain=quantity*perGain,loss=quantity*perLoss;
const base=checked({budget,quantity,loss,gain,ratio:perGain/perLoss});return {...base,breakeven:perGain>0?100*perLoss/(perLoss+perGain):null};}
function pnl(x){const move=sign(x.direction)*(finite(x.exit,"Exit")-finite(x.entry,"Entry"));
const gross=move*nonnegative(x.quantity,"Quantity")*positive(x.multiplier,"Multiplier")*positive(x.conversion,"Conversion rate");
return checked({move,gross,net:gross-nonnegative(x.cost,"Costs")});}
const api={risk,pnl};if(typeof module==="object"&&module.exports)module.exports=api;root.TradingFiewCalculators=api;
if(typeof document==="undefined")return;
const format=n=>n===null?"Not achievable":new Intl.NumberFormat("en-US",{maximumSignificantDigits:12}).format(n);
function wire(id,fn,outputs,errorId){const form=document.getElementById(id),error=document.getElementById(errorId);if(!form)return;
function calculate(){error.textContent="";try{const x={};for(const [key,value] of new FormData(form)){x[key]=key==="direction"?value:value.trim()===""?NaN:Number(value);}const result=fn(x);
for(const name of outputs){const n=result[name];document.getElementById(name).textContent=format(n)+(name==="breakeven"&&n!==null?"%":"");}
if(id==="risk-form"&&result.quantity===0)error.textContent="No quantity fits the risk budget and quantity increment.";
if(id==="risk-form"&&result.ratio<=0)error.textContent="The target does not cover estimated costs; no positive net reward.";
}catch(e){for(const name of outputs)document.getElementById(name).textContent="—";error.textContent=e.message;}}
form.addEventListener("submit",e=>{e.preventDefault();calculate();});form.addEventListener("input",calculate);calculate();}
wire("risk-form",risk,["budget","quantity","loss","gain","ratio","breakeven"],"risk-error");wire("pnl-form",pnl,["move","gross","net"],"pnl-error");
})(typeof window!=="undefined"?window:globalThis);