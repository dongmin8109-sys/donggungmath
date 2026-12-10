const abs = x => x<0n?-x:x;
export function gcd(a,b){a=abs(BigInt(a));b=abs(BigInt(b));while(b){[a,b]=[b,a%b]}return a||1n}
export class Rational {
  constructor(n,d=1n){n=BigInt(n);d=BigInt(d);if(!d)throw Error('분모가 0입니다');const g=gcd(n,d);this.n=(d<0n?-n:n)/g;this.d=abs(d)/g}
  add(b){return new Rational(this.n*b.d+b.n*this.d,this.d*b.d)}
  sub(b){return new Rational(this.n*b.d-b.n*this.d,this.d*b.d)}
  mul(b){return new Rational(this.n*b.n,this.d*b.d)}
  div(b){return new Rational(this.n*b.d,this.d*b.n)}
  toString(){return this.d===1n?String(this.n):`${this.n}/${this.d}`}
  equals(b){return this.n===b.n&&this.d===b.d}
}
export const R=(n,d=1)=>new Rational(n,d);
export function parseRational(value){
  if(value==null)return null;
  let s=String(value).normalize('NFKC').replace(/,/g,'').replace(/\s+/g,'').replace(/−/g,'-').replace(/÷/g,'/').replace(/%$/,'');
  if(/^[-+]?\d+\/[-+]?\d+$/.test(s)){const [n,d]=s.split('/');return R(n,d)}
  if(/^[-+]?\d+(\.\d+)?$/.test(s)){const neg=s.startsWith('-');s=s.replace(/^[-+]/,'');const [a,b='']=s.split('.');return R((neg?'-':'')+(a+b),10n**BigInt(b.length))}
  return null;
}
export function answersEqual(input,answer){const a=parseRational(input),b=parseRational(answer);return a&&b?a.equals(b):String(input??'').trim().replace(/\s/g,'')===String(answer).trim().replace(/\s/g,'')}
