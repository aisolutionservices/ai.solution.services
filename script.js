// Review form + approved reviews list (reviews.html)
// Address of the Google Apps Script that saves reviews to the sheet
var REVIEW_ENDPOINT="https://script.google.com/macros/s/AKfycbziP58HR9GQnm5RaST-PMX3980bRsHzx-GDLaUSYmte0_VHXRNYGuK8cAyOUZN1a01mhQ/exec";
// Text shown in the review form, English and Hindi
var RV_TEXT={"en": {"labels": ["Not good", "Could be better", "Okay", "Good", "Loved it"], "tap": "Tap a face to rate", "eRate": "Tap a face to rate first", "eName": "Enter your name", "eSvc": "Choose the service you used", "eText": "Write a short review (at least 10 characters)", "eConsent": "Please agree that your first name and review may be published if approved.", "closed": "Reviews are not open yet. Please check back soon.", "sending": "Sending…", "ok": "Thank you. Your review will appear after I approve it.", "unverified": "The page could not confirm that your review reached us. Please keep a copy and contact me if needed.", "fail": "Couldn't send your review. Check your internet and try again.", "send": "Send review"}, "hi": {"labels": ["अच्छा नहीं", "बेहतर हो सकता था", "ठीक-ठाक", "अच्छा", "बहुत पसंद आया"], "tap": "रेटिंग देने के लिए किसी चेहरे पर टैप करें", "eRate": "पहले किसी चेहरे पर टैप करके रेटिंग दें", "eName": "अपना नाम लिखें", "eSvc": "वह सेवा चुनें जो आपने ली", "eText": "कम से कम 10 अक्षरों का छोटा रिव्यू लिखें", "eConsent": "मंज़ूरी मिलने पर आपका पहला नाम और रिव्यू वेबसाइट पर दिख सकता है। भेजने से पहले कृपया सहमति दें।", "closed": "रिव्यू अभी शुरू नहीं हुए हैं। कृपया थोड़ी देर बाद आइए।", "sending": "भेजा जा रहा है…", "ok": "धन्यवाद। मेरी मंज़ूरी के बाद आपका रिव्यू दिखेगा।", "unverified": "यह पेज पुष्टि नहीं कर पाया कि आपका रिव्यू हमें मिला है या नहीं। कृपया उसकी एक कॉपी रखें और ज़रूरत हो तो मुझसे संपर्क करें।", "fail": "आपका रिव्यू नहीं भेजा जा सका। इंटरनेट जाँचकर फिर कोशिश करें।", "send": "रिव्यू भेजें"}};
function classifyReviewReceipt(response){
  if(!response||response.type==="opaque"){return "unverified";}
  return response.ok?"confirmed":"failed";
}
window.AIS_REVIEW_RECEIPT=classifyReviewReceipt;
function hasReviewConsent(checkbox){return !!(checkbox&&checkbox.checked===true);}
window.AIS_REVIEW_CONSENT=hasReviewConsent;
// One face for each rating from 1 to 5
var RV_EMOJI=["\ud83d\ude1e", "\ud83d\ude15", "\ud83d\ude10", "\ud83d\ude42", "\ud83d\ude0d"];
// Inquiry forms ("Start Your Project" and "Contact"): build a message from the form
// and open it in WhatsApp or the email app. Nothing is sent to or saved on the website.
var ST_TEXT={
  en:{hello:"Hello, I want to start a project.",name:"Name",svc:"Service",need:"Requirement",budget:"Budget",when:"Needed by",none:"Not decided",subject:"Project inquiry: AI Solution Services",
      eName:"Please enter your name.",eSvc:"Please choose a service.",eNeed:"Please describe what you need in a few words (at least 10 characters).",okWa:"Opening WhatsApp...",okEm:"Opening your email app..."},
  hi:{hello:"नमस्ते, मुझे अपना प्रोजेक्ट शुरू करना है।",name:"नाम",svc:"सेवा",need:"ज़रूरत",budget:"बजट",when:"कब तक चाहिए",none:"अभी तय नहीं",subject:"प्रोजेक्ट इन्क्वायरी: AI Solution Services",
      eName:"कृपया अपना नाम लिखें।",eSvc:"कृपया सेवा चुनें।",eNeed:"कृपया कुछ शब्दों में बताइए कि आपको क्या चाहिए (कम से कम 10 अक्षर)।",okWa:"व्हाट्सऐप खुल रहा है...",okEm:"आपका ईमेल ऐप खुल रहा है..."}
};
function startInit(){
  var form=document.querySelector("form.stform");
  if(!form){return;}
  var L=document.documentElement.lang==="hi"?"hi":"en";
  var T=ST_TEXT[L];
  var err=form.querySelector(".rverr");
  form.addEventListener("submit",function(ev){
    ev.preventDefault();
    err.className="rverr";
    var clean=function(v){return v.replace(/\s+/g," ").trim();};
    var val=function(k){return form.elements[k]?clean(form.elements[k].value):"";};
    var n=val("n"),s=val("s"),t=val("t"),b=val("b"),d=val("d");
    var method=form.elements["c"]?form.elements["c"].value:"whatsapp";
    if(n.length<2){err.textContent=T.eName;return;}
    if(!s){err.textContent=T.eSvc;return;}
    if(t.length<10){err.textContent=T.eNeed;return;}
    var msg=T.hello+"\n"+T.name+": "+n+"\n"+T.svc+": "+s+"\n"+T.need+": "+t;
    if(b){msg+="\n"+T.budget+": "+b;}
    msg+="\n"+T.when+": "+(d||T.none);
    err.className="rvok";
    if(method==="email"){
      err.textContent=T.okEm;
      window.location.href="mailto:ai.solution.services.prince@gmail.com?subject="+encodeURIComponent(T.subject)+"&body="+encodeURIComponent(msg);
    }else{
      err.textContent=T.okWa;
      window.open("https://wa.me/919760695417?text="+encodeURIComponent(msg),"_blank","noopener");
    }
  });
}

