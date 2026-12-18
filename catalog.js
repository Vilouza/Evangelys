/* Catalogue Evangelys : modèles, prix, liens Stripe et interaction des fiches. */
const CONTACT="contact@evangelys.fr";
const ROOT=window.EVANGELYS_ROOT||"";
const STRIPE={
  creche:{"9p":"https://buy.stripe.com/bJe8wO4QF6nl5SfaSIgUM0m"},
  lourdes:{9:"https://buy.stripe.com/28E9ASaaZ3b9fsP5yogUM01",12:"https://buy.stripe.com/7sY28q5UJbHFfsP9OEgUM02",15:"https://buy.stripe.com/3cI4gy2Ix2750xV6CsgUM03"},
  miraculeuse:{9:"https://buy.stripe.com/00wbJ03MBh1Z0xVd0QgUM04",12:"https://buy.stripe.com/4gM9ASfvj5jh6Wj4ukgUM05",15:"https://buy.stripe.com/bJe6oGgznfXVfsP9OEgUM06"},
  famille:{9:"https://buy.stripe.com/3cI14m6YN4fd4Obgd2gUM07",12:"https://buy.stripe.com/14AbJ02Ix9zxfsP0e4gUM08"},
  exvoto:{15:"https://buy.stripe.com/4gM4gy2Ix7rp4Ob7GwgUM0B"},
  colombes:{10:"https://buy.stripe.com/dRm9ASbf35jhgwTf8YgUM0D"},
  crecheor:{"10p":"https://buy.stripe.com/cNieVc6YN5jhgwT0e4gUM0n"},
  enfant:{10:"https://buy.stripe.com/fZu4gydnbh1Z5Sff8YgUM0o",15:"https://buy.stripe.com/eVq3cu5UJ3b980n6CsgUM0p",20:"https://buy.stripe.com/00w7sK2Ix27594r8KAgUM0q",25:"https://buy.stripe.com/dRm5kCgzn6nlbczf8YgUM0r"},
  "double-couronne":{10:"https://buy.stripe.com/00w8wObf3131eoL3qggUM0H",15:"https://buy.stripe.com/8x25kCdnbbHFdkH2mcgUM0I",20:"https://buy.stripe.com/eVq7sKfvjeTRcgD3qggUM0J",25:"https://buy.stripe.com/fZufZg0ApdPN6Wjf8YgUM0K",40:"https://buy.stripe.com/14A14m2Ix7rp3K73qggUM0P",50:"https://buy.stripe.com/28E14mfvjcLJcgD7GwgUM0Q",60:"https://buy.stripe.com/eVqfZggzndPNbcz7GwgUM0R",70:"https://buy.stripe.com/eVq28q82RfXV4Ob2mcgUM0S"},
  coeur:{10:"https://buy.stripe.com/00w8wOdnbh1Z94r6CsgUM0s",15:"https://buy.stripe.com/00w5kCdnbcLJdkH4ukgUM0t",20:"https://buy.stripe.com/14A9AS3MB6nl4ObaSIgUM0u",25:"https://buy.stripe.com/9B6dR83MB6nlfsP3qggUM0v"},
  phospho:{10:"https://buy.stripe.com/14AfZg0Ap275cgDd0QgUM0w",15:"https://buy.stripe.com/3cI9AS3MBfXV4Ob8KAgUM0x",20:"https://buy.stripe.com/5kQ3cufvjdPN80n5yogUM0y",25:"https://buy.stripe.com/8x29AS6YN6nldkHgd2gUM0z"},
  marie22:{22:"https://buy.stripe.com/bJe7sKerf131a8ve4UgUM0A"},
  grande:{40:"https://buy.stripe.com/7sY14m6YN3b9dkH8KAgUM0E",50:"https://buy.stripe.com/eVq9ASerfaDB1BZe4UgUM0F"},
  buste:{15:"https://buy.stripe.com/4gMeVc6YNfXV0xV5yogUM0G"}
};
/* Lien propre à une couleur : l'ex-voto, et la Vierge double couronne
   (les 40–70 cm n'existent qu'en blanc). */
