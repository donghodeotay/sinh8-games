/* games.js — 8 biology games. Each has self-healing init() guarded by initialized flag. */
window.GAMES = (function(){
  var $=window.APP.$, $$=window.APP.$$, richText=window.APP.richText, escapeHtml=window.APP.escapeHtml;
  function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }

  /* =========== 1. QUIZ =========== */
  var Quiz = (function(){
    var qs=[], locked=[], correct=0, init_=false;
    function start(){
      qs=shuffle((window.QUIZ_QUESTIONS||[]).slice());
      locked=qs.map(function(){return false;}); correct=0;
      render(); updateStat();
    }
    function render(){
      var box=$("#quiz-box"); box.innerHTML="";
      qs.forEach(function(q, qi){
        var el=document.createElement("div"); el.className="question"; el.setAttribute("data-qi", qi);
        var letters=["A","B","C","D"];
        el.innerHTML='<div class="q-header"><span class="q-num">'+(qi+1)+'</span><span class="q-text"></span></div>'+
          '<div class="options">'+q.options.map(function(_,i){ return '<div class="option" data-oi="'+i+'"><span class="option-letter">'+letters[i]+'</span><span class="option-text"></span></div>'; }).join("")+'</div>'+
          '<div class="feedback"><div class="feedback-title"></div><div class="feedback-body"></div></div>';
        richText($(".q-text", el), q.q);
        $$(".option", el).forEach(function(o, oi){
          richText($(".option-text", o), q.options[oi]);
          o.addEventListener("click", function(e){ if(e.target.closest(".term, .term-common")) return; answer(qi, oi); });
        });
        box.appendChild(el);
      });
    }
    function answer(qi, oi){
      if(locked[qi]) return; locked[qi]=true;
      var q=qs[qi], el=$('.question[data-qi="'+qi+'"]');
      $$(".option", el).forEach(function(o, k){
        o.classList.add("locked");
        if(k===q.correct) o.classList.add("correct"); else if(k===oi) o.classList.add("wrong");
      });
      var fb=$(".feedback", el), ok=oi===q.correct;
      fb.classList.add("show"); fb.classList.toggle("correct", ok); fb.classList.toggle("wrong", !ok);
      var head=ok?"✓ Chính xác!":"✗ Chưa đúng. Đáp án đúng: "+["A","B","C","D"][q.correct]+".";
      $(".feedback-title", el).textContent=head;
      richText($(".feedback-body", el), q.explanation);
      if(ok) correct++; updateStat();
    }
    function updateStat(){
      var ans=locked.filter(Boolean).length;
      $("#quiz-progress").textContent=ans+"/"+qs.length;
      $("#quiz-score").textContent=correct;
    }
    function init(){
      if(init_) return; init_=true;
      var b=$("#quiz-restart"); if(b) b.addEventListener("click", start);
    }
    return {init:init, start:function(){ init(); start(); }};
  })();

  /* =========== 2. ANATOMY LABELING =========== */
  var Anatomy = (function(){
    var current=null, placed={}, score=0, init_=false;
    function buildSVG(diag){
      var svg='<svg viewBox="'+diag.viewBox+'" preserveAspectRatio="xMidYMid meet" class="anatomy-svg">';
      diag.shapes.forEach(function(s){
        if(s.type==="path") svg+='<path d="'+s.d+'" fill="'+(s.fill||"none")+'" stroke="'+(s.stroke||"#333")+'" stroke-width="'+(s.sw||2)+'"/>';
        else if(s.type==="ellipse") svg+='<ellipse cx="'+s.cx+'" cy="'+s.cy+'" rx="'+s.rx+'" ry="'+s.ry+'" fill="'+(s.fill||"none")+'" stroke="'+(s.stroke||"#333")+'" stroke-width="2"/>';
        else if(s.type==="rect") svg+='<rect x="'+s.x+'" y="'+s.y+'" width="'+s.w+'" height="'+s.h+'" fill="'+(s.fill||"none")+'" stroke="'+(s.stroke||"#333")+'" stroke-width="2"/>';
      });
      diag.pins.forEach(function(p){
        svg+='<circle cx="'+p.x+'" cy="'+p.y+'" r="11" fill="#fff" stroke="#0f172a" stroke-width="2.5" class="pin" data-pin="'+p.id+'"/>';
        svg+='<text x="'+p.x+'" y="'+p.y+'" text-anchor="middle" dy="4" font-size="13" font-weight="700" fill="#0f172a" class="pin-num" data-pin="'+p.id+'">?</text>';
      });
      svg+='</svg>';
      return svg;
    }
    function start(){
      placed={}; score=0;
      var which = $(".anat-tab.active");
      var key = which ? which.getAttribute("data-anat") : "female";
      current = (key==="male") ? window.ANATOMY_MALE : window.ANATOMY_FEMALE;
      render();
      updateStat();
    }
    function render(){
      $("#anat-title").textContent = current.title;
      $("#anat-svg").innerHTML = buildSVG(current);
      var pool = $("#anat-labels"); pool.innerHTML="";
      shuffle(current.pins.slice()).forEach(function(p){
        var lbl=document.createElement("div");
        lbl.className="drag-card anat-label";
        lbl.setAttribute("data-pin", p.id);
        lbl.setAttribute("draggable","true");
        lbl.textContent=p.label;
        lbl.addEventListener("dragstart", function(e){ e.dataTransfer.setData("text/plain", p.id); lbl.classList.add("dragging"); });
        lbl.addEventListener("dragend", function(){ lbl.classList.remove("dragging"); });
        lbl.addEventListener("click", function(){
          $$(".drag-card.picked").forEach(function(c){ if(c!==lbl) c.classList.remove("picked"); });
          lbl.classList.toggle("picked");
        });
        pool.appendChild(lbl);
      });
      $$(".pin", $("#anat-svg")).forEach(function(circle){
        var pinId = circle.getAttribute("data-pin");
        circle.addEventListener("dragover", function(e){ e.preventDefault(); circle.setAttribute("stroke", "#2563eb"); });
        circle.addEventListener("dragleave", function(){ circle.setAttribute("stroke", "#0f172a"); });
        circle.addEventListener("drop", function(e){
          e.preventDefault(); circle.setAttribute("stroke", "#0f172a");
          var got = e.dataTransfer.getData("text/plain");
          tryPlace(got, pinId);
        });
        circle.addEventListener("click", function(){
          var picked = $(".drag-card.picked", $("#anat-labels"));
          if(!picked) return;
          tryPlace(picked.getAttribute("data-pin"), pinId);
          picked.classList.remove("picked");
        });
      });
    }
    function tryPlace(labelId, pinId){
      if(placed[pinId]) return;
      var ok = labelId === pinId;
      var lbl = $('.anat-label[data-pin="'+labelId+'"]', $("#anat-labels"));
      var num = $('.pin-num[data-pin="'+pinId+'"]', $("#anat-svg"));
      if(ok){
        placed[pinId]=true;
        if(lbl) lbl.remove();
        if(num) { num.textContent="✓"; num.setAttribute("fill","#15803d"); }
        var pin = $('.pin[data-pin="'+pinId+'"]', $("#anat-svg"));
        if(pin) pin.setAttribute("fill","#bbf7d0");
        score++; updateStat();
        if(score===current.pins.length) $("#anat-done").classList.add("show");
      } else {
        if(lbl) { lbl.classList.add("flash-wrong"); setTimeout(function(){ lbl.classList.remove("flash-wrong"); }, 600); }
      }
    }
    function updateStat(){ $("#anat-score").textContent = score+"/"+current.pins.length; }
    function init(){
      if(init_) return; init_=true;
      $$(".anat-tab").forEach(function(t){
        t.addEventListener("click", function(){
          $$(".anat-tab").forEach(function(x){ x.classList.remove("active"); });
          t.classList.add("active");
          $("#anat-done").classList.remove("show");
          start();
        });
      });
      var r=$("#anat-restart"); if(r) r.addEventListener("click", function(){ $("#anat-done").classList.remove("show"); start(); });
    }
    return {init:init, start:function(){ init(); start(); }};
  })();

  /* =========== 3. FUNCTION MATCH =========== */
  var Match = (function(){
    var cards=[], flipped=[], matched=[], moves=0, init_=false;
    function start(){
      cards=[]; (window.FUNCTION_PAIRS||[]).forEach(function(p,i){ cards.push({face:p.a, group:i}); cards.push({face:p.b, group:i}); });
      shuffle(cards); flipped=[]; matched=[]; moves=0; render(); updateStat();
    }
    function render(){
      var grid=$("#match-grid"); grid.innerHTML="";
      cards.forEach(function(c, i){
        var card=document.createElement("div");
        card.className="memo-card"; card.setAttribute("data-i", i);
        card.innerHTML='<div class="memo-front">?</div><div class="memo-back">'+escapeHtml(c.face)+'</div>';
        card.addEventListener("click", function(){ flip(i); });
        grid.appendChild(card);
      });
    }
    function flip(i){
      if(matched.indexOf(i)>=0||flipped.indexOf(i)>=0||flipped.length>=2) return;
      var card=$('.memo-card[data-i="'+i+'"]'); card.classList.add("flipped"); flipped.push(i);
      if(flipped.length===2){
        moves++; updateStat();
        var a=flipped[0], b=flipped[1];
        if(cards[a].group===cards[b].group){
          matched.push(a); matched.push(b);
          setTimeout(function(){
            $('.memo-card[data-i="'+a+'"]').classList.add("matched");
            $('.memo-card[data-i="'+b+'"]').classList.add("matched");
            flipped=[];
            if(matched.length===cards.length) $("#match-done").classList.add("show");
          }, 400);
        } else {
          setTimeout(function(){
            $('.memo-card[data-i="'+a+'"]').classList.remove("flipped");
            $('.memo-card[data-i="'+b+'"]').classList.remove("flipped");
            flipped=[];
          }, 1000);
        }
      }
    }
    function updateStat(){ $("#match-moves").textContent=moves; }
    function init(){
      if(init_) return; init_=true;
      var r=$("#match-restart"); if(r) r.addEventListener("click", function(){ $("#match-done").classList.remove("show"); start(); });
    }
    return {init:init, start:function(){ init(); start(); }};
  })();

  /* =========== 4. TROPHIC SORTING =========== */
  var Trophic = (function(){
    var items=[], placed={}, score=0, init_=false;
    function start(){
      items=shuffle((window.TROPHIC_ITEMS||[]).slice()); placed={}; score=0;
      render(); updateScore();
    }
    function render(){
      var pool=$("#trophic-pool"); pool.innerHTML="";
      items.forEach(function(it, i){
        var c=document.createElement("div"); c.className="drag-card"; c.setAttribute("draggable","true"); c.setAttribute("data-i", i);
        c.textContent=it.name;
        c.addEventListener("dragstart", function(e){ e.dataTransfer.setData("text/plain", i); c.classList.add("dragging"); });
        c.addEventListener("dragend", function(){ c.classList.remove("dragging"); });
        c.addEventListener("click", function(){
          $$(".drag-card.picked").forEach(function(x){ if(x!==c) x.classList.remove("picked"); });
          c.classList.toggle("picked");
        });
        pool.appendChild(c);
      });
      var bins=$("#trophic-bins"); bins.innerHTML="";
      (window.TROPHIC_CATEGORIES||[]).forEach(function(cat){
        var bin=document.createElement("div"); bin.className="drop-bin"; bin.setAttribute("data-cat", cat.id);
        bin.style.borderColor=cat.color;
        bin.innerHTML='<div class="bin-head" style="color:'+cat.color+'"><strong>'+cat.label+'</strong><span class="bin-desc">'+cat.desc+'</span></div><div class="bin-items"></div>';
        bin.addEventListener("dragover", function(e){ e.preventDefault(); bin.classList.add("hovering"); });
        bin.addEventListener("dragleave", function(){ bin.classList.remove("hovering"); });
        bin.addEventListener("drop", function(e){ e.preventDefault(); bin.classList.remove("hovering"); drop(parseInt(e.dataTransfer.getData("text/plain"),10), cat.id, bin); });
        bin.addEventListener("click", function(){
          var p=$(".drag-card.picked", $("#trophic-pool")); if(!p) return;
          drop(parseInt(p.getAttribute("data-i"),10), cat.id, bin); p.classList.remove("picked");
        });
        bins.appendChild(bin);
      });
    }
    function drop(i, catId, bin){
      var it=items[i]; if(!it||placed[i]) return;
      var ok=it.category===catId; placed[i]=ok;
      var c=$('.drag-card[data-i="'+i+'"]', $("#trophic-pool"));
      var di=document.createElement("div"); di.className="drop-item "+(ok?"correct":"wrong");
      di.textContent=it.name+(ok?" ✓":" ✗");
      $(".bin-items", bin).appendChild(di);
      if(c){ if(ok) c.remove(); else { setTimeout(function(){ di.remove(); placed[i]=undefined; c.classList.add("flash-wrong"); setTimeout(function(){ c.classList.remove("flash-wrong"); }, 600); }, 1200); } }
      if(ok) score++; updateScore();
      if(score===items.length) $("#trophic-done").classList.add("show");
    }
    function updateScore(){ $("#trophic-score").textContent=score+"/"+items.length; }
    function init(){
      if(init_) return; init_=true;
      var r=$("#trophic-restart"); if(r) r.addEventListener("click", function(){ $("#trophic-done").classList.remove("show"); start(); });
    }
    return {init:init, start:function(){ init(); start(); }};
  })();

  /* =========== 5. FOOD CHAIN BUILDER =========== */
  var Chain = (function(){
    var idx=0, scrambled=[], target=[], chains=[], init_=false;
    function start(){
      chains=(window.FOOD_CHAINS||[]).slice();
      idx=0; loadCurrent();
    }
    function loadCurrent(){
      if(idx>=chains.length){
        $("#chain-board").innerHTML='<div class="done-banner show">🎉 Hoàn thành mọi chuỗi thức ăn!</div>';
        $("#chain-check").style.display="none"; $("#chain-next").style.display="none";
        return;
      }
      var c=chains[idx]; target=c.chain.slice(); scrambled=shuffle(c.chain.slice());
      $("#chain-name").textContent=c.name+" — sắp xếp đúng thứ tự chuỗi thức ăn:";
      var board=$("#chain-board"); board.innerHTML="";
      scrambled.forEach(function(name, i){
        var card=document.createElement("div"); card.className="chain-card"; card.setAttribute("data-name", name); card.setAttribute("draggable","true");
        card.textContent=name;
        card.addEventListener("dragstart", function(e){ e.dataTransfer.setData("text/plain", i); card.classList.add("dragging"); });
        card.addEventListener("dragover", function(e){ e.preventDefault(); });
        card.addEventListener("drop", function(e){
          e.preventDefault();
          var src=parseInt(e.dataTransfer.getData("text/plain"),10);
          var srcCard=board.children[src];
          board.insertBefore(srcCard, card);
        });
        board.appendChild(card);
      });
      $("#chain-progress").textContent="Chuỗi "+(idx+1)+"/"+chains.length;
      $("#chain-fb").className="feedback"; $("#chain-fb").innerHTML="";
      $("#chain-check").style.display=""; $("#chain-next").style.display="none";
    }
    function check(){
      var order=$$(".chain-card", $("#chain-board")).map(function(c){ return c.getAttribute("data-name"); });
      var ok=order.every(function(n,i){ return n===target[i]; });
      var fb=$("#chain-fb"); fb.classList.add("show");
      if(ok){ fb.classList.add("correct"); fb.classList.remove("wrong"); fb.innerHTML="<strong>✓ Đúng!</strong> Chuỗi: "+target.join(" → "); $("#chain-check").style.display="none"; $("#chain-next").style.display=""; }
      else { fb.classList.add("wrong"); fb.classList.remove("correct"); fb.innerHTML="<strong>✗ Chưa đúng.</strong> Thứ tự đúng: "+target.join(" → "); $("#chain-check").style.display="none"; $("#chain-next").style.display=""; }
    }
    function next(){ idx++; loadCurrent(); }
    function init(){
      if(init_) return; init_=true;
      $("#chain-check").addEventListener("click", check);
      $("#chain-next").addEventListener("click", next);
      $("#chain-restart").addEventListener("click", start);
    }
    return {init:init, start:function(){ init(); start(); }};
  })();

  /* =========== 6. PYRAMID =========== */
  var Pyramid = (function(){
    var levels=[], placed={}, score=0, init_=false;
    function start(){
      levels=shuffle((window.PYRAMID_LEVELS||[]).slice()); placed={}; score=0;
      render(); updateScore();
    }
    function render(){
      var pool=$("#pyramid-pool"); pool.innerHTML="";
      levels.forEach(function(lv, i){
        var c=document.createElement("div"); c.className="drag-card"; c.setAttribute("draggable","true"); c.setAttribute("data-i", i);
        c.textContent=lv.name;
        c.addEventListener("dragstart", function(e){ e.dataTransfer.setData("text/plain", i); c.classList.add("dragging"); });
        c.addEventListener("click", function(){
          $$(".drag-card.picked").forEach(function(x){ if(x!==c) x.classList.remove("picked"); });
          c.classList.toggle("picked");
        });
        pool.appendChild(c);
      });
      var stack=$("#pyramid-stack"); stack.innerHTML="";
      for(var i=4; i>=0; i--){
        (function(lvl){
          var slot=document.createElement("div");
          slot.className="pyr-slot"; slot.setAttribute("data-lvl", lvl);
          slot.style.width=(30+lvl*15)+"%"; /* base wider */
          slot.style.width=(100-(4-lvl)*18)+"%"; /* base widest at bottom */
          slot.innerHTML='<span class="pyr-hint">Bậc '+(lvl)+'</span>';
          slot.addEventListener("dragover", function(e){ e.preventDefault(); slot.classList.add("hovering"); });
          slot.addEventListener("dragleave", function(){ slot.classList.remove("hovering"); });
          slot.addEventListener("drop", function(e){ e.preventDefault(); slot.classList.remove("hovering"); place(parseInt(e.dataTransfer.getData("text/plain"),10), lvl, slot); });
          slot.addEventListener("click", function(){
            var p=$(".drag-card.picked", $("#pyramid-pool")); if(!p) return;
            place(parseInt(p.getAttribute("data-i"),10), lvl, slot); p.classList.remove("picked");
          });
          stack.appendChild(slot);
        })(i);
      }
    }
    function place(i, lvl, slot){
      var lv=levels[i]; if(!lv||placed[i]) return;
      var ok=lv.level===lvl; placed[i]=ok;
      var c=$('.drag-card[data-i="'+i+'"]', $("#pyramid-pool"));
      slot.innerHTML='<strong>'+lv.name+'</strong>'+(ok?' ✓':' ✗');
      slot.classList.add(ok?"correct":"wrong");
      if(c){ if(ok) c.remove(); else { setTimeout(function(){ slot.innerHTML='<span class="pyr-hint">Bậc '+lvl+'</span>'; slot.classList.remove("wrong"); placed[i]=undefined; }, 1200); } }
      if(ok) score++; updateScore();
      if(score===levels.length) $("#pyramid-done").classList.add("show");
    }
    function updateScore(){ $("#pyramid-score").textContent=score+"/"+levels.length; }
    function init(){
      if(init_) return; init_=true;
      var r=$("#pyramid-restart"); if(r) r.addEventListener("click", function(){ $("#pyramid-done").classList.remove("show"); start(); });
    }
    return {init:init, start:function(){ init(); start(); }};
  })();

  /* =========== 7. BIODIVERSITY ACTIONS =========== */
  var Biodiv = (function(){
    var items=[], score=0, total=0, init_=false;
    function start(){
      items=shuffle((window.BIODIVERSITY_ACTIONS||[]).slice()); score=0; total=0;
      render(); updateScore();
    }
    function render(){
      var pool=$("#bio-pool"); pool.innerHTML="";
      items.forEach(function(it, i){
        var c=document.createElement("div"); c.className="drag-card"; c.setAttribute("draggable","true"); c.setAttribute("data-i", i);
        c.textContent=it.action;
        c.addEventListener("dragstart", function(e){ e.dataTransfer.setData("text/plain", i); c.classList.add("dragging"); });
        c.addEventListener("click", function(){
          $$(".drag-card.picked").forEach(function(x){ if(x!==c) x.classList.remove("picked"); });
          c.classList.toggle("picked");
        });
        pool.appendChild(c);
      });
      [["good","✅ Bảo vệ đa dạng",true,"#15803d"],["bad","⚠️ Phá hoại đa dạng",false,"#b91c1c"]].forEach(function(arr){
        var bin=$("#bio-"+arr[0]); bin.innerHTML='<div class="bin-head" style="color:'+arr[3]+'"><strong>'+arr[1]+'</strong></div><div class="bin-items"></div>';
        bin.style.borderColor=arr[3];
        bin.addEventListener("dragover", function(e){ e.preventDefault(); bin.classList.add("hovering"); });
        bin.addEventListener("dragleave", function(){ bin.classList.remove("hovering"); });
        bin.addEventListener("drop", function(e){ e.preventDefault(); bin.classList.remove("hovering"); placeBio(parseInt(e.dataTransfer.getData("text/plain"),10), arr[2], bin); });
        bin.addEventListener("click", function(){
          var p=$(".drag-card.picked", $("#bio-pool")); if(!p) return;
          placeBio(parseInt(p.getAttribute("data-i"),10), arr[2], bin); p.classList.remove("picked");
        });
      });
    }
    function placeBio(i, isGood, bin){
      var it=items[i]; if(!it) return;
      var ok=it.helpful===isGood;
      var c=$('.drag-card[data-i="'+i+'"]', $("#bio-pool"));
      var di=document.createElement("div"); di.className="drop-item "+(ok?"correct":"wrong");
      di.innerHTML="<strong>"+it.action+"</strong>"+(ok?" ✓":" ✗")+'<div style="font-size:11px;font-weight:400">'+it.hint+'</div>';
      $(".bin-items", bin).appendChild(di);
      if(c){ if(ok) c.remove(); else { setTimeout(function(){ di.remove(); c.classList.add("flash-wrong"); setTimeout(function(){ c.classList.remove("flash-wrong"); }, 600); }, 1500); } }
      total++; if(ok) score++; updateScore();
      if(items.every(function(_,k){ return !$('.drag-card[data-i="'+k+'"]', $("#bio-pool")); })) $("#bio-done").classList.add("show");
    }
    function updateScore(){ $("#bio-score").textContent=score+"/"+items.length; }
    function init(){
      if(init_) return; init_=true;
      var r=$("#bio-restart"); if(r) r.addEventListener("click", function(){ $("#bio-done").classList.remove("show"); start(); });
    }
    return {init:init, start:function(){ init(); start(); }};
  })();

  /* =========== 8. CONTRACEPTION SORTING =========== */
  var Contra = (function(){
    var items=[], score=0, init_=false;
    function start(){
      items=shuffle((window.CONTRACEPTION_METHODS||[]).slice()); score=0;
      render(); updateScore();
    }
    function render(){
      var pool=$("#contra-pool"); pool.innerHTML="";
      items.forEach(function(it, i){
        var c=document.createElement("div"); c.className="drag-card"; c.setAttribute("draggable","true"); c.setAttribute("data-i", i);
        c.innerHTML="<strong>"+it.name+"</strong><div style='font-size:11px;font-weight:400;opacity:.85'>Hiệu quả "+it.effect+"</div>";
        c.addEventListener("dragstart", function(e){ e.dataTransfer.setData("text/plain", i); c.classList.add("dragging"); });
        c.addEventListener("click", function(){
          $$(".drag-card.picked").forEach(function(x){ if(x!==c) x.classList.remove("picked"); });
          c.classList.toggle("picked");
        });
        pool.appendChild(c);
      });
      var bins=$("#contra-bins"); bins.innerHTML="";
      (window.CONTRACEPTION_CATEGORIES||[]).forEach(function(cat){
        var bin=document.createElement("div"); bin.className="drop-bin"; bin.style.borderColor=cat.color;
        bin.innerHTML='<div class="bin-head" style="color:'+cat.color+'"><strong>'+cat.label+'</strong></div><div class="bin-items"></div>';
        bin.addEventListener("dragover", function(e){ e.preventDefault(); bin.classList.add("hovering"); });
        bin.addEventListener("dragleave", function(){ bin.classList.remove("hovering"); });
        bin.addEventListener("drop", function(e){ e.preventDefault(); bin.classList.remove("hovering"); place(parseInt(e.dataTransfer.getData("text/plain"),10), cat.id, bin); });
        bin.addEventListener("click", function(){
          var p=$(".drag-card.picked", $("#contra-pool")); if(!p) return;
          place(parseInt(p.getAttribute("data-i"),10), cat.id, bin); p.classList.remove("picked");
        });
        bins.appendChild(bin);
      });
    }
    function place(i, catId, bin){
      var it=items[i]; if(!it) return;
      var ok=it.category===catId;
      var c=$('.drag-card[data-i="'+i+'"]', $("#contra-pool"));
      var di=document.createElement("div"); di.className="drop-item "+(ok?"correct":"wrong");
      di.innerHTML="<strong>"+it.name+"</strong>"+(ok?" ✓":" ✗")+"<div style='font-size:11px;font-weight:400'>"+it.desc+"</div>";
      $(".bin-items", bin).appendChild(di);
      if(c){ if(ok) c.remove(); else { setTimeout(function(){ di.remove(); c.classList.add("flash-wrong"); setTimeout(function(){ c.classList.remove("flash-wrong"); }, 600); }, 1500); } }
      if(ok) score++; updateScore();
      if(score===items.length) $("#contra-done").classList.add("show");
    }
    function updateScore(){ $("#contra-score").textContent=score+"/"+items.length; }
    function init(){
      if(init_) return; init_=true;
      var r=$("#contra-restart"); if(r) r.addEventListener("click", function(){ $("#contra-done").classList.remove("show"); start(); });
    }
    return {init:init, start:function(){ init(); start(); }};
  })();

  return {quiz:Quiz, anatomy:Anatomy, match:Match, trophic:Trophic, chain:Chain, pyramid:Pyramid, biodiv:Biodiv, contra:Contra};
})();
