/* FunWorld Art Registry — canonical artwork bridge
 * Raster-first for installed WebP assets, deterministic SVG fallback for tokens
 * not yet backed by raster files. All game modules call FunWorld.art.picture().
 */
(function(){
  'use strict';
  window.FunWorld = window.FunWorld || {};
  const ROOT='art/';
  const map = {
    '🐪':'animals/camel','🐫':'animals/camel','camel':'animals/camel',
    '🦁':'animals/lion','lion':'animals/lion',
    '🐘':'animals/elephant','elephant':'animals/elephant',
    '🦒':'animals/giraffe','giraffe':'animals/giraffe',
    '🦓':'animals/zebra','zebra':'animals/zebra',
    '🐴':'animals/horse','horse':'animals/horse',
    '🐮':'animals/cow','🐄':'animals/cow','cow':'animals/cow',
    '🐑':'animals/sheep','sheep':'animals/sheep',
    '🐐':'animals/goat','goat':'animals/goat',
    '🐰':'animals/rabbit','🐇':'animals/rabbit','rabbit':'animals/rabbit',
    '🦆':'birds/duck','duck':'birds/duck',
    '🦅':'birds/falcon','falcon':'birds/falcon',
    '🐦':'birds/pigeon','pigeon':'birds/pigeon',
    '🐜':'insects/ant','ant':'insects/ant',
    '🐝':'insects/bee','bee':'insects/bee',
    '🦋':'insects/butterfly','butterfly':'insects/butterfly',
    '🐞':'insects/ladybug','ladybug':'insects/ladybug',
    '🌳':'plants/generic_tree','generic_tree':'plants/generic_tree','tree':'plants/generic_tree',
    '🌴':'plants/palm_tree','palm_tree':'plants/palm_tree',
    '🫒':'plants/olive_tree','olive_tree':'plants/olive_tree',
    '🍎':'fruits/apple','apple':'fruits/apple',
    '🍌':'fruits/banana','banana':'fruits/banana',
    '🍊':'fruits/orange','orange':'fruits/orange',
    '🍇':'fruits/grapes','grapes':'fruits/grapes',
    '🏠':'objects/house','house':'objects/house',
    '⚽':'objects/football','football':'objects/football',
    '📖':'objects/book','book':'objects/book',
    '✏️':'objects/pencil','✏':'objects/pencil','pencil':'objects/pencil',
    '🪑':'objects/chair','chair':'objects/chair',
    '🪵':'objects/table','table':'objects/table',
    '🔑':'objects/key','key':'objects/key',
    '🚪':'objects/door','door':'objects/door',
    '🚗':'vehicles/car','car':'vehicles/car',
    '🚲':'vehicles/bicycle','bicycle':'vehicles/bicycle',
    '🏖️':'places/beach','beach':'places/beach',
    '🏔️':'places/mountains','mountains':'places/mountains',
    '🌊':'places/river','river':'places/river',
    // non-raster tokens use the deterministic SVG fallback below
    '🦊':'fallback:fox','fox':'fallback:fox','🐻':'fallback:bear','bear':'fallback:bear',
    '🐶':'fallback:dog','dog':'fallback:dog','🐱':'fallback:cat','cat':'fallback:cat',
    '🐧':'fallback:penguin','penguin':'fallback:penguin','🐋':'fallback:whale','whale':'fallback:whale',
    '🐸':'fallback:frog','frog':'fallback:frog','🐭':'fallback:mouse','mouse':'fallback:mouse',
    '🐯':'fallback:tiger','tiger':'fallback:tiger','🐵':'fallback:monkey','monkey':'fallback:monkey',
    '🐨':'fallback:koala','koala':'fallback:koala','🐼':'fallback:panda','panda':'fallback:panda',
    '🦄':'fallback:unicorn','unicorn':'fallback:unicorn','🦉':'fallback:owl','owl':'fallback:owl',
    '🐟':'fallback:fish','fish':'fallback:fish','🐬':'fallback:fish','🦭':'fallback:fish',
    '🌙':'fallback:moon','moon':'fallback:moon','☀️':'fallback:sun','sun':'fallback:sun',
    '⭐':'fallback:star','star':'fallback:star','☁️':'fallback:cloud','cloud':'fallback:cloud',
    '🌧️':'fallback:rain','rain':'fallback:rain','🌸':'fallback:flower','flower':'fallback:flower',
    '🌹':'fallback:rose','rose':'fallback:rose','🌷':'fallback:tulip','tulip':'fallback:tulip',
    '🌻':'fallback:sunflower','sunflower':'fallback:sunflower','🌿':'fallback:leaf','leaf':'fallback:leaf',
    '🌱':'fallback:grass','grass':'fallback:grass','🌾':'fallback:wheat','wheat':'fallback:wheat',
    '🌽':'fallback:corn','corn':'fallback:corn','🍕':'fallback:pizza','pizza':'fallback:pizza',
    '🍐':'fallback:pear','pear':'fallback:pear','🍒':'fallback:cherry','cherry':'fallback:cherry',
    '🍓':'fallback:strawberry','strawberry':'fallback:strawberry','🍉':'fallback:watermelon','watermelon':'fallback:watermelon',
    '🥕':'fallback:carrot','carrot':'fallback:carrot','🥖':'fallback:bread','bread':'fallback:bread',
    '🥝':'fallback:kiwi','kiwi':'fallback:kiwi','🚀':'fallback:rocket','rocket':'fallback:rocket',
    '🚌':'fallback:bus','bus':'fallback:bus'
  };

  const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const colors={fox:'#E97832',bear:'#8A5A3B',dog:'#B98B5A',cat:'#8D8D8D',penguin:'#33415C',
    fish:'#45A9C7',whale:'#4B7DBA',frog:'#62B85A',mouse:'#9B8E9A',tiger:'#E6A43A',
    monkey:'#9A6848',koala:'#9BA6A6',panda:'#FFFFFF',unicorn:'#D8B4FE',eagle:'#6D5845',
    owl:'#8A6A4A',seagull:'#F5F5F5',sun:'#FFD34D',moon:'#A99BFF',star:'#FFD34D',
    cloud:'#FFFFFF',rain:'#58C9E8',flower:'#FF8FB1',rose:'#E8483F',tulip:'#FF8FB1',
    sunflower:'#FFD34D',grass:'#7ED957',leaf:'#63B35A',wheat:'#E5B94C',corn:'#F2C94C',
    apple:'#E8483F',pear:'#A9C66B',cherry:'#E8483F',strawberry:'#E8483F',watermelon:'#7ED957',
    carrot:'#F28C28',pizza:'#FF9F43',bread:'#D7A66A',kiwi:'#7AAE3B',ball:'#45C4B0',
    rocket:'#9B7BFF',bus:'#FFD34D',train:'#E8483F',ambulance:'#FFFFFF',taxi:'#FFD34D',
    ship:'#58C9E8',traffic:'#E8483F',cart:'#9B7BFF',compass:'#45C4B0',ruler:'#58C9E8',
    microscope:'#9B7BFF',magnifier:'#33305A',book2:'#58C9E8',computer:'#58C9E8',
    hospital:'#FFFFFF',school:'#FFD34D',castle:'#9B7BFF',factory:'#9B7BFF'};

  function fallback(id,label){
    const k=String(id).toLowerCase();
    const c=colors[k]||'#58C9E8';
    const animal=['fox','bear','dog','cat','penguin','fish','whale','frog','mouse','tiger','monkey','koala','panda','unicorn','eagle','owl'].includes(k);
    let body='';
    if(animal){
      const dark=k==='penguin'||k==='panda'?'#33305A':'#5B4636';
      body='<ellipse cx="50" cy="58" rx="28" ry="25" fill="'+c+'" stroke="#33305A" stroke-width="4"/>'+
        '<circle cx="38" cy="45" r="5" fill="'+dark+'"/><circle cx="62" cy="45" r="5" fill="'+dark+'"/>'+
        '<path d="M43 60 Q50 67 57 60" fill="none" stroke="#33305A" stroke-width="3" stroke-linecap="round"/>'+
        '<path d="M24 39 Q17 27 28 24" fill="'+c+'" stroke="#33305A" stroke-width="4"/>'+
        '<path d="M76 39 Q83 27 72 24" fill="'+c+'" stroke="#33305A" stroke-width="4"/>';
      if(k==='penguin') body='<ellipse cx="50" cy="58" rx="29" ry="34" fill="#33305A" stroke="#33305A" stroke-width="4"/><ellipse cx="50" cy="64" rx="20" ry="25" fill="#FFF"/><circle cx="41" cy="43" r="4" fill="#FFF"/><circle cx="59" cy="43" r="4" fill="#FFF"/><path d="M45 51 L55 51 L50 57Z" fill="#FF9F43"/>';
      if(k==='fish'||k==='whale') body='<ellipse cx="48" cy="52" rx="30" ry="20" fill="'+c+'" stroke="#33305A" stroke-width="4"/><path d="M75 52 L94 38 L94 66Z" fill="'+c+'" stroke="#33305A" stroke-width="4"/><circle cx="37" cy="47" r="4" fill="#33305A"/>';
    } else {
      body='<circle cx="50" cy="50" r="32" fill="'+c+'" stroke="#33305A" stroke-width="4"/><path d="M30 55 Q50 72 70 55" fill="none" stroke="#33305A" stroke-width="4" stroke-linecap="round"/><circle cx="39" cy="44" r="4" fill="#33305A"/><circle cx="61" cy="44" r="4" fill="#33305A"/>';
      if(k==='rocket') body='<path d="M50 12 Q72 28 65 65 L50 82 35 65 Q28 28 50 12Z" fill="'+c+'" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="38" r="8" fill="#FFF"/><path d="M43 72 L50 92 57 72" fill="#FF9F43" stroke="#33305A" stroke-width="3"/>';
      if(k==='bus') body='<rect x="17" y="28" width="66" height="42" rx="8" fill="'+c+'" stroke="#33305A" stroke-width="4"/><rect x="25" y="36" width="18" height="13" fill="#FFF"/><rect x="47" y="36" width="28" height="13" fill="#FFF"/><circle cx="32" cy="73" r="7" fill="#33305A"/><circle cx="68" cy="73" r="7" fill="#33305A"/>';
    }
    return '<svg class="fw-picture-svg fw-picture-fallback" viewBox="0 0 100 100" role="img" aria-label="'+esc(label||id)+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  }

  function picture(id,label,options){
    const token=String(id??'');
    const path=map[token]||map[token.trim()];
    const cls='fw-picture';
    if(path && !path.startsWith('fallback:')){
      const alt=esc(label||token);
      return '<img class="'+cls+'" loading="lazy" decoding="async" alt="'+alt+'" src="'+ROOT+path+'.webp" onerror="this.replaceWith(FunWorld.art.fallback('+JSON.stringify(token)+','+JSON.stringify(label||token)+'))">';
    }
    const fallbackId=path&&path.startsWith('fallback:')?path.slice(9):token;
    return fallback(fallbackId,label);
  }

  const api={picture,fallback,resolve:(id)=>map[String(id??'')]||null,catalog:Object.values(map)};
  FunWorld.art=api;
  document.documentElement.classList.add('funworld-art-ready');
})();