const STRIPE_COLOR={
  exvoto:{
    "Blanc":{15:"https://buy.stripe.com/4gM4gy2Ix7rp4Ob7GwgUM0B"},
    "Doré":{15:"https://buy.stripe.com/28E3cu96V6nl94rd0QgUM0C"}
  },
  "double-couronne":{
    "Blanc":{10:"https://buy.stripe.com/00w8wObf3131eoL3qggUM0H",15:"https://buy.stripe.com/8x25kCdnbbHFdkH2mcgUM0I",20:"https://buy.stripe.com/eVq7sKfvjeTRcgD3qggUM0J",25:"https://buy.stripe.com/fZufZg0ApdPN6Wjf8YgUM0K",40:"https://buy.stripe.com/14A14m2Ix7rp3K73qggUM0P",50:"https://buy.stripe.com/28E14mfvjcLJcgD7GwgUM0Q",60:"https://buy.stripe.com/eVqfZggzndPNbcz7GwgUM0R",70:"https://buy.stripe.com/eVq28q82RfXV4Ob2mcgUM0S"},
    "Blanc & couronnes or":{10:"https://buy.stripe.com/eVqaEWdnb5jhbcz6CsgUM0T",15:"https://buy.stripe.com/5kQ5kCgzn2753K7bWMgUM0U",20:"https://buy.stripe.com/6oU28q82R4fd1BZ1i8gUM0V",25:"https://buy.stripe.com/aFa00i0Aph1Z94r6CsgUM0W"}
  }
};
/* Lots de Vierges : chaque Vierge en plus coûte 2 € de moins. */
const LOTS={
  lourdes:{9:{2:"https://buy.stripe.com/bJe7sK5UJ8vt5Sf5yogUM09",3:"https://buy.stripe.com/aFadR83MBh1Z2G34ukgUM0a"},
           12:{2:"https://buy.stripe.com/bJe14m2Ix275dkH1i8gUM0b",3:"https://buy.stripe.com/5kQ3cu0ApdPN4Obe4UgUM0c"},
           15:{2:"https://buy.stripe.com/4gM5kCerf6nlfsPd0QgUM0d",3:"https://buy.stripe.com/fZu9ASfvjaDB1BZ2mcgUM0e"}},
  miraculeuse:{9:{2:"https://buy.stripe.com/aFaaEWerfbHF1BZ9OEgUM0f",3:"https://buy.stripe.com/14A4gydnbeTR4Ob3qggUM0g"},
           12:{2:"https://buy.stripe.com/eVq00igzn4fd5Sf0e4gUM0h",3:"https://buy.stripe.com/7sY9ASgzneTR2G39OEgUM0i"},
           15:{2:"https://buy.stripe.com/4gM28qaaZ3b95Sf4ukgUM0j",3:"https://buy.stripe.com/28E3cu82R8vta8v0e4gUM0k"}}
};
const lotPrice=(base,n)=>base*n-2*(n-1);
const lab=z=>z.label||`${z.cm} cm`;
const src=p=>`${ROOT}cut/${/\.(webp|jpe?g|png)$/i.test(p)?p:p+".webp"}`;
const pageHref=slug=>`${ROOT}${slug}/`;

