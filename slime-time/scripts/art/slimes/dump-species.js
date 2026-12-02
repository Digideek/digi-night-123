const fs=require("fs"),path=require("path"),vm=require("vm"); const R=process.argv[2];
const ctx={console,Math,Date,setTimeout,clearTimeout}; ctx.window=ctx;ctx.global=ctx;ctx.globalThis=ctx;
ctx.localStorage={getItem(){return null},setItem(){},removeItem(){}};
ctx.document={addEventListener(){},getElementById(){return null},createElement(){return{getContext(){return null},style:{}}}};
ctx.navigator={userAgent:"node"};ctx.location={search:"",hash:"",href:""}; vm.createContext(ctx);
["data","ro-stats","weather","seasons","evolution-tree","up-atlas-index","species-catalog","moves","elements","skill-tree","egg-lines","rarity","stage-waves"].forEach(f=>{try{vm.runInContext(fs.readFileSync(path.join(R,"js",f+".js"),"utf8"),ctx,{filename:f})}catch(e){console.log("load "+f+": "+e.message)}});
const D=ctx.DBH, T=ctx.EVO_TREE.species, A=ctx.UP_ATLAS_INDEX; const out={};
const c={el:{},st:{},tier:{}};
Object.keys(A).forEach(id=>{const n=T[id]||{}; const base=id.replace(/_(adventure02|adventure|normal|keepers|beatbreak|runevent.*)$/,"");
 const st=(n.stage)||(T[base]&&T[base].stage)||null; const el=D.ELEMENTS.elementOf(id)||D.ELEMENTS.elementOf(base); let tier=null; try{tier=D.tierOf?D.tierOf(id):null}catch(e){}
 out[id]={stage:st,el:el,tier:tier,h:D.stageHeight(id)}; c.el[el]=(c.el[el]||0)+1;c.st[st]=(c.st[st]||0)+1;c.tier[tier]=(c.tier[tier]||0)+1;});
console.log(c); fs.writeFileSync(process.argv[3],JSON.stringify(out));
console.log(Object.keys(D).filter(k=>/tier|rar/i.test(k)));
