// Builds the whole Discord server from server.json. Safe to run again: it finds what is there, fixes it, and never deletes a room or a message of a person.
import {readFileSync} from 'node:fs';import {dc,note,post,sleep,hasKey} from './api.mjs';
const S=JSON.parse(readFileSync('discord/server.json','utf8')),VIEW=1n<<10n,SEND=1n<<11n,CONNECT=1n<<20n,THREADS=(1n<<35n)|(1n<<36n),WAIT=+(process.env.WAIT_MIN||25)*60e3;
async function main(){
 if(!hasKey)return note('success','Waiting for the bot key (secret DISCORD_TOKEN)');
 const app=await dc('GET','/applications/@me'),me=await dc('GET','/users/@me'),add=`https://discord.com/oauth2/authorize?client_id=${app.id}&scope=bot&permissions=8`;
 let L=await dc('GET','/users/@me/guilds');if(!L.length){await note('pending','Add the bot to your server with this link',add);for(const end=Date.now()+WAIT;!L.length&&Date.now()<end;){await sleep(+(process.env.POLL||10000));L=await dc('GET','/users/@me/guilds')}if(!L.length)throw new Error('The bot is not in a server yet. Add it with the link, then run this again')}
 if(L.length>1)throw new Error('The bot is in more than one server. Remove it from the others first');
 const g=L[0].id,G='/guilds/'+g;let have=await dc('GET',G+'/channels');const by={};
 // a fresh server comes with two rooms called general: use them
 for(const[t,n]of[[0,'chat'],[2,'Race talk']])if(!have.some(h=>h.name===n)){const o=have.find(h=>h.type===t&&h.name.toLowerCase()==='general');if(o)o.name=n}
 const rules=(q,cat)=>q.private||cat.private?[{id:g,type:0,deny:String(VIEW|CONNECT),allow:'0'},{id:me.id,type:1,allow:String(VIEW|SEND),deny:'0'}]:q.read?[{id:g,type:0,deny:String(SEND|THREADS),allow:String(VIEW)},{id:me.id,type:1,allow:String(VIEW|SEND),deny:'0'}]:[];
 for(const[i,c]of S.groups.entries()){
  let cat=have.find(h=>h.type===4&&h.name.toLowerCase()===c.name.toLowerCase());if(!cat)cat=await dc('POST',G+'/channels',{name:c.name,type:4,position:i,permission_overwrites:rules(c,c)});
  for(const[j,q]of c.channels.entries()){const type=q.voice?2:0,b={name:q.name,parent_id:cat.id,position:j,permission_overwrites:rules(q,c),...(q.voice?{}:{topic:q.topic||'',rate_limit_per_user:q.slow||0})};let h=have.find(h=>h.name.toLowerCase()===q.name.toLowerCase()&&(q.voice?h.type===2:h.type===0||h.type===5));h=h?await dc('PATCH','/channels/'+h.id,b):await dc('POST',G+'/channels',{...b,type});by[q.name]=h}}
 // the two empty headings of a fresh server
 have=await dc('GET',G+'/channels');for(const h of have)if(h.type===4&&/^(text|voice) channels$/i.test(h.name)&&!have.some(x=>x.parent_id===h.id))await dc('DELETE','/channels/'+h.id);
 // logo, name, a hello in #chat for everyone who joins, and filters against rude words
 await dc('PATCH',G,{name:S.name,icon:'data:image/png;base64,'+readFileSync(S.icon).toString('base64'),system_channel_id:by.chat.id,system_channel_flags:2|4|16,default_message_notifications:1,verification_level:2,explicit_content_filter:2});
 const miss=[],soft=async(what,f)=>{try{await f()}catch(e){miss.push(what);console.log(what,e.message)}};
 await soft('community',async()=>{const now=await dc('GET',G);if(!now.features.includes('COMMUNITY'))await dc('PATCH',G,{features:[...now.features,'COMMUNITY'],rules_channel_id:by.welcome.id,public_updates_channel_id:by.team.id,verification_level:2,explicit_content_filter:2,description:'A free racing game with loops and giant jumps',preferred_locale:'en-US'})});
 for(const c of S.groups)for(const q of c.channels)if(q.news&&by[q.name].type!==5)await soft('news channel',async()=>{by[q.name]=await dc('PATCH','/channels/'+by[q.name].id,{type:5})});
 await soft('welcome screen',()=>dc('PATCH',G+'/welcome-screen',{enabled:true,description:'Loops, giant jumps and 51 tracks. Free in your browser.',welcome_channels:[['welcome','Start here','🏁'],['updates','See what is new','🚀'],['secrets','Sneak peeks','🔒'],['race-together','Find people to race','🏎️']].map(([n,d,e])=>({channel_id:by[n].id,description:d,emoji_id:null,emoji_name:e}))}));
 await soft('filters',async()=>{const R=await dc('GET',G+'/auto-moderation/rules'),stop=[{type:1,metadata:{custom_message:'Please keep it clean and friendly.'}}];for(const r of[{name:'Rude words',trigger_type:4,trigger_metadata:{presets:[1,2,3]}},{name:'Mention spam',trigger_type:5,trigger_metadata:{mention_total_limit:5}},{name:'Spam',trigger_type:3}])if(!R.some(x=>x.trigger_type===r.trigger_type))await dc('POST',G+'/auto-moderation/rules',{...r,event_type:1,actions:stop,enabled:true})});
 // the bot's own messages: written once, corrected later
 const text=t=>t.replace(/\{([\w-]+)\}/g,(a,n)=>by[n]?`<#${by[n].id}>`:a),card=(k,play)=>({embeds:[{title:S[k].title,color:S.color,description:text(S[k].text),...(S[k].image?{image:{url:S[k].image}}:{})}],...(play?{components:[{type:1,components:[{type:2,style:5,label:'Play now',url:S.play}]}]}:{})});
 for(const[ch,m]of[['welcome',card('welcome',1)],['secrets',card('secrets')]]){const old=(await dc('GET',`/channels/${by[ch].id}/messages?limit=50`)).find(x=>x.author.id===me.id&&x.embeds?.[0]?.title===m.embeds[0].title);await dc(old?'PATCH':'POST',`/channels/${by[ch].id}/messages${old?'/'+old.id:''}`,m)}
 if(!(await dc('GET',`/channels/${by.updates.id}/messages?limit=10`)).some(x=>x.author.id===me.id))await dc('POST',`/channels/${by.updates.id}/messages`,post(S,S.first));
 const inv=(await dc('GET',G+'/invites')).find(v=>v.max_age===0&&v.inviter?.id===me.id&&!v.max_uses)||await dc('POST',`/channels/${by.welcome.id}/invites`,{max_age:0,max_uses:0,unique:true});
 await note('success','Server is ready'+(miss.length?'. Not done: '+miss.join(', '):''),'https://discord.gg/'+inv.code)}
main().catch(async e=>{await note('failure',e.message);process.exit(1)});