const MODELS=[
  {id:"creche",slug:"creche-de-noel-9-pieces",name:"La crèche de Noël",kind:"10 pièces",
   text:"Une crèche de Noël moderne en 10 pièces : l'arche à l'étoile, Joseph, Marie, l'Enfant dans sa mangeoire, l'âne, le bœuf et les trois Rois mages et leur dromadaire. Des formes simples et douces, toutes en blanc, pour une crèche moderne sur une étagère ou une cheminée.",
   colors:[{name:"Blanc",hex:"#f4f4f2",photos:["creche-photo-1","creche-photo-2","creche-photo-3"]}],
   sizes:[{cm:"9p",label:"Les 10 pièces",price:30}]},
  {id:"lourdes",slug:"statue-notre-dame-de-lourdes",name:"Notre-Dame de Lourdes",kind:"Mains jointes · chapelet",
   text:"Statue de Notre-Dame de Lourdes telle qu'elle est apparue à Bernadette : le voile tombant sur les épaules, les mains jointes, le chapelet glissé au bras et une rose à chaque pied, posée sur le rocher de la grotte.",
   colors:[
     {name:"Blanc",hex:"#f4f4f2",photos:["lourdes-blanc-1","lourdes-blanc-2","lourdes-blanc-3"]},
     {name:"Or mat",hex:"#b8973f",photos:["lourdes-ormat-1","lourdes-ormat-2","lourdes-ormat-3"]},
     {name:"Or satiné",hex:"#d9a35a",photos:["lourdes-orsatin-1","lourdes-orsatin-2","lourdes-orsatin-3"]},
     {name:"Gris",hex:"#7d7f85",photos:["lourdes-gris-1","lourdes-gris-2","lourdes-gris-3"]},
     {name:"Bleu ciel",hex:"#4fb3d9",photos:["lourdes-bleu-1","lourdes-bleu-2","lourdes-bleu-3"]}],
   sizes:[{cm:9,price:7},{cm:12,price:9},{cm:15,price:12}]},
  {id:"miraculeuse",slug:"statue-vierge-miraculeuse",name:"La Vierge Miraculeuse",kind:"Mains ouvertes",
   text:"Statue de la Vierge Miraculeuse, les bras ouverts et les mains tendues vers ceux qui la prient, d'après l'apparition de la rue du Bac. Le manteau s'ouvre en larges plis jusqu'au socle.",
   colors:[
     {name:"Or",hex:"#d8a542",photos:["miraculeuse-or"]},
     {name:"Blanc",hex:"#f4f4f2",photos:["miraculeuse-blanc"]},
     {name:"Anthracite",hex:"#4a4d52",photos:["miraculeuse-anthracite"]},
     {name:"Noir",hex:"#151515",photos:["miraculeuse-noir"]}],
   sizes:[{cm:9,price:7},{cm:12,price:9},{cm:15,price:12}]},
  {id:"famille",slug:"statue-sainte-famille",name:"La Sainte Famille",kind:"Joseph, Marie et l'Enfant",
   text:"Statue de la Sainte Famille : Joseph et Marie penchés l'un vers l'autre, l'Enfant entre leurs mains. Des visages à peine esquissés, pour une statue douce et moderne qui trouve sa place partout.",
   colors:[{name:"Blanc",hex:"#f4f4f2",photos:["famille-studio","famille-troisquarts","famille-profil"]}],
   sizes:[{cm:9,price:10},{cm:12,price:12}]},
  {id:"exvoto",slug:"ex-voto-coeur-sacre",name:"Ex-voto Cœur Sacré",kind:"Décoration murale",
   text:"Un cœur enflammé, entouré de rayons, à poser ou à accrocher au mur. Finition blanche ou dorée, 15 cm de haut. Il trouve sa place dans un coin prière, et se donne volontiers pour un baptême ou une communion. Expédition sous 2-3 jours.",
   colors:[
     {name:"Blanc",hex:"#f4f4f2",photos:["exvoto-1"]},
     {name:"Doré",hex:"#d8a542",photos:["exvoto-dore-1","exvoto-dore-2"]}],
   sizes:[{cm:15,price:12}]},
  {id:"colombes",slug:"lot-de-3-colombes-murales",name:"Lot de 3 colombes murales",kind:"Décoration murale",
   text:"Trois colombes à fixer au mur, 10 cm chacune, finition blanche. Elles s'alignent au-dessus d'un lit ou d'une commode, dans une chambre d'enfant ou près d'un coin prière. Un cadeau simple pour un baptême ou une communion. Expédition sous 2-3 jours.",
   colors:[{name:"Blanc",hex:"#f4f4f2",photos:["colombes-1","colombes-2","colombes-3","colombes-4"]}],
   sizes:[{cm:10,label:"10 cm chacune",price:14}]},
  {id:"crecheor",slug:"creche-de-noel-doree",name:"Crèche de Noël dorée",kind:"10 pièces · dorée",
   text:"Une crèche de Noël moderne en 10 pièces, finition dorée : l'arche à l'étoile, Joseph, Marie, l'Enfant dans sa mangeoire, l'âne, le bœuf, les trois Rois mages et leur dromadaire. Des formes simples et lumineuses, pour une étagère ou une table de fête.",
   colors:[{name:"Doré",hex:"#d8a542",photos:["creche-doree-1","creche-doree-2","creche-doree-3"]}],
   sizes:[{cm:"10p",label:"Les 10 pièces",price:35}]},
  {id:"enfant",slug:"statue-vierge-a-l-enfant",name:"La Vierge à l'Enfant",kind:"Couronnée · blanche et dorée",
   text:"La Vierge couronnée tient l'Enfant contre elle. Finition blanche et dorée : le manteau et le voile sont blancs, la couronne est dorée. De 10 à 25 cm, pour un coin prière ou un cadeau de baptême et de communion. Expédition sous 2-3 jours.",
   colors:[{name:"Blanc et or",hex:"#f4f4f2",photos:["enfant-1"]}],
   sizes:[{cm:10,price:15},{cm:15,price:22},{cm:20,price:29},{cm:25,price:36}]},
  {id:"double-couronne",slug:"statue-vierge-a-l-enfant-double-couronne",name:"La Vierge à l'Enfant double couronne",kind:"Socle rond · blanc ou couronnes dorées",
   text:"La Vierge Marie porte l'Enfant Jésus, tous deux couronnés, sur un socle rond épuré. Finition blanc ivoire mat, ou blanc avec les couronnes de Marie et de Jésus dorées. En blanc, de 10 à 70 cm, livraison offerte de 40 à 70 cm. Avec les couronnes dorées, de 10 à 25 cm. Fabriquée sur commande dans le Tarn, expédition sous 2-3 jours.",
   colors:[
     {name:"Blanc & couronnes or",hex:"#d8a542",swatch:"linear-gradient(135deg,#f7f4ee 42%,#d8a542 58%)",
      photos:["double-couronne-or-1","double-couronne-or-2","double-couronne-or-3"],
      cms:[10,15,20,25],
      prices:{10:17,15:25,20:33,25:41},
      note:"Les tailles de 40 à 70 cm sont proposées en blanc uniquement, avec la livraison offerte."},
     {name:"Blanc",hex:"#f4f4f2",photos:["double-couronne-blanc-1","double-couronne-blanc-2","double-couronne-blanc-3"]}],
   sizes:[{cm:10,price:15},{cm:15,price:22},{cm:20,price:29},{cm:25,price:36},{cm:40,price:60,freeShipping:true},{cm:50,price:70,freeShipping:true},{cm:60,price:80,freeShipping:true},{cm:70,price:90,freeShipping:true}]},
  {id:"coeur",slug:"statue-sacre-coeur",name:"Le Sacré-Cœur de Jésus",kind:"Blanche et or",
   text:"Statue du Sacré-Cœur : Jésus présente le cœur enflammé. Finition blanche et or, le cœur doré se détachant sur le manteau blanc. De 10 à 25 cm, pour un coin prière ou un cadeau de baptême, de communion ou de mariage. Expédition sous 2-3 jours.",
   colors:[{name:"Blanc et or",hex:"#f4f4f2",photos:["coeur-1","coeur-2","coeur-3"]}],
   sizes:[{cm:10,price:15},{cm:15,price:22},{cm:20,price:29},{cm:25,price:36}]},
  {id:"phospho",slug:"statue-lourdes-phosphorescente",name:"Notre-Dame de Lourdes phosphorescente",kind:"Veilleuse · bleu clair",
   text:"Notre-Dame de Lourdes en bleu clair, les mains jointes. Le jour, une statue lumineuse ; la nuit, elle brille doucement et veille sur la chambre. De 10 à 25 cm, pour une table de chevet ou une chambre d'enfant. Expédition sous 2-3 jours.",
   colors:[{name:"Bleu clair",hex:"#7ec8e3",photos:["phospho-1","phospho-2"]}],
   sizes:[{cm:10,price:15},{cm:15,price:22},{cm:20,price:29},{cm:25,price:36}]},
  {id:"marie22",slug:"statue-vierge-marie-22-cm",name:"Vierge Marie, 22 cm",kind:"Mains jointes · grand format",
   text:"Statue de la Vierge Marie, les mains jointes, inspirée de Notre-Dame de Lourdes. Le voile et la robe descendent en plis doux jusqu'au socle. Finition blanche, 22 cm. Elle trouve sa place dans un coin prière, sur une étagère ou une table de chevet. Un cadeau de baptême ou de communion. Expédition sous 2-3 jours.",
   colors:[{name:"Blanc",hex:"#f4f4f2",photos:["marie22-1","marie22-2"]}],
   sizes:[{cm:22,price:25}]},
  {id:"grande",slug:"grande-vierge-de-lourdes",name:"Grande Vierge de Lourdes",kind:"Mains jointes · grand format",
   text:"Une statue de Notre-Dame de Lourdes en grand format, imprimée en 3D et finie à la main. Blanche, les mains jointes, elle prend place dans un oratoire, une entrée, un jardin d'intérieur ou une chapelle. Fabriquée à la commande.",
   freeShipping:true,
   colors:[{name:"Blanc",hex:"#f4f4f2",photos:["grande-lourdes-1","grande-lourdes-2","grande-lourdes-3"]}],
   sizes:[{cm:40,price:60},{cm:50,price:70}]},
  {id:"buste",slug:"buste-personnalise",name:"Buste personnalisé avec Jésus d'après votre photo",kind:"15 cm · d'après votre photo",
   text:"Offrez un souvenir unique : nous réalisons un buste où Jésus serre dans ses bras la personne de votre choix, d'après votre photo. Idéal en hommage à un proche disparu, pour une première communion, un baptême ou un anniversaire.",
   colors:[{name:"Blanc",hex:"#f4f4f2",photos:["1-affiche-dame.jpg","2-photo-dame.jpg","3-buste-dame.jpg","4-affiche-garcon.jpg","5-photo-garcon.jpg","6-buste-garcon.jpg"],
     alts:[
       "Affiche : photo d'une dame à côté du buste blanc où Jésus la serre dans ses bras",
       "Portrait d'une dame, de face",
       "Buste blanc où Jésus serre une dame dans ses bras",
       "Affiche : photo d'un garçon à côté du buste blanc où Jésus le serre dans ses bras",
       "Portrait d'un garçon, de face",
       "Buste blanc où Jésus serre un garçon dans ses bras"
     ]}],
   sizes:[{cm:15,price:75}]}
];

