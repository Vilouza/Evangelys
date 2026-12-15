/* Avis publics de la boutique Etsy Evangelys, recopiés tels quels.
   Pour en ajouter un : une entrée dans REVIEWS.
   L'ordre du tableau est l'ordre d'affichage.
   slug, s'il est renseigné, relie l'avis à une fiche du site. */
const ETSY_REVIEWS_URL="https://www.etsy.com/shop/Evangelys#reviews";
const REVIEW_MONTHS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];

const REVIEWS=[
  {
    author:"Anna",
    rating:5,
    date:"2026-12-15",
    text:"Parfait, vendeur attentionné et relation top. Les coeurs sont très chouettes",
    article:"Ex-voto Cœur Sacré blanc",
    slug:"ex-voto-coeur-sacre"
  },
  {
    author:"Anne",
    rating:5,
    date:"2026-11-28",
    text:"Tout est parfait. Vendeur très sympa",
    article:"Crèche de Noël blanche",
    slug:"creche-de-noel-9-pieces"
  }
];

function esc(s){
  return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
}

function formatReviewDate(iso){
  const p=String(iso).split("-");
  if(p.length!==3) return String(iso);
  const y=+p[0],m=+p[1],d=+p[2];
  if(!y||m<1||m>12||!d) return String(iso);
  return `${d} ${REVIEW_MONTHS[m-1]} ${y}`;
}

function starsHtml(rating){
  const n=Math.max(0,Math.min(5,rating|0));
  return `<span class="stars" role="img" aria-label="${n} sur 5"><span class="stars-on" aria-hidden="true">${"★".repeat(n)}</span><span class="stars-off" aria-hidden="true">${"★".repeat(5-n)}</span></span>`;
}

function articleHtml(r){
  const name=esc(r.article);
  if(!r.slug) return name;
  const root=window.EVANGELYS_ROOT||"";
  return `<a href="${esc(root+r.slug+"/")}">${name}</a>`;
}

function reviewBy(r){
  return `<footer class="review-by">${starsHtml(r.rating)}<span class="review-name">${esc(r.author)}</span><time datetime="${esc(r.date)}">${formatReviewDate(r.date)}</time></footer>`;
}

function renderReviews(){
  const list=document.querySelector("[data-reviews]");
  if(list){
    list.innerHTML=REVIEWS.map(r=>`<li class="review"><blockquote><p>${esc(r.text)}</p>${reviewBy(r)}</blockquote><p class="review-item">Article : ${articleHtml(r)}</p></li>`).join("");
  }
  document.querySelectorAll("[data-review-for]").forEach(el=>{
    const found=REVIEWS.filter(r=>r.slug===el.getAttribute("data-review-for"));
    if(!found.length) return;
    el.innerHTML=found.map(r=>`<blockquote><p>${esc(r.text)}</p>${reviewBy(r)}</blockquote><p class="review-item">Article : ${esc(r.article)}</p>`).join("")
      +`<p class="review-source"><a href="${ETSY_REVIEWS_URL}" target="_blank" rel="noopener">Avis vérifiés sur Etsy</a></p>`;
    el.hidden=false;
  });
}

if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",renderReviews);
else renderReviews();
