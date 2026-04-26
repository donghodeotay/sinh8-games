/* experiments.js — 3 biology demos. Self-healing init guard. */
window.EXPERIMENTS = (function(){
  var $=window.APP.$, $$=window.APP.$$;

  /* =========== EXP 1: Mini ecosystem simulator =========== */
  var Eco = (function(){
    var pop, tick, timer=null, init_=false;
    function reset(){
      pop = { plant: 50, herbi: 0, carni: 0, decomp: 5 };
      tick = 0;
      stop();
      render();
      log("Bắt đầu: hệ sinh thái có 50 cây, 5 vi khuẩn phân giải. Thử thêm động vật xem điều gì xảy ra!");
    }
    function step(){
      tick++;
      /* Plants: grow if decomp present, eaten by herbi */
      var plantGrowth = pop.decomp > 0 ? 8 : 1;
      var plantEaten = Math.min(pop.plant, pop.herbi*2);
      pop.plant = Math.max(0, pop.plant + plantGrowth - plantEaten);
      pop.plant = Math.min(150, pop.plant);
      /* Herbi: grow if plants, eaten by carni */
      var herbiGrowth = Math.min(pop.plant/10|0, 5);
      var herbiEaten = Math.min(pop.herbi, pop.carni);
      pop.herbi = Math.max(0, pop.herbi + herbiGrowth - herbiEaten);
      if(pop.plant<=0) pop.herbi = Math.max(0, pop.herbi-2);
      /* Carni: grow if herbi */
      var carniGrowth = Math.min(pop.herbi/8|0, 2);
      pop.carni = Math.max(0, pop.carni + carniGrowth - 1);
      if(pop.herbi<=0) pop.carni = Math.max(0, pop.carni-1);
      /* Decomp: stable */
      render();
      if(tick>40) stop();
    }
    function start(){ if(timer) return; timer=setInterval(step, 800); log("▶ Chạy mô phỏng (1 chu kỳ = 0.8s)"); }
    function stop(){ if(timer){ clearInterval(timer); timer=null; log("⏸ Dừng."); } }
    function add(kind){
      if(kind==="plant") pop.plant=Math.min(150, pop.plant+10);
      if(kind==="herbi") pop.herbi=Math.min(60, pop.herbi+5);
      if(kind==="carni") pop.carni=Math.min(30, pop.carni+2);
      if(kind==="decomp") pop.decomp=Math.min(20, pop.decomp+3);
      render();
      log("➕ Thêm "+labelFor(kind));
    }
    function labelFor(k){ return {plant:"thực vật",herbi:"động vật ăn cỏ",carni:"động vật ăn thịt",decomp:"sinh vật phân giải"}[k]; }
    function render(){
      $("#exp1-stats").innerHTML =
        '<div>🌿 Thực vật: <strong>'+pop.plant+'</strong></div>'+
        '<div>🐰 Ăn cỏ: <strong>'+pop.herbi+'</strong></div>'+
        '<div>🦊 Ăn thịt: <strong>'+pop.carni+'</strong></div>'+
        '<div>🍄 Phân giải: <strong>'+pop.decomp+'</strong></div>'+
        '<div>⏱ Tick: <strong>'+tick+'</strong></div>';
      var bars=[
        {n:"Thực vật", v:pop.plant, max:150, c:"#16a34a"},
        {n:"Ăn cỏ", v:pop.herbi, max:60, c:"#2563eb"},
        {n:"Ăn thịt", v:pop.carni, max:30, c:"#7c3aed"},
        {n:"Phân giải", v:pop.decomp, max:20, c:"#b45309"}
      ];
      $("#exp1-bars").innerHTML = bars.map(function(b){
        var pct = Math.round(b.v/b.max*100);
        return '<div class="ecobar"><div class="ecobar-label">'+b.n+'</div><div class="ecobar-track"><div class="ecobar-fill" style="width:'+pct+'%;background:'+b.c+'"></div></div><div class="ecobar-val">'+b.v+'</div></div>';
      }).join("");
    }
    function log(m){
      var l=$("#exp1-log");
      l.innerHTML = '<div>'+m+'</div>' + l.innerHTML;
    }
    function init(){
      if(init_) return; init_=true;
      $("#exp1-add-plant").addEventListener("click", function(){ add("plant"); });
      $("#exp1-add-herbi").addEventListener("click", function(){ add("herbi"); });
      $("#exp1-add-carni").addEventListener("click", function(){ add("carni"); });
      $("#exp1-add-decomp").addEventListener("click", function(){ add("decomp"); });
      $("#exp1-play").addEventListener("click", start);
      $("#exp1-pause").addEventListener("click", stop);
      $("#exp1-reset").addEventListener("click", reset);
    }
    return {init:init, start:function(){ init(); reset(); }};
  })();

  /* =========== EXP 2: Biodiversity actions impact =========== */
  var Bio2 = (function(){
    var diversity=70, species=12, init_=false;
    function reset(){ diversity=70; species=12; render(); log("Bắt đầu: rừng có 12 loài, đa dạng 70/100."); }
    function act(name, dDiv, dSpe, msg){
      diversity = Math.max(0, Math.min(100, diversity+dDiv));
      species  = Math.max(0, Math.min(30, species+dSpe));
      log(name+" → "+msg+" (Đa dạng "+(dDiv>=0?"+":"")+dDiv+", loài "+(dSpe>=0?"+":"")+dSpe+")");
      render();
    }
    function render(){
      $("#exp2-div").textContent = diversity;
      $("#exp2-species").textContent = species;
      $("#exp2-fill").style.width = diversity + "%";
      var hue = Math.round(diversity * 1.2);
      $("#exp2-fill").style.background = "hsl("+hue+", 70%, 45%)";
      var trees = "";
      for(var i=0;i<species;i++) trees += "🌳";
      $("#exp2-forest").textContent = trees || "💀 (rừng trống)";
    }
    function log(m){ var l=$("#exp2-log"); l.innerHTML='<div>'+m+'</div>'+l.innerHTML; }
    function init(){
      if(init_) return; init_=true;
      $("#exp2-plant").addEventListener("click", function(){ act("Trồng rừng", 8, 1, "tăng diện tích rừng và nơi sống."); });
      $("#exp2-protect").addEventListener("click", function(){ act("Lập khu bảo tồn", 12, 2, "loài quý được bảo vệ."); });
      $("#exp2-recycle").addEventListener("click", function(){ act("Tái chế rác", 4, 0, "giảm ô nhiễm."); });
      $("#exp2-deforest").addEventListener("click", function(){ act("Phá rừng", -15, -3, "mất nơi sống của nhiều loài."); });
      $("#exp2-hunt").addEventListener("click", function(){ act("Săn bắt động vật quý", -20, -2, "đe dọa tuyệt chủng."); });
      $("#exp2-pollute").addEventListener("click", function(){ act("Xả thải xuống sông", -10, -1, "ô nhiễm nguồn nước."); });
      $("#exp2-reset").addEventListener("click", reset);
    }
    return {init:init, start:function(){ init(); reset(); }};
  })();

  /* =========== EXP 3: Fertilization & embryo development =========== */
  var Fert = (function(){
    var stage=0, init_=false;
    var stages=[
      {label:"Tinh trùng và trứng", desc:"Tinh trùng (nhỏ, đuôi dài) đến gặp trứng (lớn, tròn) trong ống dẫn trứng."},
      {label:"Sự thụ tinh", desc:"Một tinh trùng xâm nhập vào trứng → tạo hợp tử (zygote)."},
      {label:"Hợp tử phân chia", desc:"Hợp tử bắt đầu phân chia: 2 → 4 → 8 → 16 tế bào."},
      {label:"Phôi nang", desc:"Sau khoảng 5 ngày, hợp tử trở thành phôi nang (blastocyst)."},
      {label:"Phôi làm tổ", desc:"Phôi nang đến tử cung và làm tổ trong niêm mạc tử cung."},
      {label:"Thai phát triển", desc:"Phôi tiếp tục phát triển thành thai nhi trong ~9 tháng."}
    ];
    function next(){ stage = Math.min(stages.length-1, stage+1); render(); }
    function prev(){ stage = Math.max(0, stage-1); render(); }
    function reset(){ stage=0; render(); }
    function render(){
      var s=stages[stage];
      $("#exp3-stage").textContent = "Giai đoạn "+(stage+1)+"/"+stages.length+": "+s.label;
      $("#exp3-desc").textContent = s.desc;
      var svg = $("#exp3-svg");
      svg.innerHTML = renderSVG(stage);
      $("#exp3-prev").disabled = stage===0;
      $("#exp3-next").disabled = stage===stages.length-1;
    }
    function renderSVG(s){
      if(s===0) return '<circle cx="200" cy="160" r="50" fill="#fbcfe8" stroke="#be185d" stroke-width="3"/><circle cx="200" cy="160" r="20" fill="#fce7f3"/><g transform="translate(50,140) scale(0.7)"><circle cx="0" cy="0" r="12" fill="#93c5fd"/><line x1="-12" y1="0" x2="-50" y2="5" stroke="#1e40af" stroke-width="2"/></g><g transform="translate(80,170) scale(0.7)"><circle cx="0" cy="0" r="12" fill="#93c5fd"/><line x1="-12" y1="0" x2="-50" y2="5" stroke="#1e40af" stroke-width="2"/></g>';
      if(s===1) return '<circle cx="200" cy="160" r="55" fill="#f9a8d4" stroke="#be185d" stroke-width="3"/><circle cx="195" cy="155" r="14" fill="#93c5fd" stroke="#1e40af" stroke-width="2"/>';
      if(s===2) return '<g transform="translate(160,130)"><circle cx="0" cy="0" r="20" fill="#f9a8d4" stroke="#be185d" stroke-width="2"/><circle cx="40" cy="0" r="20" fill="#f9a8d4" stroke="#be185d" stroke-width="2"/><circle cx="0" cy="40" r="20" fill="#f9a8d4" stroke="#be185d" stroke-width="2"/><circle cx="40" cy="40" r="20" fill="#f9a8d4" stroke="#be185d" stroke-width="2"/></g>';
      if(s===3) return '<circle cx="200" cy="160" r="60" fill="#fce7f3" stroke="#be185d" stroke-width="3"/>'+(function(){ var dots=""; for(var i=0;i<24;i++){ var a=i/24*2*Math.PI, x=200+Math.cos(a)*40, y=160+Math.sin(a)*40; dots+='<circle cx="'+x+'" cy="'+y+'" r="6" fill="#f9a8d4" stroke="#be185d" stroke-width="1"/>'; } return dots; })();
      if(s===4) return '<path d="M 100 80 Q 80 200 200 250 Q 320 200 300 80 Q 200 50 100 80 Z" fill="#fbcfe8" stroke="#be185d" stroke-width="3"/><circle cx="200" cy="180" r="35" fill="#f9a8d4" stroke="#be185d" stroke-width="2"/><text x="200" y="186" text-anchor="middle" font-size="14" font-weight="700" fill="#be185d">Phôi</text>';
      return '<path d="M 100 80 Q 80 220 200 280 Q 320 220 300 80 Q 200 50 100 80 Z" fill="#fbcfe8" stroke="#be185d" stroke-width="3"/><g transform="translate(200,180)"><ellipse cx="0" cy="-10" rx="30" ry="35" fill="#fda4af"/><circle cx="0" cy="-30" r="22" fill="#fecaca"/><circle cx="-7" cy="-32" r="2" fill="#0f172a"/><circle cx="7" cy="-32" r="2" fill="#0f172a"/></g>';
    }
    function init(){
      if(init_) return; init_=true;
      $("#exp3-next").addEventListener("click", next);
      $("#exp3-prev").addEventListener("click", prev);
      $("#exp3-reset").addEventListener("click", reset);
    }
    return {init:init, start:function(){ init(); reset(); }};
  })();

  return {exp1:Eco, exp2:Bio2, exp3:Fert};
})();