// Sets up the review form (only does something on pages that have it)
function rvInit(){
  var L=document.documentElement.lang==="hi"?"hi":"en";
  var T=RV_TEXT[L];
  var form=document.querySelector("form.rvform");
  if(form){
    var rating=0,opened=Date.now();
    var btns=form.querySelectorAll(".faces button");
    var lab=form.querySelector(".rvlab"),err=form.querySelector(".rverr"),ok=form.querySelector(".rvok"),send=form.querySelector("button[type=submit]");
    var press=function(b){for(var j=0;j<btns.length;j++){btns[j].setAttribute("aria-pressed",btns[j]===b?"true":"false");}};
    for(var i=0;i<btns.length;i++){(function(b){b.addEventListener("click",function(){rating=Number(b.getAttribute("data-v"));press(b);lab.textContent=T.labels[rating-1];err.textContent="";});})(btns[i]);}
    form.addEventListener("submit",function(ev){
      ev.preventDefault();ok.textContent="";ok.className="rvok";
      var n=form.elements["n"].value.replace(/\s+/g," ").trim(),s=form.elements["s"].value,t=form.elements["t"].value.replace(/\s+/g," ").trim();
      if(!rating){err.textContent=T.eRate;return;}
      if(n.length<2){err.textContent=T.eName;return;}
      if(!s){err.textContent=T.eSvc;return;}
      if(t.length<10){err.textContent=T.eText;return;}
      if(!hasReviewConsent(form.elements["publicConsent"])){err.textContent=T.eConsent;return;}
      err.textContent="";
      if(!REVIEW_ENDPOINT){err.textContent=T.closed;return;}
      send.disabled=true;send.textContent=T.sending;
      fetch(REVIEW_ENDPOINT,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({n:n,s:s,r:rating,t:t,l:L,w:form.elements["w"].value,ft:Date.now()-opened})}).then(function(response){
        var receipt=classifyReviewReceipt(response);
        if(receipt==="failed"){throw new Error("Review request failed");}
        if(receipt==="confirmed"){
          ok.textContent=T.ok;form.reset();rating=0;press(null);lab.textContent=T.tap;
        }else{
          ok.className="rvwarn";ok.textContent=T.unverified;
        }
        send.disabled=false;send.textContent=T.send;
      }).catch(function(){err.textContent=T.fail;send.disabled=false;send.textContent=T.send;});
    });
  }
  var lists=document.querySelectorAll("[data-reviews]");
  if(lists.length&&REVIEW_ENDPOINT){
    fetch(REVIEW_ENDPOINT).then(function(r){return r.json();}).then(function(d){
      if(!d||!d.ok||!d.reviews||!d.reviews.length){return;}
      for(var a=0;a<lists.length;a++){
        var list=lists[a],lim=list.getAttribute("data-reviews")==="all"?d.reviews.length:Number(list.getAttribute("data-reviews"));
        list.innerHTML="";
        for(var k=0;k<d.reviews.length&&k<lim;k++){
          var x=d.reviews[k],r=Number(x.r);if(!(r>=1&&r<=5)){continue;}
          var card=document.createElement("div");card.className="slip";
          var stub=document.createElement("div");stub.className="stub";
          var em=document.createElement("span");em.className="em";em.textContent=RV_EMOJI[r-1];
          var lb=document.createElement("span");lb.className="lb";lb.textContent=T.labels[r-1];
          stub.appendChild(em);stub.appendChild(lb);
          var bd=document.createElement("div");bd.className="bd";
          var tx=document.createElement("p");tx.className="tx";tx.textContent=x.t;
          var by=document.createElement("p");by.className="by";
          var when="";if(x.d){var dt=new Date(x.d+"T00:00:00");if(!isNaN(dt.getTime())){when=" \u00B7 "+dt.toLocaleDateString(L==="hi"?"hi-IN":"en-IN",{day:"numeric",month:"short",year:"numeric"});}}
          by.textContent=x.n+" \u00B7 "+x.s+when;
          bd.appendChild(tx);bd.appendChild(by);card.appendChild(stub);card.appendChild(bd);list.appendChild(card);
        }
      }
    }).catch(function(){});
  }
}
// Keeps the full navigation on wide screens and collapses it on narrow screens.
function initSiteNav(){
  var menu=document.querySelector("details.site-nav");
  if(!menu||!window.matchMedia){return;}
  var compact=window.matchMedia("(max-width: 640px)");
  var sync=function(){if(compact.matches){menu.removeAttribute("open");}else{menu.setAttribute("open","");}};
  sync();
  if(compact.addEventListener){compact.addEventListener("change",sync);}
  else if(compact.addListener){compact.addListener(sync);}
}

 
// Optional theme control: respects the system by default and stores only the visitor's theme choice.
function initThemeControl(){
  var bar=document.querySelector(".bar");
  if(!bar||bar.querySelector(".theme-toggle")){return;}
  var saved="";
  try{saved=window.localStorage.getItem("ais-theme")||"";}catch(e){}
  if(saved==="light"||saved==="dark"){document.documentElement.setAttribute("data-theme",saved);}
  var button=document.createElement("button");
  button.type="button";button.className="theme-toggle";button.style.cssText="min-height:40px;padding:7px 11px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font:inherit;font-size:14px;cursor:pointer";
  function isDark(){var explicit=document.documentElement.getAttribute("data-theme");return explicit?explicit==="dark":!!(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);}
  function label(){var dark=isDark();button.textContent=dark?"☀ Light":"☾ Dark";button.setAttribute("aria-label",dark?"Switch to light theme":"Switch to dark theme");button.setAttribute("aria-pressed",dark?"true":"false");}
  button.addEventListener("click",function(){var dark=isDark();var next=dark?"light":"dark";document.documentElement.setAttribute("data-theme",next);try{window.localStorage.setItem("ais-theme",next);}catch(e){}label();});
  var lang=bar.querySelector(".lang");bar.insertBefore(button,lang||null);label();
}
function initMobileNavLinks(){
  var menu=document.querySelector("details.site-nav");if(!menu){return;}
  menu.querySelectorAll("nav a").forEach(function(link){link.addEventListener("click",function(){if(window.matchMedia&&window.matchMedia("(max-width: 640px)").matches){menu.removeAttribute("open");}});});
}

// Runs on every page: set up navigation, media controls and forms.
document.addEventListener("DOMContentLoaded",function(){
  initSiteNav();
  initThemeControl();
  initMobileNavLinks();
  var vids=document.querySelectorAll("video,audio");
  vids.forEach(function(v){v.addEventListener("play",function(){vids.forEach(function(o){if(o!==v){o.pause();}});});});
  rvInit();
  startInit();
});
