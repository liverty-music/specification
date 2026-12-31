{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/** Runs a Web Animation and resolves when it ends; under reduced motion it jumps to the end. */
const move=(el,frames,o)=>el.animate(frames,still.matches?{duration:1,fill:'both'}:{fill:'both',...o}).finished.catch(()=>{});

/* Two inks and a key colour on coloured stock, 120 x 80. Plate b is printed slightly out of register. */
const dots=(id,c)=>`<pattern id="${id}" width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="2.3" cy="2.3" r="1.25" fill="var(--${c})"/></pattern>`;
const W='#fffaf0', star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r})" d="M0-1 .24-.32.95-.31.38.12.59.81 0 .4-.59.81-.38.12-.95-.31-.24-.32z"/>`;
const flame=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 10C-7 10-9 4-7-1-6 1-5 2-4 2-5-4-2-8 2-11 1-6 8-3 8 3 8 7 5 10 0 10z"/>`;
const arc=(x,y,r)=>`<path d="M${x+r*.71} ${y-r*.71}A${r} ${r} 0 0 1 ${x+r*.71} ${y+r*.71}"/>`;
const plate='transform="translate(1.1 -.9)"';
const ART={
/* a full house with one lit, empty seat */
follow:d=>{
  const fan=(x,y,c)=>`<path d="M${x-10} ${y+30}V${y+9}a7 7 0 0 1 7-7h6a7 7 0 0 1 7 7v21z" fill="${c}"/><circle cx="${x}" cy="${y-3}" r="6.500" fill="var(--ink)"/><path d="M${x-8.500} ${y+13}c0-14 17-14 17 0z" fill="var(--ink)"/>`;
  return `<path d="M0 0h120v84H0z" fill="url(#${d})" opacity=".7"/>${[9,31,89,111].map(x=>fan(x,12,'var(--b)')).join('')}
  <path d="M50-4h20l30 90H20z" fill="${W}" opacity=".62"/>${[-1,21,99,121].map(x=>fan(x,43,'var(--a)')).join('')}
  <path d="M43 60V38a9 9 0 0 1 9-9h16a9 9 0 0 1 9 9v22z" fill="${W}" stroke="var(--ink)" stroke-width="2.600" stroke-dasharray="5 3.500"/><path d="M37 50h6v12h34V50h6v26H37z" fill="var(--a)"/><path d="M41 76h5v8h-5zM74 76h5v8h-5z" fill="var(--ink)"/><path d="M43 62h34v5H43z" fill="var(--ink)" opacity=".3"/><g fill="var(--a)">${star(60,45,8.500)}</g>`},
/* a stage pass whose name is still blank */
signup:d=>`<circle cx="62" cy="46" r="42" fill="url(#${d})"/><path d="M38-6 58 20M86-6 64 20" stroke="var(--a)" stroke-width="7"/><path d="M38-6 58 20M86-6 64 20" stroke="${W}" stroke-width="1.400" stroke-dasharray="3 3"/>
  <g transform="rotate(-7 60 50)"><path class="m" d="M35 20h52a4 4 0 0 1 4 4v52a4 4 0 0 1-4 4H35a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4z" fill="var(--b)" transform="translate(3 2.500)"/><rect x="31" y="20" width="60" height="60" rx="4" fill="${W}"/><path d="M31 24a4 4 0 0 1 4-4h52a4 4 0 0 1 4 4v15H31z" fill="var(--a)"/><rect x="54" y="15" width="14" height="9" rx="2.500" fill="var(--ink)"/><text x="61" y="36" text-anchor="middle" font-family="Anton" font-size="12" letter-spacing="1.500" fill="${W}">MEMBER</text>
  <circle cx="44" cy="51" r="5.500" fill="var(--ink)"/><path d="M35 66c0-12 18-12 18 0z" fill="var(--ink)"/><rect x="57.500" y="46" width="28" height="19" rx="2" fill="none" stroke="var(--ink)" stroke-width="1.800" stroke-dasharray="4 2.500"/><text x="60" y="53.500" font-family="Anton" font-size="6" letter-spacing=".4" fill="var(--a)">NAME</text><path d="M61 61h20" stroke="var(--ink)" stroke-width="1.400"/><path d="M36 73h49" stroke="var(--ink)" stroke-width="2.400"/></g>
  <g transform="rotate(38 98 52)"><path d="M94 30h8v28l-4 9-4-9z" fill="var(--ink)"/><path d="M94 35h8v5h-8z" fill="var(--b)"/></g>`,
/* the curtain goes up inside a phone */
install:d=>`<path class="m" d="M60 40-10-14V18zM60 40 130-14V18zM60 40-10 50v28zM60 40l70 10v28z" fill="var(--b)" ${plate}/><path d="M0 0h120v84H0z" fill="url(#${d})" opacity=".5"/>
  <rect x="36" y="3" width="48" height="84" rx="8" fill="var(--ink)"/><rect x="40" y="8" width="40" height="74" rx="4" fill="${W}"/><path class="m" d="M60 8 47 66h26z" fill="var(--b)"/><g fill="var(--ink)"><circle cx="60" cy="37" r="4.500"/><path d="M54 62l2-18h8l2 18z"/><path d="m63 45 9-8 1.500 2-9 10z"/></g><path d="M50 61h20v4H50z" fill="var(--ink)"/>
  <path d="M40 8h40v7q-5 5-10 0-5 5-10 0-5 5-10 0-5 5-10 0z" fill="var(--a)"/><path d="M40 8h10q1 32-10 48zM80 8H70q-1 32 10 48z" fill="var(--a)"/><path d="M44 12q0 24-4 36M76 12q0 24 4 36" fill="none" stroke="var(--ink)" stroke-width="1.300" opacity=".5"/>
  <g fill="var(--ink)"><circle cx="7" cy="75" r="8"/><circle cx="25" cy="78" r="8.500"/><circle cx="45" cy="80" r="8"/><circle cx="64" cy="79" r="8.500"/><circle cx="83" cy="80" r="8"/><circle cx="101" cy="77" r="8.500"/><circle cx="117" cy="76" r="8"/><path d="m20 76-4-25 5-1 7 26zM98 75l6-26 5 1-4 26z"/></g>`,
/* a megaphone at full volume */
push:d=>`<path d="M-4 84 124 34v50z" fill="url(#${d})"/><g class="m" fill="none" stroke="var(--b)" stroke-width="6.500" stroke-linecap="round" ${plate}>${arc(50,38,30)}${arc(50,38,44)}${arc(50,38,58)}</g>
  <path d="M20 29 60 5v64L20 47z" fill="var(--a)"/><path d="M20 38 60 37v32L20 47z" fill="var(--ink)" opacity=".28"/><path d="M8 28h14v20H8a5 5 0 0 1-5-5V33a5 5 0 0 1 5-5zM14 48h12l5 22H19z" fill="var(--ink)"/><ellipse cx="60" cy="37" rx="7.500" ry="32" fill="var(--ink)"/><ellipse cx="61.500" cy="37" rx="4" ry="21" fill="${W}"/><ellipse cx="61" cy="37" rx="2.600" ry="9" fill="var(--a)"/>
  <path d="m28 24 22-13" stroke="${W}" stroke-width="2.600" stroke-linecap="round"/>`,
/* a hand of tickets, one drawn */
journey:d=>{
  const t=(r,y,c,s)=>`<g transform="rotate(${r} 60 118) translate(0 ${y+5})"><path d="M44 14h32v25a3.500 3.500 0 0 0 0 7v26H44V46a3.500 3.500 0 0 0 0-7z" fill="${c}"/><path d="M48 42.500h24" stroke="var(--ink)" stroke-width="1.600" stroke-dasharray="2.400 2.400"/>${s}</g>`;
  const lines=`<path d="M50 52h20M50 58h13" stroke="var(--ink)" stroke-width="2.600"/>`;
  return `<circle class="m" cx="60" cy="34" r="33" fill="var(--b)" opacity=".5" ${plate}/><path d="M0 0h120v84H0z" fill="url(#${d})" opacity=".55"/>
  ${t(-27,6,'var(--b)',`<g fill="${W}">${star(60,29,8)}</g>`+lines)}${t(27,6,'var(--b)',`<circle cx="60" cy="29" r="7.500" fill="${W}"/><circle cx="60" cy="29" r="2.500" fill="var(--ink)"/>`+lines)}
  ${t(-13,3,W,`<path d="m54 34 6-14 6 14z" fill="var(--a)"/>`+lines)}${t(13,3,W,`<path d="M53 24h14v11H53z" fill="var(--b)"/>`+lines)}
  ${t(0,-11,'var(--a)',`<g fill="${W}">${star(60,29,10)}</g>`+lines)}`},
/* an express with the heat behind it */
hype:d=>`<path d="M0 0h120v84H0z" fill="url(#${d})" opacity=".55"/><circle class="m" cx="90" cy="26" r="21" fill="var(--b)" opacity=".5" ${plate}/>
  <g fill="var(--a)" transform="rotate(-80 24 44)">${flame(24,30,3.1)}</g><g fill="${W}" transform="rotate(-80 30 45)">${flame(30,38,1.55)}</g>
  <path d="M30 24h42c22 2 38 16 45 28 2 5-1 8-6 8H30z" fill="${W}"/><path d="M30 47h85c4 5 2 13-4 13H30z" fill="var(--b)"/><path d="M30 44h83l3 4H30z" fill="var(--a)"/><path d="M80 27c12 3 20 9 25 15H86c-5 0-8-5-6-15z" fill="var(--ink)"/><g fill="var(--ink)"><rect x="35" y="30" width="9" height="8" rx="2"/><rect x="49" y="30" width="9" height="8" rx="2"/><rect x="63" y="30" width="9" height="8" rx="2"/><path d="M34 60h74l-5 6H38z"/></g><path d="M-4 70h128" stroke="var(--ink)" stroke-width="3"/><path d="M4 76h22M36 76h30M78 76h38" stroke="var(--ink)" stroke-width="2"/>`,
/* the tier table: its real rows, hottest on top */
tier:d=>{
  const row=(y,w,c,t,n)=>`<path d="M4 ${y}h${w}v21H4z" fill="${c}"/><path d="M4 ${y}h31v21H4z" fill="var(--ink)"/><text x="19.500" y="${y+14.500}" text-anchor="middle" font-family="Anton" font-size="${t.length>4?8.500:11}" letter-spacing=".5" fill="${W}">${t}</text>${n}`;
  const face=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="8" fill="${W}"/><circle cx="${x}" cy="${y-1.500}" r="3" fill="${c}"/><path d="M${x-5.500} ${y+5.500}c0-7 11-7 11 0a8 8 0 0 1-11 0z" fill="${c}"/>`;
  return `<path d="M0 0h120v84H0z" fill="url(#${d})" opacity=".5"/><g transform="rotate(-5 60 42)"><path class="m" d="M7 8h94v21H7zM7 32h75v21H7zM7 56h56v21H7z" fill="var(--b)" opacity=".45" transform="translate(1.500 2)"/>
  ${row(6,96,'#f05ad6','AWAY',face(47,16.500,'var(--ink)')+face(66,16.500,'#c0269c')+face(85,16.500,'var(--ink)'))}${row(30,77,'#16c4cb','NEARBY',face(47,40.500,'#08777d')+face(66,40.500,'var(--ink)'))}${row(54,58,'#ff9330','HOME',face(47,64.500,'#b34c00'))}</g>`},
/* the fan's own festival poster, fresh on the wall */
lineup:d=>`<path d="M0 0h120v84H0z" fill="url(#${d})" opacity=".6"/><g transform="rotate(5 60 42)"><path d="M29 3h66v88H29z" fill="var(--ink)" opacity=".35"/><path d="M25 0h66v88H25z" fill="${W}"/><path d="M28 3h60v42H28z" fill="var(--b)"/>
  <clipPath id="c${d}"><path d="M28 3h60v42H28z"/></clipPath><g fill="var(--a)" clip-path="url(#c${d})">${[-72,-48,-24,0,24,48,72].map(r=>`<path d="M55.500-6h5L58 40z" transform="rotate(${r} 58 40)"/>`).join('')}</g><circle cx="58" cy="37" r="12" fill="${W}"/><path d="M28 45V36l13-10 12 11 9-7 14 9 12-8v14z" fill="var(--ink)"/>
  <text x="58" y="62" text-anchor="middle" font-family="Anton" font-size="17" letter-spacing="1.500" fill="var(--a)">2027</text><path d="M32 67h52M36 72.500h44M41 77.500h34" stroke="var(--ink)" stroke-width="3"/></g>
  <g fill="var(--p2)" stroke="var(--ink)" stroke-opacity=".18" stroke-width=".6"><path d="m22 1 17-7 4 8-17 8zM80-1l16 6-3 9-17-7z"/></g>`,
};

/* In priority order. A skip lasts for the session, for every ticket. */
const QUESTS=[
{id:'follow',name:'follow 5組以上',optional:1,who:'any',a:'#e8304a',b:'#ff9f1a',p:'#ffe873',sky:'#fff4b8',ink:'#2b1045',hook:'好きな\nアーティストを\nフォローしよう！',
 text:'フォローして通知をオンにすると、\n新着ライブをお知らせするよ',go:'アーティストを探す',real:['Discovery を開きます','本番では Discovery でアーティストを選びます。5組目を follow したら完了です。','2組 follow したことにする'],done:'次は行きたいライブを\n探してみよう！'},
{id:'signup',name:'sign-up',who:'guest',a:'#3346d3',b:'#ff5d8f',p:'#ffc4da',sky:'#ffe3ee',ink:'#1c1450',seal:'#2336b8',hook:'会員証を\nつくろう！',
 text:'メールアドレスと Passkey で、\nあなたの会員証を簡単作成！\nプッシュ通知も受け取れるよ',go:'Sign Up',real:['sign-up を開きます','本番ではここで sign-up の画面に移り、終わると Timetable に戻ります。','sign-up したことにする'],done:'次はホーム画面に\nインストールしよう'},
{id:'install',name:'PWA install',who:'fan',a:'#ee2f63',b:'#ffd23c',p:'#b5e8ff',sky:'#e0f6ff',ink:'#12214f',hook:'ホーム画面に\n置いてみよう',
 text:'これでタイムテーブルを\nいつでも開けるよ。\nプッシュ通知も受け取れる！',go:'Install',real:['ブラウザの install 確認が出ます','本番ではブラウザの確認画面が出ます。iPhone では追加の手順を案内します。','追加したことにする'],done:'次はプッシュ通知を\n試してみよう！'},
{id:'push',name:'push 通知 on',who:'fan',a:'#e2213c',b:'#7a3ff0',p:'#ffbd85',sky:'#ffe0c4',ink:'#2c0d3d',seal:'#5a1fc4',hook:'新着ライブは\nプッシュ通知で',
 text:'フォロー中のアーティストの\n新着ライブをお知らせするよ！',go:'通知をオンにする',real:['ブラウザの通知の許可が出ます','本番ではブラウザの確認画面が出ます。ブロックを選んだ場合の表示も試せます。','許可したことにする','ブロックしたことにする'],done:'あとは新着ライブを\n待つだけ',
 blocked:['通知は\nブロック中','ブラウザの設定で通知を許可すると、新しいライブをすぐ知らせるよ。','もう一度試す']},
{id:'journey',name:'journey 設定',who:'fan',live:1,a:'#ff5638',b:'#1f86dd',p:'#b3f0cb',sky:'#dcf9e6',ink:'#0c2b3a',hook:'狙うのは\nどのライブ？',
 text:'ライブごとのチケット状況が、申込みから入金までひと目でわかるよ。',go:'ライブを選ぶ',real:['公演を選ぶ画面を開きます','本番では公演を選び、journey を Tracking にしたら完了です。','Tracking にしたことにする'],done:'これで見逃さない！'},
{id:'hype',name:'hype 変更',who:'any',a:'#ff4f1a',b:'#4356e8',p:'#dccfff',sky:'#f0e9ff',ink:'#1c114d',hook:'どこまで\n会いに行く？',
 text:'アーティストごとに、通知が届くライブの範囲を決められるよ。',go:'Hype を決める',real:['My Artists の Tier 表を開きます','本番ではアーティストを別の Hype へ動かしたら完了です。','Hype を変えたことにする'],done:'その距離、\n会いに行こう。'},
{id:'tier',name:'tier 表を SNS シェア',optional:1,who:'any',a:'#e93ec6',b:'#8d7bd8',p:'#fff3df',sky:'#ffe9b8',ink:'#21143f',hook:'あなたの\nTier表を\nシェアしよう',
 text:'あなただけの遠征 Tier 表を、1枚の画像でシェアできるよ。',go:'Tier 表を見る',real:['My Artists の Tier 表を開きます','本番では Tier 表の Share を押した時点で完了です。投稿したかどうかは問いません。','Share を押したことにする'],done:'SNSで他のユーザーの\nTier表も探してみよう！'},
{id:'lineup',name:'ライブ参戦予定を SNS シェア',optional:1,who:'fan',live:1,a:'#e5264f',b:'#ffca3a',p:'#ffb1a6',sky:'#ffe2dc',ink:'#360c33',seal:'#5b1a9c',hook:'2027年の\n参戦予定は？',
 text:'行くライブを3つ選ぶと、フェス風のフライヤーになるよ。',go:'フライヤーを作る',real:['公演を選ぶ画面を開きます','本番では公演を3つ選び、フライヤーの Share を押した時点で完了です。','Share を押したことにする'],done:'SNSの固定ポストに\n設定するのもオススメ！'},
];
const quest=id=>QUESTS.find(q=>q.id===id);

const ARTISTS=[['Neon Harbor',345],['夜更けの鯨',255],['MILK TEETH',35],['Kanata Blue',200],['踊る経度',150]];
/* [date, weekday, HOME, NEAR, AWAY]; a concert is [artist, place, matched] */
const DATES=[
['1月9日','土',[0,'東京',1],0,0],
['1月16日','土',0,[1,'神奈川',1],0],
['1月23日','土',[2,'東京',1],0,[0,'大阪']],
['1月30日','土',0,0,[1,'福岡']],
['2月6日','土',[3,'東京',1],[0,'埼玉',1],0],
['2月13日','土',0,[2,'千葉'],0],
['2月20日','土',[1,'東京',1],0,0],
['2月27日','土',0,0,[2,'北海道']],
['3月6日','土',[4,'東京',1],[3,'神奈川'],0],
['3月13日','土',0,[0,'神奈川',1],0],
['3月20日','土',[2,'東京',1],0,[4,'愛知']],
];

const list=$('#list'),over=$('#over'),real=$('#real'),app=$('#app'),panel=$('#panel'),phone=$('#phone'),snack=$('#snack');
let fan=false,none=false,done,skipped,seats,rows,open=null,busy=false;

/* ---- sound: the paper grains of paper-sounds.ts ---- */
let ctx;
const rnd=(a,b)=>a+Math.random()*(b-a);
const SOUND={
step:[.06,g=>{for(let i=0;i<5;i++)g(rnd(0,.035),rnd(3200,8000),rnd(.002,.007),rnd(.15,.6))}],
rip:[.5,g=>{for(let i=0;i<170;i++){const x=(i/170)**.65;g(x*.3+rnd(0,.006),rnd(2600,8500),rnd(.003,.0096),.55*(.25+Math.random()**3)*(.5+x*.7))}for(let i=0;i<50;i++)g(rnd(0,.3),rnd(1560,11050),rnd(.015,.05),.05,.7);g(.3,4200,.03,.9,1)}],
toss:[.35,g=>{for(let i=0;i<70;i++){const t=rnd(0,.24);g(t,5200-t*14000,.035,.09*Math.sin(Math.PI*t/.24),.8)}}],
place:[.12,g=>{g(0,1900,.03,.7,1);g(.012,5200,.02,.3)}],
slide:[.12,g=>{for(let i=0;i<25;i++)g(rnd(0,.07),rnd(1200,3200),.02,.05,.8)}],
};
function play(name){
  if(!$('#sound').checked)return;
  try{
    ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();
    if(name==='stamp'){
      const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime;
      o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(48,t+.11);
      v.gain.setValueAtTime(.7,t);v.gain.exponentialRampToValueAtTime(.001,t+.17);
      o.connect(v).connect(ctx.destination);o.start();o.stop(t+.2);name='place';
    }
    const [len,paint]=SOUND[name],rate=ctx.sampleRate,buf=ctx.createBuffer(1,Math.ceil(rate*len),rate),d=buf.getChannelData(0);
    paint((at,f,dur,amp,q=2)=>{
      const w=2*Math.PI*f/rate,r=Math.exp(-w/(2*q)),s=Math.floor(at*rate),n=Math.ceil(dur*rate);let y1=0,y2=0;
      for(let i=0;i<n;i++){const e=Math.min(1,i/(rate*.0004))*Math.exp(-5*i/n),y=(Math.random()*2-1)*(1-r)+2*r*Math.cos(w)*y1-r*r*y2;y2=y1;y1=y;if(s+i<d.length)d[s+i]+=y*Math.sqrt(q)*1.4*e*amp}
    });
    let peak=0;for(const v of d)peak=Math.max(peak,Math.abs(v));if(peak>.9)for(let i=0;i<d.length;i++)d[i]*=.9/peak;
    const s=ctx.createBufferSource();s.buffer=buf;s.connect(ctx.destination);s.start();
  }catch{}
}
const buzz=p=>{try{navigator.vibrate?.(p)}catch{}};

/* ---- tickets ---- */
let uid=0;
const inks=q=>`--a:${q.a};--b:${q.b};--p:${q.p};--p2:${q.sky};--ink:${q.ink};--seal:${q.seal??'#c4122f'}`;
/* Each line of a hook is set to the full measure, as on a gig poster. */
const lines=h=>h.split('\n').map(t=>`<span style="--n:${[...t].reduce((n,c)=>n+(/[0-9]/.test(c)?.9:/[a-zA-Z]/.test(c)?.72:1),0)}">${t}</span>`).join('');
const art=(q,fit='xMidYMid slice')=>{const id='d'+ ++uid;return `<span class="art" aria-hidden="true"><svg viewBox="0 0 120 80" preserveAspectRatio="${fit}"><defs>${dots(id,q.id==='follow'||q.id==='push'||q.id==='lineup'?'a':'b')}</defs>${ART[q.id](id)}</svg></span>`};
const no=q=>'No.0'+(417+QUESTS.indexOf(q)*37);
const back='<span class="back" aria-hidden="true">LIVERTY<br>MUSIC</span>';

function small(q){
  const b=document.createElement('button');
  b.type='button';b.className='quest wait';b.dataset.id=q.id;b.style.cssText=inks(q);
  b.setAttribute('aria-label',`チケット: ${q.hook.replace('\n',' ')}`);
  b.innerHTML=`<span class="spin"><span class="sh"></span><span class="face"><span class="paper s-body nb">${art(q)}<span class="s-hook">${lines(q.hook)}</span></span><span class="paper s-stub ns"><span class="s-no">${no(q)}</span><span class="bars"></span></span><span class="foil"></span><span class="sheen"></span></span>${back}</span>`;
  b.onclick=()=>lift(q,b);
  return b;
}

/* ---- which tickets, and where ---- */
const can=q=>(q.who==='any'||(q.who==='fan')===fan)&&!(q.live&&none);
const wanted=()=>QUESTS.filter(q=>can(q)&&!done.has(q.id)&&!skipped.has(q.id));
const pick=a=>a[Math.floor(Math.random()*a.length)];

/* One seat per stretch of the list, so a screen never shows a row of tickets. */
function stretches(){
  if(none)return [0,1,2].map(l=>[[0,l]]);
  return [[0,2],[5,7],[9,rows.length]].map(([from,to])=>rows.slice(from,to).flatMap((r,k)=>[2,3,4].filter(c=>!r[c]).map(c=>[from+k,c-2])));
}
const laneAt=([r,l])=>$$('.lanes',list)[r]?.children[l];
function seat(q,part,avoid){
  let free=stretches()[part].filter(s=>!avoid||s+''!==avoid+'');
  if(!free.length)free=stretches()[part];
  const s=pick(free);seats[part]={id:q.id,at:s};return s;
}
function put(q,at){const b=small(q);laneAt(at).append(b);watch.observe(b);return b}

function fresh(){ // a new session
  seats=[];skipped.clear();
  const n=fan?5:3+(done.has('follow')?2:0);
  rows=none?[]:DATES.map(d=>d.map((c,i)=>i>1&&c&&c[0]>=n?0:c)).filter(d=>d[2]||d[3]||d[4]);
  wanted().slice(0,3).forEach((q,i)=>seat(q,i));
  draw();
}
const card=c=>`<article class="concert${c[2]?' lit':''}" style="--h:${ARTISTS[c[0]][1]}"><b>${ARTISTS[c[0]][0]}</b><small>${c[1]}</small></article>`;
function draw(){
  watch.disconnect();list.scrollTop=0;
  list.innerHTML=none
    ?'<li class="empty">フォロー中のアーティストの公演は、まだ発表されていません。</li><li class="row"><div class="lanes"><div class="lane"></div><div class="lane"></div><div class="lane"></div></div></li>'
    :rows.map(d=>`<li class="row"><div class="date">${d[0]} (${d[1]})</div><div class="lanes">${[2,3,4].map(i=>`<div class="lane">${d[i]?card(d[i]):''}</div>`).join('')}</div></li>`).join('');
  $$('.row',list).forEach(r=>watch.observe(r));
  seats.forEach(s=>s&&put(quest(s.id),s.at));
  status();
}
const watch=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  const t=e.target;
  if(t.matches('.row')){t.classList.add('in');watch.unobserve(t)}
  else if(e.intersectionRatio>=.55){watch.unobserve(t);setTimeout(()=>fly(t),t.dataset.now?80:650)}
}),{root:list,threshold:[.25,.55]});
function fly(b){
  if(!b.isConnected)return;
  b.classList.remove('wait');b.classList.add('fly');
  setTimeout(()=>b.classList.remove('fly'),still.matches?0:2150);
}

function status(){
  $('#st').innerHTML=QUESTS.map(q=>{
    const on=seats.some(s=>s?.id===q.id);
    const [c,t]=done.has(q.id)?['done','完了']:skipped.has(q.id)?['','あとで、開き直すと戻る']:on?['show','表示中']:q.who==='fan'&&!fan?['','sign-up 後']:q.live&&none?['','公演が出たら']:['','順番待ち'];
    return `<li class="${c}"><span>${q.name}${q.optional?'<small>optional</small>':''}</span><em>${t}</em></li>`}).join('');
}
let snackT;
function say(t){snack.textContent=t;snack.classList.add('on');clearTimeout(snackT);snackT=setTimeout(()=>snack.classList.remove('on'),3600)}

/* ---- opening ---- */
const seal=q=>`<svg class="seal" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="ring" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0"/></defs><g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="56" stroke-width="5"/><circle cx="60" cy="60" r="35" stroke-width="1.6"/></g><text fill="currentColor" font-family="Righteous" font-size="11" letter-spacing="2"><textPath href="#ring">LIVERTY MUSIC · ${no(q).toUpperCase()} · 2027 ·</textPath></text><text x="60" y="67" text-anchor="middle" fill="currentColor" font-family="Righteous" font-size="20">Nice!</text></svg>`;

/** The transform that lays the big ticket exactly over the small one. */
function over2(b){
  const f=$('.spin',b),r=b.getBoundingClientRect(),g=$('.big'),p=over.getBoundingClientRect();
  const w=g.offsetWidth,h=g.offsetHeight,x=p.left+p.width/2,y=p.top+p.height/2;
  return {t:`translate3d(${r.left+r.width/2-x}px,${r.top+r.height/2-y}px,0)`,s:`scale(${r.width/w},${r.height/h})`,z:getComputedStyle(f).rotate||'0deg'};
}
const bigHtml=q=>`<div class="big"><div class="sh"></div><div class="front">
    <div class="paper b-body nb">${art(q)}<div class="b-text"><span class="foil"></span><h3 id="bigname">${lines(q.hook)}</h3><p>${q.text}</p><button class="go" type="button">${q.go}</button><button class="pass" type="button">あとで</button></div></div>
    <div class="paper b-stub ns"><div><strong>ADMIT ONE</strong><span>${no(q)}</span></div><span class="bars"></span>${seal(q)}</div>
    <span class="sheen"></span></div>${back}</div>`;
async function lift(q,b){
  if(busy||open)return;busy=true;
  b.classList.remove('fly','wait');
  play('slide');buzz(7);
  over.style.cssText=inks(q);
  over.innerHTML=`<button class="dim" type="button" aria-label="チケットを戻す" tabindex="-1"></button><div class="rays"></div>
  ${bigHtml(q)}<p class="msg" role="status"></p>`;
  over.hidden=false;open={q,b};app.inert=panel.inert=true;
  $('.dim').onclick=settle;$('.go').onclick=()=>enter(q);$('.pass').onclick=pass;
  tilt($('.big'));
  const o=over2(b);b.style.visibility='hidden';
  move($('.dim'),[{opacity:0},{opacity:1}],{duration:380});
  $('.go').focus({preventScroll:true});
  await move($('.big'),[
    {transform:`${o.t} rotateY(0deg) rotate(${o.z}) ${o.s}`,easing:'cubic-bezier(.3,0,.5,1)'},
    {transform:`translate3d(0,-14px,150px) rotateY(205deg) rotate(3deg) scale(.86)`,offset:.52,easing:'cubic-bezier(.2,.6,.2,1)'},
    {transform:'translate3d(0,4px,0) rotateY(366deg) rotate(-.6deg) scale(1.012)',offset:.84,easing:'ease-out'},
    {transform:'translate3d(0,0,0) rotateY(360deg) rotate(0deg) scale(1)'}],{duration:820});
  $('.big')?.classList.add('lit');
  busy=false;
}
/* The foil and the paper answer the finger. */
function tilt(g){
  if(still.matches)return;
  g.onpointermove=e=>{
    if(busy)return;const r=over.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    g.getAnimations().forEach(a=>a.cancel());
    g.style.transform=`rotateX(${-y*9}deg) rotateY(${x*14}deg)`;g.style.setProperty('--fx',`${x*60}%`);
  };
  g.onpointerleave=()=>{if(!busy){g.style.transform='';g.style.setProperty('--fx','0%')}};
}
function closeOver(){over.hidden=true;over.innerHTML='';open=null;busy=false;app.inert=panel.inert=false}

/** Back to its place, nothing decided. */
async function settle(){
  if(busy||!open)return;busy=true;const {b}=open,o=over2(b);
  play('slide');move($('.dim'),[{opacity:1},{opacity:0}],{duration:360});
  await move($('.big'),[{transform:'translate3d(0,0,0) rotateY(0deg) scale(1)'},{transform:`${o.t} rotateY(0deg) rotate(${o.z}) ${o.s}`}],{duration:380,easing:'cubic-bezier(.4,0,.2,1)'});
  b.style.visibility='';closeOver();b.focus({preventScroll:true});
}
/** Thrown away until the next session. */
async function pass(){
  if(busy||!open)return;busy=true;const {q,b}=open;
  play('toss');buzz(15);
  move($('.dim'),[{opacity:1},{opacity:0}],{duration:320,delay:120});
  await move($('.big'),[{transform:'none'},{transform:'translate(-150%,20px) rotate(-28deg)'}],{duration:320,easing:'ease-in'});
  skipped.add(q.id);seats=seats.map(s=>s?.id===q.id?null:s);b.remove();
  closeOver();status();list.focus({preventScroll:true});
}

/* ---- where the real screens take over ---- */
function enter(q){
  if(busy)return;const [t,d,ok,no]=q.real;
  real.innerHTML=`<h3 id="realname">${t}</h3><p>${d}</p><button class="fill" type="button">${ok}</button>${no?`<button class="line" type="button" data-no>${no}</button>`:''}<button class="line" type="button" data-back>チケットに戻る</button>`;
  real.hidden=false;over.inert=true;
  $('.fill',real).onclick=()=>{leave();finish(q)};
  $('[data-back]',real).onclick=leave;
  if(no)$('[data-no]',real).onclick=()=>{leave();const [h,p,g]=q.blocked;$('.b-text h3').innerHTML=lines(h);$('.b-text p').textContent=p;$('.go').textContent=g};
  $('.fill',real).focus();
}
function leave(){real.hidden=true;over.inert=false;$('.go')?.focus({preventScroll:true})}

/* ---- completion: stamp, tear, confetti of paper, next ticket ---- */
async function finish(q){
  if(busy)return;busy=true;
  const {b}=open,g=$('.big'),body=$('.b-body'),stub=$('.b-stub'),mark=$('.seal'),part=seats.findIndex(s=>s?.id===q.id),old=seats[part].at;
  g.getAnimations().forEach(a=>a.cancel());g.style.transform='';
  $$('button',g).forEach(x=>x.disabled=true);
  await wait(still.matches?0:320);
  // the stamp comes down
  await move(mark,[{opacity:0,transform:'translateY(-60px) scale(2.7) rotate(16deg)'},{opacity:1,offset:.35},{opacity:1,transform:'none'}],{duration:230,easing:'cubic-bezier(.6,0,.9,.4)'});
  play('stamp');buzz(35);
  move(g,[{transform:'none'},{transform:'translateY(9px) rotate(.8deg) scale(.985)',offset:.25},{transform:'translateY(-3px) rotate(-.3deg)',offset:.6},{transform:'none'}],{duration:300});
  move($('.rays'),[{opacity:0,transform:'rotate(0) scale(.5)'},{opacity:.34,offset:.25},{opacity:.24,offset:.75},{opacity:0,transform:'rotate(24deg) scale(1.15)'}],{duration:3000,easing:'ease-out'});
  await wait(still.matches?0:520);
  // the perforation gives way, click by click
  if(!still.matches){
    body.animate([{transform:'none'},{transform:'translate(10px,-4px) rotate(9deg)'}],{duration:430,easing:'cubic-bezier(.5,0,.8,.6)',fill:'both'});
    for(let i=0;i<8;i++){play('step');buzz(7);await wait(54)}
  }
  g.classList.add('torn');play('rip');buzz([35,15,55]);bits(q,stub);
  move(body,[{transform:'translate(10px,-4px) rotate(9deg)'},{transform:'translate(165%,-70px) rotate(34deg)'}],{duration:430,easing:'cubic-bezier(.4,0,.9,.6)'});
  const m=$('.msg');m.textContent=q.done;
  move(m,[{opacity:0,transform:'translateY(26px) scale(.94)'},{opacity:1,transform:'none'}],{duration:520,delay:260,easing:'cubic-bezier(.05,.7,.1,1)'});
  const up=-(g.offsetHeight/2-128);
  await move(stub,[{transform:'none'},{transform:`translateY(${up-14}px) rotate(-4deg) scale(1.05)`,offset:.7},{transform:`translateY(${up}px) rotate(-2.5deg) scale(1.03)`}],{duration:620,easing:'cubic-bezier(.2,.7,.2,1)'});
  await Promise.race([wait(1500),new Promise(r=>over.onclick=r)]);over.onclick=null;
  // the stub drops out of sight
  play('toss');
  move(m,[{opacity:1},{opacity:0}],{duration:200});
  move($('.dim'),[{opacity:1},{opacity:0}],{duration:420,delay:120});
  await move(stub,[{transform:`translateY(${up}px) rotate(-2.5deg) scale(1.03)`},{transform:`translateY(${up-26}px) rotate(-5deg) scale(1.03)`,offset:.3},{transform:'translateY(420px) rotate(19deg) scale(.9)'}],{duration:480,easing:'ease-in'});
  done.add(q.id);if(q.id==='signup')fan=true;
  b.remove();closeOver();
  // what became possible takes the free seat
  const next=wanted().find(n=>!seats.some(s=>s&&s.id===n.id&&s.id!==q.id));
  seats[part]=null;let el=list;
  if(next){const at=seat(next,part,old),n=put(next,at);n.dataset.now=1;el=n;laneAt(at).scrollIntoView({block:'nearest',behavior:still.matches?'auto':'smooth'});setTimeout(()=>play('slide'),900)}
  else if(!wanted().length)say(skipped.size?'「あとで」にしたチケットは、開き直すと戻ります。':'これで全部です。新しいチケットはもう出ません。');
  status();el.focus({preventScroll:true});
}
function bits(q,stub){
  if(still.matches)return;
  const s=stub.getBoundingClientRect(),p=over.getBoundingClientRect(),y=s.top-p.top;
  for(let i=0;i<34;i++){
    const e=document.createElement('i'),x=s.left-p.left+rnd(.05,.95)*s.width,w=rnd(4,11),dx=rnd(-120,120),h=rnd(60,250);
    e.className='bit';e.style.cssText=`width:${w}px;height:${rnd(4,9)}px;background:${pick([q.a,q.b,q.p,q.p,q.sky])};clip-path:polygon(0 12%,62% 0,100% 40%,78% 100%,14% 86%)`;
    over.append(e);const r=rnd(-720,720);
    e.animate([{transform:`translate(${x}px,${y}px)`,opacity:1,easing:'cubic-bezier(.1,.7,.4,1)'},{transform:`translate(${x+dx*.7}px,${y-h}px) rotate3d(1,.6,.3,${r*.5}deg)`,opacity:1,offset:.32,easing:'cubic-bezier(.5,0,.8,.7)'},{transform:`translate(${x+dx*1.3}px,${y+420}px) rotate3d(1,.6,.3,${r}deg)`,opacity:.9}],{duration:rnd(1300,2300),fill:'both'}).finished.then(()=>e.remove(),()=>{});
  }
}

/* ---- keys and controls ---- */
addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(!real.hidden)leave();else if(open)settle();else if(panel.classList.contains('open'))shut();
});
function start(v){fan=v!=='guest';none=v==='none';done=new Set(fan?['follow','signup']:[]);skipped=new Set();fresh()}
const shut=()=>{panel.classList.remove('open');$('#try').setAttribute('aria-expanded','false');$('#try').focus()};
$$('[name=scene]').forEach(r=>r.onchange=()=>start(r.value));
$('#again').onclick=()=>{draw();if(panel.classList.contains('open'))shut()};
$('#reopen').onclick=()=>{fresh();if(panel.classList.contains('open'))shut()};
$('#try').onclick=()=>{panel.classList.add('open');$('#try').setAttribute('aria-expanded','true');$('input',panel).focus()};
$('#shut').onclick=shut;
start($('[name=scene]:checked').value);
if(location.protocol==='file:')window.__sq={small,bigHtml,inks,QUESTS}; // for the contact sheet
}
