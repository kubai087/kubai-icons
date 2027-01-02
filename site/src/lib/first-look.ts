// The icon pages' controls are in the HTML as a new visitor sees them. What this browser remembers, or the
// address asks for, is put over them by a script that runs as the page is read, through rules alone: React finds the
// HTML it expects, and takes the rules away once its own state is the same (useSettled).
import { SWATCHES } from "./palette";
import { DEFAULT_PREFS, LINE_COLOR, LINE_KEY, PREFS_KEY } from "./saved-prefs";

/**
 * What both pages' scripts share. Each call adds the rules for one control:
 * pick: the chosen item of a switch; swatch: of the colours, by its place, or a colour of its own; number: of a field;
 * row: of the sidebar; asked: what is in the search field.
 */
export const firstLookTools = String.raw`const css=[],add=(...r)=>css.push(...r),text=s=>'"'+String(s).replace(/["\\<\n\r\f]/g,c=>"\\"+c.charCodeAt(0).toString(16)+" ")+'"',hex=c=>/^#[0-9a-f]{6}$/i.test(c),saved=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}},
ring="box-shadow:inset 0 0 0 2px color-mix(in oklab,var(--foreground) 60%,transparent)!important",
pick=(g,v)=>add('[data-picks="'+g+'"] .still-thumb{--still:initial!important;color:var(--muted-foreground)!important}','[data-picks="'+g+'"] .still-thumb[data-value="'+v+'"]{--still:""!important;color:var(--foreground)!important}'),
swatch=(i,c)=>{add('[data-spot]{box-shadow:none!important}','[data-spot="'+(i<0?"own":i)+'"]{'+ring+'}');if(i<0&&hex(c))add('[data-spot="own"]>span{background:'+c+'!important;border-color:transparent!important}','[data-spot="own"] svg{visibility:hidden}')},
number=(f,n)=>add('[data-number="'+f+'"]>input{color:transparent!important}','[data-number="'+f+'"]::after{content:"'+n+'"}'),
row=id=>add('[data-row]{background:none!important;color:var(--muted-foreground)!important}','[data-row='+text(id)+']{background:var(--muted)!important;color:var(--foreground)!important}','[data-row-name]{visibility:hidden}'),
asked=q=>add('[data-find] [data-hint]{display:none!important}','[data-asked]::after{content:'+text(q)+'}'),
done=()=>{if(css.length)document.head.append(Object.assign(document.createElement("style"),{id:"first-look",textContent:css.join("")}))},
address=new URLSearchParams(location.search);`;

const STYLES = ["layered", "duotone", "line"];
/** The script of the page of flat icons. */
export const flatFirstLook = () => `(()=>{${firstLookTools}const p=saved(${JSON.stringify(PREFS_KEY)}),l=saved(${JSON.stringify(LINE_KEY)}),styles=${JSON.stringify(STYLES)},set=address.get("set"),cat=set?"set:"+set:address.get("category")||"",style=cat==="states"?"line":[address.get("style"),p.style].find(s=>styles.includes(s))||"layered",q=address.get("q"),picked=p.picked??(p.color!=null&&p.color!=="mixed"),color=picked||style!=="line"?p.color??"mixed":${JSON.stringify(LINE_COLOR)};
if(style!=="layered"){pick("style",style);add('[data-for]:not([data-for~="'+style+'"]){display:none!important}','[data-for~="'+style+'"]{display:contents!important}')}
if(color!=="mixed")swatch(${JSON.stringify(SWATCHES.map((s) => s.value))}.indexOf(color)+1||-1,color);
if(p.size>0&&p.size!==${DEFAULT_PREFS.size}){number("size",+p.size);add(":root{--first-size:"+ +p.size+"}")}
if(l.s>0)number("stroke",+l.s);
for(const v of [p.variant,l.variant])if(/^[a-z-]+$/.test(v))add('[data-option]:has(~[data-option="'+v+'"]),[data-option="'+v+'"]~[data-option]{visibility:hidden!important}','[data-option="'+v+'"]{visibility:visible!important}');
if(cat)row(cat);if(set)add("[data-sets]{grid-template-rows:1fr!important;opacity:1!important}");if(q)asked(q);done()})()`;
