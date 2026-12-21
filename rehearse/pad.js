(function(){
var ids=["want","glad","first","a","b","c","d","got","closest","chap","why","surprise","unsaid"];
var K="dabney-rehearsal-pad-v1",st=document.getElementById("state");
var data={};try{data=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
ids.forEach(function(i){var el=document.getElementById(i);el.value=data[i]||"";
 el.addEventListener("input",function(){data[i]=el.value;try{localStorage.setItem(K,JSON.stringify(data));st.textContent="saved in this browser"}catch(e){st.textContent="could not save here; use Download"}})});
document.getElementById("dl").onclick=function(){
 var t="# Rehearsal\n\n## What I want\n"+v("want")+"\n\n## Glad to hear\n"+v("glad")+"\n\n## First message\n"+v("first")+"\n\n## If they answer\nA) "+v("a")+"\nB) "+v("b")+"\nC) "+v("c")+"\nD) "+v("d")+"\n\n## Compared\nGot: "+v("got")+"\nClosest branch: "+v("closest")+"\nC branch happened: "+v("chap")+"\nWhy the gap: "+v("why")+"\nSurprise: "+v("surprise")+"\nUnsaid: "+v("unsaid")+"\n";
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/plain"}));a.download="rehearsal.txt";a.click()};
document.getElementById("clear").onclick=function(){if(confirm("Clear everything on this pad?")){ids.forEach(function(i){document.getElementById(i).value=""});data={};localStorage.removeItem(K);st.textContent="cleared"}};
function v(i){return document.getElementById(i).value}
})();
