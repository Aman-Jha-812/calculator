// Single JS file to power the static calculator pages.
(function(){
  const page = document.body.dataset.page;

  // Utilities
  function qs(sel, root=document) { return root.querySelector(sel); }
  function qsa(sel, root=document) { return Array.from(root.querySelectorAll(sel)); }

  function loadRecent(key){
    try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch(e){ return []; }
  }
  function saveRecent(key, item, max=6){
    const arr = loadRecent(key);
    arr.unshift(item);
    while(arr.length>max) arr.pop();
    localStorage.setItem(key, JSON.stringify(arr));
  }

  // INDEX (basic calculator)
  if(page === 'index'){
    const display = qs('#display');
    const exprIn = qs('#expression');
    let expr = '';

    function refreshRecent(){
      const recent = loadRecent('calc_recent');
      const container = qs('#recent-calculations');
      container.innerHTML = recent.length ? recent.map(r=>`<div class="recent-item">${r.expression} = ${r.result}</div>`).join('') : '<div class="recent-item">No recent calculations</div>';
    }
    refreshRecent();

    function setDisplay(v){ display.textContent = v; }

    function onButton(action){
      if(action === 'AC'){ expr=''; setDisplay('0'); return; }
      if(action === 'neg'){
        if(expr && expr !== '0'){
          expr = expr.startsWith('-') ? expr.slice(1) : ('-'+expr);
          setDisplay(expr); return;
        } else return;
      }
      if(action === '%'){
        try{ const val = parseFloat(expr||'0'); expr = String(val/100); setDisplay(expr); }catch(e){ setDisplay('Error'); expr=''; }
        return;
      }
      if(action === '='){
        try{
          // safe eval: allow only digits, operators and decimal
          if(!/^[0-9+\-*/.() %]+$/.test(expr)) throw new Error('bad');
          const result = Function('return ('+expr.replace(/÷/g,'/').replace(/×/g,'*')+')')();
          const resStr = String(result);
          saveRecent('calc_recent', {expression: expr, result: resStr});
          expr=''; setDisplay(resStr); refreshRecent();
        }catch(e){ setDisplay('Error'); expr=''; }
        return;
      }
      // digits/operators
      if(expr === '0' && action !== '.') expr = action; else expr = expr + action;
      setDisplay(expr);
    }

    qsa('#buttons-grid [data-action]').forEach(btn=> btn.addEventListener('click', function(e){ e.preventDefault(); onButton(this.dataset.action); }));
  }

  // TEMPERATURE
  if(page === 'temperature'){
    const form = qs('#temp-form');
    const resultDiv = qs('#temp-result');
    const recentKey = 'temp_recent';
    function refresh(){
      const arr = loadRecent(recentKey);
      const container = qs('#temp-recent');
      container.innerHTML = arr.length ? arr.map(i=>`<div class="recent-item">${i.from} → ${i.to}</div>`).join('') : '<div class="recent-item">No recent conversions</div>';
    }
    refresh();

    form.addEventListener('submit', function(e){
      e.preventDefault();
      const v = parseFloat(qs('#temp-value').value);
      const from = qs('#from-unit').value;
      const to = qs('#to-unit').value;
      if(Number.isNaN(v)) return;
      let conv = v;
      if(from==='C'){
        if(to==='F') conv = v*9/5+32;
        else if(to==='K') conv = v+273.15;
      } else if(from==='F'){
        if(to==='C') conv = (v-32)*5/9;
        else if(to==='K') conv = (v-32)*5/9+273.15;
      } else if(from==='K'){
        if(to==='C') conv = v-273.15;
        else if(to==='F') conv = (v-273.15)*9/5+32;
      }
      const out = conv.toFixed(2);
      resultDiv.style.display='block';
      resultDiv.textContent = `Result: ${out} ${to}`;
      saveRecent(recentKey, {from:`${v} ${from}`, to:`${out} ${to}`});
      refresh();
    });
  }

  // CURRENCY
  if(page === 'currency'){
    const rates = { USD:1.00, INR:88.50, EUR:0.92, GBP:0.78, JPY:157.20 };
    const form = qs('#curr-form');
    const resultDiv = qs('#curr-result');
    const recentKey = 'curr_recent';
    function refresh(){
      const arr = loadRecent(recentKey);
      const container = qs('#curr-recent');
      container.innerHTML = arr.length ? arr.map(i=>`<div class="recent-item">${i.from} → ${i.to}</div>`).join('') : '<div class="recent-item">No recent conversions</div>';
    }
    refresh();

    form.addEventListener('submit', function(e){
      e.preventDefault();
      const val = parseFloat(qs('#curr-amount').value);
      const from = qs('#from-cur').value;
      const to = qs('#to-cur').value;
      if(Number.isNaN(val)) return;
      const usd = val / (rates[from] || 1);
      const converted = usd * (rates[to] || 1);
      const out = converted.toFixed(2);
      resultDiv.style.display='block';
      resultDiv.textContent = `Result: ${out} ${to}`;
      saveRecent(recentKey, {from:`${val} ${from}`, to:`${out} ${to}`});
      refresh();
    });
  }
})();