{
const copy={
en:['Connect with EchoVerse','Join Our Community'],
ar:['تواصل مع EchoVerse','انضم إلى مجتمعنا'],
nl:['Volg EchoVerse','Word lid van onze community'],
fr:['Retrouvez EchoVerse','Rejoignez notre communauté'],
de:['Vernetze dich mit EchoVerse','Werde Teil unserer Community'],
es:['Conecta con EchoVerse','Únete a nuestra comunidad'],
ja:['EchoVerseとつながる','コミュニティに参加'],
ko:['EchoVerse와 소통하기','커뮤니티 참여하기']}
function translateSocials(){
 const [title,cta]=copy[document.documentElement.lang]||copy.en
 document.querySelector('#connect').textContent=title
 document.querySelector('#join').textContent=cta
}
translateSocials()
document.querySelector('#lang').addEventListener('change',translateSocials)
for(const card of document.querySelectorAll('.networks a')){
 card.onpointermove=e=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const r=card.getBoundingClientRect()
  card.style.setProperty('--yaw',((e.clientX-r.left)/r.width-.5)*23+'deg')
  card.style.setProperty('--pitch',(.5-(e.clientY-r.top)/r.height)*19+'deg')
 }
 card.onpointerleave=()=>card.removeAttribute('style')
}
}
{
const names={en:'Community',ar:'المجتمع',fr:'Communauté',de:'Community',nl:'Community',es:'Comunidad',ja:'コミュニティ',ko:'커뮤니티'}
const link=document.querySelector('nav a[href="#community"]')
function localizeLink(){link.textContent=names[document.documentElement.lang]}
localizeLink()
document.querySelector('#lang').addEventListener('change',localizeLink)
const links=document.querySelector('footer .socials').cloneNode(true)
links.className='quickLinks'
for(const a of links.children){a.title=a.ariaLabel=a.textContent.trim()}
document.querySelector('.reveal').append(links)
}