function enhanceModel(el,m){
  const buy=el.querySelector("a.cta"),links=STRIPE[m.id]||{};
  const lots=LOTS[m.id],qtyBlock=el.querySelector(".qty-block"),qtysEl=el.querySelector(".qtys"),qtyLabel=el.querySelector(".qty-label"),hint=el.querySelector(".hint");
  let qty=1;
  const sizesEl=el.querySelector(".sizes:not(.qtys)"),sizeLabel=el.querySelector(".size-label"),priceEl=el.querySelector(".price"),reassure=el.querySelector(".reassure-price");
  let size=m.sizes[0];
  let current=m.colors[0];
  /* cms, sur une couleur, limite les tailles proposées (ex. couronnes or : 10 à 25 cm).
     prices, sur une couleur, remplace le prix de la taille (ex. couronnes or : +15 %). */
  function sizesFor(color){
    if(color&&color.cms) return m.sizes.filter(s=>color.cms.some(cm=>String(cm)===String(s.cm)));
    return m.sizes;
  }
  function refresh(){
    const allowed=sizesFor(current);
    if(!allowed.some(s=>String(s.cm)===String(size.cm))) size=allowed.find(s=>s.cm===25)||allowed[allowed.length-1];
    if(sizesEl){
      [...sizesEl.children].forEach(b=>{
        const ok=allowed.some(s=>String(s.cm)===String(b.dataset.cm));
        b.hidden=!ok;
        b.disabled=!ok;
        b.setAttribute("aria-pressed",ok&&String(b.dataset.cm)===String(size.cm));
      });
    }
    if(sizeLabel) sizeLabel.textContent=lab(size);
    const unitPrice=(current.prices&&current.prices[size.cm]!=null)?current.prices[size.cm]:size.price;
    const n=lots?qty:1,total=lotPrice(unitPrice,n);
    const free=!!(size.freeShipping||m.freeShipping);
    priceEl.innerHTML=n>1?`${total} € <s>${size.price*n} €</s>`:`${total} €`;
    if(reassure) reassure.textContent=free?`${total} €, livraison offerte`:`${total} € + 3,90 € de livraison`;
    const ship=el.querySelector(".ship");
    if(ship&&m.sizes.some(s=>s.freeShipping)&&!m.freeShipping){
      ship.innerHTML=free
        ?"Livraison offerte · fabriquée sur commande dans le Tarn · expédition sous 2-3 jours"
        :"Livraison 3,90 € · expédition sous 2-3 jours · offerte dès 30 € avec le code <b>LIVRAISON30</b>";
    }
    const colorLinks=STRIPE_COLOR[m.id]&&STRIPE_COLOR[m.id][current.name];
    const sized=colorLinks?colorLinks[size.cm]:links[size.cm];
    const pay=(n>1?lots[size.cm][n]:sized)||"";
    buy.href=pay||`${ROOT}#commander`;
    if(pay){buy.target="_blank";buy.rel="noopener";buy.textContent="Acheter";}
    else{buy.removeAttribute("target");buy.removeAttribute("rel");}
    if(qtyLabel) qtyLabel.textContent=n>1?`${n} Vierges`:"1 Vierge";
    if(qtysEl) [...qtysEl.children].forEach(b=>b.setAttribute("aria-pressed",+b.dataset.n===n));
    if(hint&&current.note){hint.hidden=false;hint.textContent=current.note;}
    else if(hint&&m.colors.length>1&&links[size.cm]&&!STRIPE_COLOR[m.id]){hint.hidden=false;hint.textContent=n>1?"Vous choisirez la couleur de chaque Vierge sur la page de paiement : vous pouvez les varier.":"Vous choisirez la couleur sur la page de paiement.";}
    else if(hint) hint.hidden=true;
  }
  if(lots&&qtyBlock&&qtysEl){
    qtyBlock.hidden=false;
    qtysEl.innerHTML="";
    [1,2,3].forEach(n=>{const b=document.createElement("button");b.type="button";b.className="size";b.dataset.n=n;b.textContent=n;b.onclick=()=>{qty=n;refresh();};qtysEl.appendChild(b);});
  }
  if(sizesEl){
    sizesEl.innerHTML="";
    function setSize(sz){
      if(!sizesFor(current).some(s=>String(s.cm)===String(sz.cm))) return;
      size=sz;refresh();
    }
    m.sizes.forEach(sz=>{
      const b=document.createElement("button");b.type="button";b.className="size";b.dataset.cm=sz.cm;
      b.textContent=lab(sz);b.onclick=()=>setSize(sz);sizesEl.appendChild(b);
    });
    setSize(size);
    if(sizesEl.parentElement) sizesEl.parentElement.hidden=m.sizes.length<2;
  }else{
    refresh();
  }
  const img=el.querySelector(".frame img"),thumbs=el.querySelector(".thumbs"),
        chips=el.querySelector(".chips"),label=el.querySelector(".label b");
  function show(color,i){
    current=color;
    img.src=src(color.photos[i]);
    img.alt=photoAlt(m,color,i);
    if(label) label.textContent=color.name;
    if(chips) [...chips.children].forEach(c=>c.setAttribute("aria-pressed",c.dataset.c===color.name));
    if(thumbs){
      thumbs.innerHTML="";thumbs.hidden=color.photos.length<2;
      color.photos.forEach((p,j)=>{
        const b=document.createElement("button");b.type="button";
        b.setAttribute("aria-label",(color.alts&&color.alts[j])||`Vue ${j+1}`);b.setAttribute("aria-pressed",j===i);
        b.innerHTML=`<img src="${src(p)}" alt="" loading="lazy">`;
        b.onclick=()=>show(color,j);thumbs.appendChild(b);
      });
    }
    refresh();
  }
  if(chips){
    chips.innerHTML="";
    m.colors.forEach(c=>{
      const b=document.createElement("button");b.type="button";b.className="chip";
      b.dataset.c=c.name;b.style.background=c.swatch||c.hex;b.setAttribute("aria-label",c.name);b.title=c.name;
      b.onclick=()=>show(c,0);chips.appendChild(b);
    });
    if(m.colors.length<2) chips.hidden=true;
  }
  const ask=el.querySelector("a.ask");
  if(ask){
    ask.addEventListener("click",()=>{
      const fModel=document.getElementById("f-model"),fColor=document.getElementById("f-color"),fSize=document.getElementById("f-size");
      if(!fModel||typeof fillColors!=="function") return;
      fModel.value=m.id;fillColors();if(fColor) fColor.value=current.name;if(typeof fillSizes==="function") fillSizes();if(fSize) fSize.value=size.cm;
    });
  }
  show(current,0);
}

function photoAlt(m,color,i){
  if(color.alts&&color.alts[i]) return color.alts[i];
  const view=color.photos.length>1?`, vue ${i+1}`:"";
  return `${m.name}, ${color.name.toLowerCase()}${view}`;
}

function enhanceCatalog(){
  document.documentElement.classList.add("js");
  MODELS.forEach(m=>{
    const el=document.getElementById(m.id);
    if(el) enhanceModel(el,m);
  });
}
