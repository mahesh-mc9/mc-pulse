
    
    const pd = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (pulseStore.getItem('fp6_theme') === 'dark') document.documentElement.classList.add('dark');
    if (pulseStore.getItem('mc_pulse_privacy_v1') === '1') document.documentElement.classList.add('privacy-on');
    const pb = document.getElementById('priv-btn');
    if (pb) {
      const syncPrivBtn = () => {
        const on = document.documentElement.classList.contains('privacy-on');
        pb.classList.toggle('active-ico', on);
        pb.title = on ? 'Amounts hidden — tap to reveal' : 'Hide amounts (Privacy Mode)';
      };
      syncPrivBtn();
      pb.onclick = () => {
        const on = document.documentElement.classList.toggle('privacy-on');
        pulseStore.setItem('mc_pulse_privacy_v1', on ? '1' : '0');
        syncPrivBtn();
        if (typeof toast === 'function') toast(on ? 'Privacy Mode ON — amounts blurred' : 'Privacy Mode OFF');
      };
    }
    const tb = document.getElementById('theme-btn');
    if (tb) tb.onclick = () => {
      document.documentElement.classList.toggle('dark');
      pulseStore.setItem('fp6_theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
      requestAnimationFrame(() => { syncSlidingPills(false); });
    };

const R={bank:{closing:0},limit:{total_limit:0,used_limit:0,available_limit:0},accounts:[],upcoming:[],rows:[],dicts:{}};

    const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const BASE_TXNS=[];

    const CATS_BY_TYPE = {
      'Expense': [
        'Restaurants & Delivery','Groceries','Travel & Hotels','Transport & Fuel',
        'Shopping & Clothing','Electronics','Rent & Housing','Electricity & Utilities',
        'Mobile & Internet','Subscriptions & Software','Medical & Healthcare',
        'Entertainment','Education','Insurance','Home & Personal Care',
        'Donations & Spiritual','Cash Withdrawals','Fees & Charges',
        'Family Support','Local Merchants (UPI)','Payments to People','Miscellaneous'
      ],
      'Income': ['Salary','Freelance / Side Income','Bonus / Arrears','Reimbursements & Other','PF / Retirement','Interest & Cashback','Rental / Dividend'],
      'Loan EMI': ['Loan & EMI','Personal Loan EMI','Credit Card EMI','BNPL EMI'],
      'Investment or savings': ['Investments','Mutual Fund SIP','Gold & Jewelry','FD / RD','Stocks / ETF'],
      'Refund or reversal': ['Refunds','Travel & Hotels','Shopping & Clothing','Restaurants & Delivery','Miscellaneous'],
      'Transfer between my accounts': ['Self Transfers','Family Support','Credit Card Bill'],
    };

    let pulseData={accounts:[],rows:[],net:0,debt:0,investments:0}
function managed(){return Array.isArray(pulseData.info)}
window.applyPulseData=(data,background=false)=>{
 const changed=managed()||data.accounts.length
 pulseData=data
 syncOriginalData(data)
 rebuildTxns()
 window.indexFlow(TXNS)
 if(!background)render()
}
function setAccountOptions(selected){
 const el=document.getElementById('m-acc')
 if(!el.dataset.original)el.dataset.original=el.innerHTML
if(!pulseData.accounts.length)el.replaceChildren(new Option('Cash','Cash'))
 else el.replaceChildren(...pulseData.accounts.map(([,name])=>new Option(name,name)))
 if(selected&&![...el.options].some(o=>o.value===selected))el.add(new Option(selected,selected))
 if(selected)el.value=selected
}
function managedCards(){
 return '<div class="g4">'+pulseData.accounts.map(([key,name],i)=>{
 const info=pulseData.info[i]
 return `<div data-amount-id="${key}" class="vc ${['vc-bank','vc-c1','vc-c2','vc-lp'][i%4]} stagger" style="--i:${i%4};--card-hue:${(199+i*137.508)%360}"><div><div style="font-size:13px;font-weight:700">${esc(name)}</div><div class="vc-chip"></div>${esc(info.kind)}</div><div><div class="tab" style="font-size:23px;font-weight:800">${inr(info.balance,2)}</div><div style="font-size:12px">${info.limit?'Limit '+inr(info.limit,2):'Account balance'}</div></div></div>`
 }).join('')+'</div>'
}
// The quick choices follow India time. An archive choice pins its start year.
const periodBar=document.getElementById('period-pills')
const archiveRow=document.getElementById('period-library')
const archivePicker=document.getElementById('period-archive')
const isArchive=p=>/^(YEAR|FY):-?\d{1,4}$/.test(p)
const yearText=y=>String(y).padStart(4,'0')
const fiscalStart=mk=>Number(mk.slice(0,4))-(mk.slice(5,7)<'04'?1:0)
const fiscalLabel=y=>'FY '+yearText(y)+'–'+(y%100===99?yearText(y+1):yearText(y+1).slice(-2))
const periodMonth=mk=>MON[mk.slice(5,7)]+' '+mk.slice(0,4)
function classicPeriod(p,now=todayIST().slice(0,7)){
 if(p==='ALL')return ['0000-01','9999-12']
 if(p==='L3'){
  const end=prevMonthKey(now)
  return [prevMonthKey(prevMonthKey(end)),end]
 }
 const [kind,pin]=p.split(':')
 const y=pin!==undefined?Number(pin):kind==='FY'?fiscalStart(now):Number(now.slice(0,4))
 if(kind==='FY')return [y<0?'0000-01':yearText(y)+'-04',y>=9999?'9999-12':yearText(y+1)+'-03']
 return [yearText(y)+'-01',yearText(y)+'-12']
}
function classicLabel(p,now=todayIST().slice(0,7)){
 if(p==='ALL')return 'All'
 if(p==='L3')return 'Last 3M'
 if(p.startsWith('FY'))return fiscalLabel(isArchive(p)?Number(p.split(':')[1]):fiscalStart(now))
 return classicPeriod(p,now)[0].slice(0,4)
}
function describePeriod(p){
 if(p==='DAY')return fmtDay(S.day)
 if(p==='MONTH')return fmtMonth(S.month)
 if(p==='ALL')return 'All dates'
 const label=classicLabel(p)
 if(p!=='L3')return label
 return label+' · '+classicPeriod(p).map(periodMonth).join(' – ')
}
let periodStamp='',archiveMonths=null,archiveStamp=''
const yearEntry=document.getElementById('year-entry')
const allButton=periodBar.querySelector('[data-p=ALL]')
function updatePeriods(){
 const now=todayIST().slice(0,7)
 const key=isArchive(S.period)?'ALL':S.period
 for(const b of periodBar.querySelectorAll('button')){
  const p=b.dataset.p,active=p===key
  if(periodStamp!==now&&['YEAR','FY','L3'].includes(p)){
   b.textContent=classicLabel(p,now)
   b.title=classicPeriod(p,now).map(periodMonth).join(' – ')
  }
  b.classList.toggle('active',active)
  if(b.ariaPressed!==String(active))b.setAttribute('aria-pressed',String(active))
 }
 periodStamp=now
 archiveRow.hidden=key!=='ALL'
 allButton.setAttribute('aria-expanded',String(!archiveRow.hidden))
 if(archiveRow.hidden){yearEntry.hidden=true;return}
 if(!archiveMonths||archiveStamp!==now){
  archiveStamp=now
  const months=archiveMonths=[...monthlyIndex.keys()].sort()
  archivePicker.replaceChildren(new Option('All dates','ALL'),new Option('Other year…','custom'))
  function group(label,kind,years,current){
   const list=document.createElement('optgroup')
   list.label=label
   const nearby=[current+1,current,current-1]
   for(const y of [...new Set([...years,...nearby])].sort((a,b)=>b-a)){
    const value=kind+':'+y
    list.append(new Option(classicLabel(value,now),value))
   }
   archivePicker.append(list)
  }
  group('Calendar years','YEAR',months.map(m=>Number(m.slice(0,4))),Number(now.slice(0,4)))
  group('Financial years · Apr to Mar','FY',months.map(fiscalStart),fiscalStart(now))
 }
 archivePicker.querySelector('[data-manual]')?.remove()
 if(isArchive(S.period)&&![...archivePicker.options].some(o=>o.value===S.period)){
  const manual=new Option(classicLabel(S.period,now),S.period)
  manual.dataset.manual=''
  archivePicker.append(manual)
 }
 archivePicker.value=S.period
 const months=S.period==='ALL'?archiveMonths:classicPeriod(S.period)
 const limits=[...new Set([months[0],months.at(-1)])]
 const span=document.getElementById('period-span')
 const empty=!months.length||!archiveMonths.some(m=>m>=limits[0]&&m<=limits.at(-1))
 span.textContent=months.length?limits.map(periodMonth).join(' – ')+(empty?' · No entries':''):'All dates · No entries yet'
}
function choosePeriod(value){
 yearEntry.hidden=true
 S.gridChoice=null
 S.period=value
 S.lim=50
 render()
}
archivePicker.onchange=()=>{
 if(archivePicker.value!=='custom')return choosePeriod(archivePicker.value)
 archivePicker.value=S.period
 yearEntry.hidden=false
 const [kind,year]=S.period.split(':')
 yearEntry.elements.kind.value=kind==='FY'?'FY':'YEAR'
 yearEntry.elements.year.value=year||todayIST().slice(0,4)
 yearEntry.elements.year.focus()
 yearEntry.elements.year.select()
}
function closeYearEntry(){
 yearEntry.hidden=true
 archivePicker.focus()
}
yearEntry.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();closeYearEntry()}}
yearEntry.querySelector('[type=button]').onclick=closeYearEntry
yearEntry.onsubmit=e=>{
 e.preventDefault()
 const year=Number(yearEntry.elements.year.value)
 if(!Number.isInteger(year)||year<1000||year>9999)return
 choosePeriod(yearEntry.elements.kind.value+':'+year)
 archivePicker.focus()
}
function rollPeriod(){
 if(!periodStamp||document.hidden||periodStamp===todayIST().slice(0,7))return
 if(document.getElementById('app').hidden||window.pulseLocked?.())return
 if(['YEAR','FY','L3'].includes(S.period)&&['transactions','breakdown','home','trends'].includes(S.tab)){
  if(document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))return
  render()
 }else updatePeriods()
}
document.addEventListener('visibilitychange',rollPeriod)
window.addEventListener('focus',rollPeriod)
setInterval(rollPeriod,60000)
const baseSettings={}
function originalDefaults(key,obj,values){
 baseSettings[key]=structuredClone(obj)
 return Object.assign(obj,values)
}
window.updateOriginal=c=>{
 const setting=key=>Object.assign(structuredClone(baseSettings[key]),structuredClone(c[key]||{}))
 FIN14=setting(LS_FIN_V14)
 FIN15=setting(LS_FIN_V15)
 FIN16=window.FIN16=setting(LS_FIN_V16)
 FIN17=window.FIN17=setting(LS_FIN_V17)
 FIN18=window.FIN18=setting(LS_FIN_V18)
 SAL_RULE=setting(LS_SAL_RULE)
 PLAN=Object.assign({},DEFAULT_PLAN,c[LS_PLAN])
 IDEAL_CFG=Object.assign({},IDEAL_DEFAULTS,c[LS_IDEAL])
 customCats=structuredClone(c[LS_CUSTOM_CATS]||[])
 merchantRules=structuredClone(c[LS_RULES]||{})
 txOverrides=structuredClone(c[LS_EDITS]||{})
 document.documentElement.classList.toggle('dark',c.fp6_theme==='dark')
 document.documentElement.classList.toggle('privacy-on',c.mc_pulse_privacy_v1==='1')
 document.documentElement.dataset.accent=c[LS_ACCENT]||'emerald'
}
function syncOriginalData(data){
if(!managed())return
 const credit=data.info.filter(a=>a.kind==='Credit card')
 const limit=credit.reduce((s,a)=>s+a.limit,0),used=credit.reduce((s,a)=>s+Math.max(0,-a.balance),0)
 R.limit={as_of_ist:todayIST(),used_limit:used,total_limit:limit,available_limit:limit-used}
 R.bank={closing:data.net,as_of:todayIST()}
 R.accounts=data.info.map((a,i)=>({account:data.accounts[i][1],type:a.kind,balance_or_due:a.balance,status:'Active',notes:a.limit?'Limit '+inr(a.limit):''}))
 R.upcoming=data.upcoming
}

const LS_MANUAL = 'fp6_manual_txns';
    const LS_MODE = 'fp6_hide_demo';
    const LS_EDITS = 'fp6_tx_overrides';
    const LS_RULES = 'fp6_merchant_rules';
    const LS_CUSTOM_CATS = 'fp6_custom_cats';

    function lsGet(k, def) { try { const v = pulseStore.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } }
    function lsSet(k, v) { try { pulseStore.setItem(k, JSON.stringify(v)); } catch { toast('Note: Browser blocked local saving — export JSON to keep backup'); } }

    let manualTxns = lsGet(LS_MANUAL, []);
    let hideDemo = lsGet(LS_MODE, false);
function isUserMode(){return true}
    function getImportedTotals() {
      const credits = manualTxns.filter(t => t.dc === 'Credit').reduce((s, t) => s + (Number(t.a) || 0), 0);
      const debits = manualTxns.filter(t => t.dc === 'Debit').reduce((s, t) => s + (Number(t.a) || 0), 0);
      const exp = manualTxns.filter(t => (t.ty === 'Expense' || t.ty === 'Loan EMI') && t.dc === 'Debit').reduce((s, t) => s + (Number(t.a) || 0), 0);
      const latest = manualTxns.reduce((mx, t) => (t.d && t.d.slice(0,10) > mx ? t.d.slice(0,10) : mx), '');
      return { credits, debits, net: credits - debits, exp, count: manualTxns.length, latest };
    }
    function jumpToImportedPeriod() {
      const { latest } = getImportedTotals();
      if (!latest) return;
      S.day = latest;
      S.month = latest.slice(0, 7);
      S.period = 'MONTH';
    }
function clearImportedData(){openPulse('Ledger')}

    let txOverrides = lsGet(LS_EDITS, {});
    let merchantRules = lsGet(LS_RULES, {});
    let customCats = lsGet(LS_CUSTOM_CATS, []);
    let TXNS = [];
 const dailyIndex=new Map(),monthlyIndex=new Map(),dayStatsCache=new Map()
 let lastActive="",unknownTotal=0;
 function storeRow(map,k,t){if(!map.has(k))map.set(k,[]);map.get(k).push(t)}

    function rebuildTxns() {
      const baseSource = isUserMode() ? [] : BASE_TXNS;
      const merged = baseSource.map(b => {
        let row = { ...b };
        const mLow = (row.mer || '').toLowerCase();
        let mr = merchantRules[mLow];
        if (!mr && window.FIN16 && Array.isArray(window.FIN16.autoRules)) {
          const hit = window.FIN16.autoRules.find(r => r.kw && mLow.includes(r.kw.toLowerCase()));
          if (hit) mr = { cat: hit.cat, ty: hit.ty || row.ty };
        }
        if (mr) {
          row.ty = mr.ty || row.ty;
          row.cat = mr.cat || row.cat;
          if (mr.sub) row.sub = mr.sub;
          row.dc = row.ty === 'Income' || row.ty === 'Refund or reversal' ? 'Credit' : row.dc;
          row.st = 'Edited';
        }
        const ov = txOverrides[row.id];
        if (ov) {
          row = { ...row, ...ov, m: (ov.d || row.d).slice(0,7), y: (ov.d || row.d).slice(0,4), st: 'Edited' };
        }
        return row;
      });
      manualTxns.forEach(m => {
        const ov = txOverrides[m.id];
        let row = { ...m, ...(ov || {}) };
        row.m = (row.d || '').slice(0,7);
        row.y = (row.d || '').slice(0,4);
        row.st = ov ? 'Edited' : 'Manual';
        row._manual = true;
        merged.push(row);
      });
      TXNS = merged.concat(pulseData.rows);
 archiveMonths=null;dailyIndex.clear();monthlyIndex.clear();dayStatsCache.clear();lastActive="";unknownTotal=0;for(const t of TXNS){if(t.d.slice(0,10)>lastActive)lastActive=t.d.slice(0,10);if(t.acc&&t.acc.toLowerCase().includes("unknown"))unknownTotal++;storeRow(dailyIndex,t.d.slice(0,10),t);storeRow(monthlyIndex,t.m,t)}
    }
    rebuildTxns();

    const COLORS = ['var(--chart-1)','var(--chart-2)','var(--chart-3)','var(--chart-4)','var(--chart-5)','var(--chart-6)'];
    const MON = {'01':'Jan','02':'Feb','03':'Mar','04':'Apr','05':'May','06':'Jun','07':'Jul','08':'Aug','09':'Sep','10':'Oct','11':'Nov','12':'Dec'};
    const mShort = mk => MON[mk.slice(5)] + ' ' + mk.slice(2,4);

    function inr(v, dec = 0) {
      if (v === null || v === undefined || Number.isNaN(Number(v))) return 'Unknown';
      const n = Number(v), neg = n < 0;
      const [ip, fp] = Math.abs(n).toFixed(dec).split('.');
      let s = ip;
      if (ip.length > 3) {
        let rest = ip.slice(0,-3), g = [];
        while (rest.length > 2) { g.unshift(rest.slice(-2)); rest = rest.slice(0,-2); }
        if (rest) g.unshift(rest);
        s = g.join(',') + ',' + ip.slice(-3);
      }
      return (neg?'-':'') + '₹' + s + (fp ? '.' + fp : '');
    }
    function k(v) {
      const a = Math.abs(v), sg = v < 0 ? '-' : '';
      if (a >= 10000000) return sg + '₹' + (a/10000000).toFixed(1) + 'Cr';
      if (a >= 100000) return sg + '₹' + (a/100000).toFixed(1) + 'L';
      if (a >= 1000) return sg + '₹' + Math.round(a/1000) + 'k';
      return sg + '₹' + Math.round(a);
    }
    function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
    function bdg(st) {
      const c = st==='Verified'?'b-ver':st==='Unverified'?'b-unv':st==='Needs review'?'b-rev':(st==='Manual'||st==='Edited')?'b-man':'b-neu';
      return `<span class="badge ${c}">${esc(st)}</span>`;
    }
    function initials(s) {
      const w = String(s || '?').replace(/[^a-zA-Z0-9 ]/g,'').trim().split(/\s+/);
      return ((w[0]?.[0] || '') + (w[1]?.[0] || w[0]?.[1] || '')).toUpperCase() || '₹';
    }
    function toast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg; el.classList.add('on');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => el.classList.remove('on'), 2600);
    }

    // ---- Motion Helpers ----
    function moveInd(containerSel, activeSel, indId, instant = false) {
      const c = document.querySelector(containerSel);
      const ind = document.getElementById(indId);
      if (!c || !ind) return;
      const a = c.querySelector(activeSel);
      if (!a || !a.offsetWidth) { ind.style.opacity = '0'; return; }
      const cs = getComputedStyle(c);
      const padL = parseFloat(cs.paddingLeft) || 0;
      ind.style.opacity = '1';
      if (instant) ind.style.transition = 'none';
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = `translateX(${a.offsetLeft - padL}px)`;
      if (instant) { ind.getBoundingClientRect(); ind.style.transition = ''; }
    }
    function syncSlidingPills(instant = false) {
      moveInd('#tabs-desk', 'button.active', 'ind-desk', instant);
      moveInd('#tabs-mob', 'button.active', 'ind-mob', instant);
      moveInd('#period-pills', 'button.active', 'ind-period', instant);
      const pa = document.querySelector('#period-pills button.active');
      const pp = document.getElementById('period-pills');
      if (pa && pp && window.innerWidth <= 768) {
        try {
          const targetLeft = Math.max(0, pa.offsetLeft - (pp.clientWidth - pa.offsetWidth) / 2);
          pp.scrollTo({ left: targetLeft, behavior: instant ? 'auto' : 'smooth' });
        } catch {}
      }
    }
    window.addEventListener('resize', () => syncSlidingPills(true));

    const wiredElements=new WeakSet(),wiredTips=new WeakSet();
 function bindInteractiveCharts(root) {
      // Cash Flow bar focus dimming (use addEventListener so bindTips never gets overwritten!)
      root.querySelectorAll('.cf-svg').forEach(svg => {
 if(wiredElements.has(svg))return;wiredElements.add(svg);
        const groups = svg.querySelectorAll('.cf-group');
        groups.forEach(g => {
          g.addEventListener('pointerenter', () => { svg.classList.add('dimming'); g.classList.add('is-hov'); });
          g.addEventListener('pointerleave', () => { svg.classList.remove('dimming'); g.classList.remove('is-hov'); });
        });
      });

      // Reactive synced Donut + Category list
      root.querySelectorAll('[data-donut-scope]').forEach(scope => {
 if(wiredElements.has(scope))return;wiredElements.add(scope);
        const wrap = scope.querySelector('.donut-wrap');
        const cTop = scope.querySelector('[data-dc-top]');
        const cVal = scope.querySelector('[data-dc-val]');
        if (!wrap || !cTop || !cVal) return;
        const origTop = cTop.textContent, origVal = cVal.textContent;
        const arcs = scope.querySelectorAll('.d-arc');
        const rows = scope.querySelectorAll('[data-cat-idx]');
        function setActive(idx) {
          if (idx === null) {
            wrap.classList.remove('has-active');
            arcs.forEach(a => a.classList.remove('is-active'));
            rows.forEach(r => r.classList.remove('is-active'));
            cTop.textContent = origTop;
            cVal.textContent = origVal;
            return;
          }
          const a = scope.querySelector(`.d-arc[data-idx="${idx}"]`);
          if (!a) return;
          wrap.classList.add('has-active');
          arcs.forEach(el => el.classList.toggle('is-active', el.dataset.idx === String(idx)));
          rows.forEach(el => el.classList.toggle('is-active', el.dataset.catIdx === String(idx)));
          cTop.textContent = a.dataset.lbl.length > 14 ? a.dataset.lbl.slice(0,13)+'…' : a.dataset.lbl;
          cVal.textContent = a.dataset.pct + '% · ' + a.dataset.short;
        }
        arcs.forEach(a => {
          a.addEventListener('pointerenter', () => setActive(a.dataset.idx));
          a.addEventListener('pointerleave', () => setActive(null));
        });
        rows.forEach(r => {
          const i = r.dataset.catIdx;
          if (i !== undefined && scope.querySelector(`.d-arc[data-idx="${i}"]`)) {
            r.addEventListener('pointerenter', () => setActive(i));
            r.addEventListener('pointerleave', () => setActive(null));
          }
        });
      });

      // Metallic card sheen & subtle 3D tilt (desktop pointer only)
      /* .vc mousemove 3D tilt disabled for zero layout-thrash on desktop */
    }

    const tip = document.getElementById('tip');
    function bindTips(root) {
      root.querySelectorAll('[data-tip]').forEach(el => {
 if(wiredTips.has(el))return;wiredTips.add(el);
        el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { tip.innerHTML = el.dataset.tip; tip.classList.add('on'); mv(e); } });
        el.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') mv(e); });
        el.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') tip.classList.remove('on'); });
        el.addEventListener('click', e => {
          if (window.matchMedia('(hover: none)').matches || e.pointerType === 'touch') {
            tip.innerHTML = el.dataset.tip; tip.classList.add('on');
            const x = e.clientX || (el.getBoundingClientRect().left + 20);
            const y = e.clientY || (el.getBoundingClientRect().top + 10);
            mv({ clientX: x, clientY: y });
            clearTimeout(tip._mt); tip._mt = setTimeout(() => tip.classList.remove('on'), 3200);
          }
        });
      });
    }
    document.addEventListener('pointerdown', e => { if (!e.target.closest('[data-tip]')) tip.classList.remove('on'); });
    function mv(e) {
      const maxH = window.innerWidth <= 768 ? window.innerHeight - 90 : window.innerHeight - 12;
      const x = e.clientX + 14, y = e.clientY + 14;
      tip.style.left = Math.max(8, Math.min(x, window.innerWidth - tip.offsetWidth - 10)) + 'px';
      tip.style.top = Math.max(8, Math.min(y, maxH - tip.offsetHeight)) + 'px';
    }

    const indiaDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'})
    function todayIST(){return indiaDate.format(new Date())}
    function fmtDay(iso) {
      if (!iso || iso.length < 10) return 'Today';
      const [yy, mm, dd] = iso.slice(0, 10).split('-');
      const lbl = `${parseInt(dd, 10)} ${MON[mm] || mm} ${yy}`;
      return iso.slice(0, 10) === todayIST() ? `${lbl} (Today)` : lbl;
    }
    function addDaysISO(iso, delta) {
      const dt = new Date(iso.slice(0, 10) + 'T12:00:00Z');
      dt.setUTCDate(dt.getUTCDate() + delta);
      return dt.toISOString().slice(0, 10);
    }
    function latestActiveDay() {
      if (!TXNS.length) return todayIST();
      return lastActive;
    }

 const S = { tab: 'home', period: 'DAY', day: todayIST(), month: todayIST().slice(0, 7), inclP2P: false, payMode: 'OUT', q: '', fAcc: 'ALL', fSt: 'ALL', fTy: 'ALL', fCat: 'ALL', qChip: 'ALL', snowballMode: 'jan', moveBgtOpen: false, exclUnverBills: true, cfDays: (typeof window !== 'undefined' && window.innerWidth <= 768 ? 7 : 14), lim: 50, expId: null };
    function allMonthsList() {
      const set = new Set(monthlyIndex.keys());
      set.add(todayIST().slice(0, 7));
      return [...set].sort();
    }
    function fmtMonth(mk) {
      if (!mk || mk.length < 7) return mk;
      const lbl = `${MON[mk.slice(5,7)] || mk.slice(5,7)} ${mk.slice(0,4)}`;
      return mk === todayIST().slice(0,7) ? `${lbl} (This Month)` : lbl;
    }
    function setMonth(mk) { if (!mk) return; S.month = mk.slice(0, 7); S.period = 'MONTH'; S.lim = 50; render(); }
    function shiftMonth(delta) {
      const [y, m] = S.month.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
      setMonth(dt.toISOString().slice(0, 7));
    }
    function prevMonthKey(mk) {
      const [y, m] = mk.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 2, 1));
      return dt.toISOString().slice(0, 7);
    }
    function monthCalendarHTML(mk, inclP2P = S.inclP2P) {
      const [yy, mm] = mk.split('-').map(Number);
      const daysInMo = new Date(Date.UTC(yy, mm, 0)).getUTCDate();
      // Monday-first offset (0=Mon .. 6=Sun)
      const firstDow = (new Date(Date.UTC(yy, mm - 1, 1)).getUTCDay() + 6) % 7;
      const todayIso = todayIST();
      const dayStats = [];
      let maxSpend = 0, noSpendDays = 0, bestStreak = 0, runStreak = 0, peakDay = null;
      for (let d = 1; d <= daysInMo; d++) {
        const iso = `${mk}-${String(d).padStart(2, '0')}`;
        const r = (dailyIndex.get(iso)||[]);
        const f = dayStatsCache.get(iso+inclP2P)||dayFlow(r, inclP2P);
        const totOut = f.spend + f.emi + f.inv;
        if (totOut > maxSpend) maxSpend = totOut;
        if (iso <= todayIso) {
          if (totOut === 0) { noSpendDays++; runStreak++; if (runStreak > bestStreak) bestStreak = runStreak; }
          else { runStreak = 0; }
        }
        if (!peakDay || totOut > peakDay.totOut) peakDay = { iso, d, totOut, spend: f.spend, emi: f.emi, inv: f.inv };
        dayStats.push({ iso, d, f, totOut, cnt: r.length });
      }
      const cells = [];
      for (let i = 0; i < firstDow; i++) cells.push('<div class="cal-cell cal-pad"></div>');
      dayStats.forEach(({ iso, d, f, totOut, cnt }) => {
        let lvl = '';
        if (totOut > 0 && maxSpend > 0) {
          const ratio = totOut / maxSpend;
          lvl = ratio > 0.72 ? 'lvl-4' : ratio > 0.40 ? 'lvl-3' : ratio > 0.14 ? 'lvl-2' : 'lvl-1';
        }
        const isToday = iso === todayIso;
        const tip = `<strong>${esc(fmtDay(iso))}</strong><br>Money In: <span class=pos>${inr(f.moneyIn,2)}</span><br>Spending: ${inr(f.spend,2)}<br>EMIs: ${inr(f.emi,2)} · Inv: ${inr(f.inv,2)}<br><span style=opacity:.75>${cnt} txn${cnt===1?'':'s'} · click to open Day view</span>`;
        cells.push(`<div class="cal-cell ${lvl} ${isToday?'cal-today':''}" onclick="setDay('${iso}')" data-tip="${esc(tip)}">
          <div class="cal-top"><span>${d}</span>${f.moneyIn > 0 ? '<span class="cal-in-dot" title="Money In"></span>' : ''}</div>
          <div class="cal-amt ${totOut===0?'zero':''}">${totOut > 0 ? k(totOut) : '—'}</div>
        </div>`);
      });
      const elapsedDays = mk === todayIso.slice(0,7) ? parseInt(todayIso.slice(8,10), 10) : daysInMo;
      const totalMoSpend = dayStats.reduce((s, x) => s + x.f.spend, 0);
      const avgDailySpend = totalMoSpend / Math.max(1, elapsedDays);
      return {
        html: `<div class="cal-wrap">
          <div class="cal-dow"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
          <div class="cal-grid">${cells.join('')}</div>
          <div class="cal-legend">
            <span>Click any day to open its Day Tracker</span>
            <span class="cal-swatches">Low <span class="cal-sw" style="background:rgba(13,148,136,0.14)"></span><span class="cal-sw" style="background:rgba(217,119,6,0.18)"></span><span class="cal-sw" style="background:rgba(217,119,6,0.32)"></span><span class="cal-sw" style="background:rgba(220,38,38,0.28)"></span> High · <span class="cal-in-dot" style="display:inline-block"></span> Inflow</span>
          </div>
        </div>`,
        noSpendDays, bestStreak, curStreak: runStreak, peakDay, avgDailySpend, elapsedDays
      };
    }
    const P2P_CATS = new Set(['Payments to People','Family Support']);

    function setDay(iso) { if (!iso) return; S.day = iso.slice(0, 10); S.period = 'DAY'; S.lim = 50; render(); }
    function shiftDay(delta) { setDay(addDaysISO(S.day, delta)); }

    function dayFlow(rows, inclP2P = S.inclP2P) {
      const nonSelf = r => r.ty !== 'Transfer between my accounts';
      const inRows = rows.filter(t => t.dc === 'Credit' && nonSelf(t));
      const spendRows = rows.filter(t => t.ty === 'Expense' && t.dc === 'Debit' && (inclP2P || !P2P_CATS.has(t.cat)));
      const emiRows = rows.filter(t => t.ty === 'Loan EMI' && t.dc === 'Debit');
      const invRows = rows.filter(t => t.ty === 'Investment or savings' && t.dc === 'Debit');
      const outRows = rows.filter(t => t.dc === 'Debit' && nonSelf(t) && (inclP2P || !P2P_CATS.has(t.cat)));
      const moneyIn = inRows.reduce((s, t) => s + t.a, 0);
      const selfIn = rows.filter(t => t.dc === 'Credit' && !nonSelf(t)).reduce((s, t) => s + t.a, 0);
      const spend = spendRows.reduce((s, t) => s + t.a, 0);
      const emi = emiRows.reduce((s, t) => s + t.a, 0);
      const inv = invRows.reduce((s, t) => s + t.a, 0);
      const moneyOut = outRows.reduce((s, t) => s + t.a, 0);
      const inVer = inRows.every(t => t.st === 'Verified');
      const spendVer = spendRows.every(t => t.st === 'Verified');
      const emiVer = emiRows.every(t => t.st === 'Verified');
      const invVer = invRows.every(t => t.st === 'Verified');
      return {
        moneyIn, selfIn, spend, emi, inv, moneyOut, net: moneyIn - moneyOut,
        inCount: inRows.length, spendCount: spendRows.length, emiCount: emiRows.length, invCount: invRows.length, outCount: outRows.length,
        inVer, spendVer, emiVer, invVer
      };
    }

    const SPEND_BUCKETS = [
      { key: 'food', lbl: 'Food & Groceries', color: 'var(--chart-2)', cats: new Set(['Restaurants & Delivery','Groceries']), filterCat: 'Restaurants & Delivery' },
      { key: 'shop', lbl: 'Shopping & Clothing', color: 'var(--chart-3)', cats: new Set(['Shopping & Clothing','Electronics','Home & Personal Care']), filterCat: 'Shopping & Clothing' },
      { key: 'bills', lbl: 'Bills & Rent', color: 'var(--chart-4)', cats: new Set(['Electricity & Utilities','Mobile & Internet','Rent & Housing','Subscriptions & Software','Insurance']), filterCat: 'Electricity & Utilities' },
      { key: 'travel', lbl: 'Travel & Fuel', color: 'var(--chart-5)', cats: new Set(['Travel & Hotels','Transport & Fuel']), filterCat: 'Travel & Hotels' },
    ];
    function spendingParts(rows,include){
 return rows.flatMap(t=>{
 if(t.ty!=='Expense'&&t.ty!=='Refund or reversal')return []
 const sign=t.ty==='Expense'?1:-1
 return (t.alloc||[[t.cat,Math.round(t.a*100)]]).filter(([cat])=>include||!P2P_CATS.has(cat)).map(([cat,n])=>({cat,a:sign*n/100}))
 })
}
function budgetMonth(){
 const now=todayIST().slice(0,7),[lo,hi]=pRange()
 return now<lo?lo:now>hi?hi:now
}
function computeSpendBuckets(rows, inclP2P = S.inclP2P) {
      const expRows = spendingParts(rows,inclP2P);
      const used = new Set();
      SPEND_BUCKETS.forEach(b => b.cats.forEach(c => used.add(c)));
      const res = SPEND_BUCKETS.map(b => {
        const hit = expRows.filter(t => b.cats.has(t.cat));
        return { ...b, amt: hit.reduce((s, t) => s + t.a, 0), cnt: hit.length };
      });
      const otherHit = expRows.filter(t => !used.has(t.cat));
      res.push({ key: 'other', lbl: 'Other Spending', color: 'var(--chart-6)', filterCat: 'ALL', amt: otherHit.reduce((s, t) => s + t.a, 0), cnt: otherHit.length });
      return res;
    }

    function dSeries(endDay, days = 14, inclP2P = S.inclP2P) {
      const out = [];
      for (let i = days - 1; i >= 0; i--) {
        const d = addDaysISO(endDay, -i);
        const rows = (dailyIndex.get(d)||[]), key=d+inclP2P;
        const f=dayStatsCache.get(key)||dayFlow(rows,inclP2P);
        out.push({ d, lbl: `${parseInt(d.slice(8,10),10)} ${MON[d.slice(5,7)]}`, inc: f.moneyIn, out: f.moneyOut, net: f.net, cnt: rows.length });
      }
      return out;
    }

    function flowSummary(inc,out,count){
 const delta=Math.round((inc-out)*100)
 return count+' '+(count===1?'entry':'entries')+' · Net '+(delta<0?'−':delta>0?'+':'')+inr(Math.abs(delta)/100,2)
}
function inspectFlow(group){
 const chart=group.closest('.flow-window')
 const groups=[...chart.querySelectorAll('.cf-group')]
 for(const g of groups)g.setAttribute('aria-pressed',String(g===group))
 const day=group.dataset.day
 chart.querySelector('strong').textContent=fmtDay(day)
 chart.querySelector('.flow-net').textContent=flowSummary(Number(group.dataset.in),Number(group.dataset.out),Number(group.dataset.count))
 chart.querySelector('.flow-open').dataset.day=day
 const stats=chart.parentElement.nextElementSibling.querySelectorAll('.cf-stat-v')
 stats[0].textContent=inr(Number(group.dataset.in),2)
 stats[1].textContent=inr(Number(group.dataset.out),2)
}
function flowKey(e,g){
 const steps={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1,Home:0,End:0,Enter:0,' ':0}
 if(!Object.hasOwn(steps,e.key))return
 e.preventDefault()
 const groups=[...g.closest('svg').querySelectorAll('.cf-group')]
 const next=e.key==='Home'?groups[0]:e.key==='End'?groups.at(-1):groups[groups.indexOf(g)+steps[e.key]]
 if(next){next.focus({preventScroll:true});inspectFlow(next)}
}

function dailyCashFlowSVG(ser, activeDay, height = 230) {
      if (!ser.length) return '<div class="muted">No data</div>';
      const nDays = S.cfDays === 7 ? 7 : ser.length;
      const viewSer = ser.slice(-nDays);
      const isCompact = viewSer.length > 9;
      const W = 440, H = height, pL = 46, pR = 10, pT = 24, pB = 28;
      const pW = W - pL - pR, pH = H - pT - pB;
const rawMax = Math.max(1, ...viewSer.flatMap(x => [x.inc, x.out]));
      const maxV = rawMax * 1.18;
      const y = v => pT + pH - (Math.max(0, v) / maxV) * pH;
      const slot = pW / viewSer.length;
      const bw = Math.min(16, (slot - 12) / 2);
const gid='dcfHome';

      let peakVal = 0, peakIdx = -1, peakType = 'out';
      viewSer.forEach((x, i) => {
        if (x.inc > peakVal) { peakVal = x.inc; peakIdx = i; peakType = 'in'; }
        if (x.out > peakVal) { peakVal = x.out; peakIdx = i; peakType = 'out'; }
      });

      const defs = `<defs>
        <linearGradient id="${gid}in" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="55%" stop-color="#10b981"/><stop offset="100%" stop-color="#047857"/></linearGradient>
        <linearGradient id="${gid}out" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#007aff"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient>
        <linearGradient id="${gid}shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.52"/><stop offset="50%" stop-color="#ffffff" stop-opacity="0.06"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
      </defs>`;

      let grid = '';
      for (let i = 0; i <= 3; i++) {
        const gv = maxV / 3 * i, gy = y(gv);
        grid += `<line x1="${pL}" y1="${gy.toFixed(1)}" x2="${W - pR}" y2="${gy.toFixed(1)}" stroke="var(--border)" stroke-dasharray="${i===0?'none':'2,5'}" stroke-opacity="${i===0?'0.9':'0.65'}"/>`;
        grid += `<text x="${pL - 8}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--muted-foreground)">${gv>=1000&&gv<10000?"₹"+(gv/1000).toFixed(1)+"k":k(gv)}</text>`;
      }
      let bars = '';
      viewSer.forEach((x, i) => {
        const cx = pL + slot * i + slot / 2;
        const isSel = x.d === activeDay;
        const hI = x.inc > 0 ? Math.max(8, pT + pH - y(x.inc)) : 0;
        const hO = x.out > 0 ? Math.max(8, pT + pH - y(x.out)) : 0;
        const yI = pT + pH - hI;
        const yO = pT + pH - hO;
        const rx = Math.min(bw / 2, 7).toFixed(1);
        const showLbl = true;
        const shortLbl = isCompact ? x.d.slice(8, 10) : x.lbl;
        const tipHtml = `<strong>${esc(fmtDay(x.d))}</strong><br>Money In: <span class=pos>${inr(x.inc, 2)}</span><br>Money Out: ${inr(x.out, 2)}<br>Net: ${inr(x.net, 2)}<br><span style=opacity:.75>${x.cnt} txn${x.cnt===1?'':'s'} · tap to view</span>`;
        let peakTag = '';
        if (i === peakIdx && peakVal > 0) {
          const py = pT - 7;
          const px = Math.min(W-26,Math.max(pL+18,cx));
          peakTag = `<circle cx="${px.toFixed(1)}" cy="${(py + 5).toFixed(1)}" r="2.5" fill="${peakType==='in'?'#10b981':'#007aff'}"/>
          <text x="${px.toFixed(1)}" y="${Math.max(11, py - 1).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${peakType==='in'?'#059669':'#007aff'}">${k(peakVal)}</text>`;
        }
        const xIn = hO ? cx - bw - 1.2 : cx - bw/2, xOut = hI ? cx + 1.2 : cx - bw/2;
        bars += `<g class="cf-group" tabindex="0" role="button" aria-label="${fmtDay(x.d)} · Money in ${inr(x.inc,2)} · Money out ${inr(x.out,2)} · ${flowSummary(x.inc,x.out,x.cnt)}" aria-pressed="${isSel}" data-day="${x.d}" data-count="${x.cnt}" data-in="${x.inc}" data-out="${x.out}" onclick="inspectFlow(this)" onkeydown="flowKey(event,this)">
          <rect x="${(cx - slot/2 + 2.5).toFixed(1)}" y="${pT}" width="${(slot - 5).toFixed(1)}" height="${pH}" rx="10" fill="${isSel ? 'var(--primary)' : 'var(--ios-inset)'}" fill-opacity="${isSel ? '0.13' : '0.45'}" stroke="${isSel ? 'var(--primary)' : 'none'}" stroke-opacity="0.32" stroke-width="1"/>
          ${hI > 0 ? `<rect x="${xIn.toFixed(1)}" y="${yI.toFixed(1)}" width="${bw.toFixed(1)}" height="${hI.toFixed(1)}" rx="${rx}" fill="url(#${gid}in)"/>
          <rect x="${(xIn + 1).toFixed(1)}" y="${(yI + 1).toFixed(1)}" width="${(bw * 0.42).toFixed(1)}" height="${Math.max(2, hI - 2).toFixed(1)}" rx="${(bw * 0.2).toFixed(1)}" fill="url(#${gid}shine)"/>` : ''}
          ${hO > 0 ? `<rect x="${xOut.toFixed(1)}" y="${yO.toFixed(1)}" width="${bw.toFixed(1)}" height="${hO.toFixed(1)}" rx="${rx}" fill="url(#${gid}out)"/>
          <rect x="${(xOut + 1).toFixed(1)}" y="${(yO + 1).toFixed(1)}" width="${(bw * 0.42).toFixed(1)}" height="${Math.max(2, hO - 2).toFixed(1)}" rx="${(bw * 0.2).toFixed(1)}" fill="url(#${gid}shine)"/>` : ''}
          ${peakTag}
          ${showLbl ? `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="${isCompact?'9.5':'10'}" font-weight="${isSel?'800':'700'}" fill="${isSel?'var(--primary)':'var(--muted-foreground)'}">${shortLbl}</text>` : ''}
        </g>`;
      });

      const legBar = `<div class="cf-leg-bar">
        <div class="cf-leg-items">
          <span><i style="background:linear-gradient(135deg,#34d399,#059669)"></i>Money In</span>
          <span><i style="background:linear-gradient(135deg,#38bdf8,#4f46e5)"></i>Money Out</span>
        </div>
        <div class="cf-range-pills" role="group" aria-label="Chart range">
          <button aria-pressed="${S.cfDays===7}" class="cf-rp ${S.cfDays===7?'on':''}" onclick="S.cfDays=7;render()">7D</button>
          <button aria-pressed="${S.cfDays!==7}" class="cf-rp ${S.cfDays!==7?'on':''}" onclick="S.cfDays=14;render()">14D</button>
        </div>
      </div>`;

      return `<div class="flow-window" role="group" aria-label="Daily cash flow. Use the arrows, Home or End to inspect dates.">${legBar}<div style="width:100%;overflow:hidden"><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;overflow:visible">${defs}${grid}${bars}</svg></div><div class="flow-choice"><span aria-live="polite">Selected · <strong>${fmtDay(activeDay)}</strong><small class="flow-net">${flowSummary(ser.at(-1).inc,ser.at(-1).out,ser.at(-1).cnt)}</small></span><button class="flow-open" data-day="${activeDay}" onclick="setDay(this.dataset.day);window.scrollTo(0,0)">Open day →</button></div></div>`;
    }

    function pRange(p = S.period) {
      if (p === 'DAY') return [S.day.slice(0,7), S.day.slice(0,7)];
      if (p === 'MONTH') return [S.month, S.month];
      return classicPeriod(p);
    }
    const pName=describePeriod;
    function pRows(p = S.period) {
      if (p === 'ALL') return TXNS.slice();
      if (p === 'DAY') return (dailyIndex.get(S.day)||[]);
      if (p === 'MONTH') return (monthlyIndex.get(S.month)||[]);
      const [a,b] = pRange(p);
      return TXNS.filter(t => t.m >= a && t.m <= b);
    }

    function sumRows(rows, inclP2P = S.inclP2P) {
      const incVer = rows.filter(t=>t.ty==='Income'&&(t.st==='Verified'||t.st==='Manual'||t.st==='Edited')).reduce((s,t)=>s+t.a,0);
      const incAll = rows.filter(t=>t.ty==='Income').reduce((s,t)=>s+t.a,0);
      const sal = rows.filter(t=>t.ty==='Income'&&(t.sub==='employer Salary'||t.cat==='Salary')).reduce((s,t)=>s+t.a,0);
      const expRows = rows.filter(t=>(t.ty==='Expense'||t.ty==='Loan EMI') && (inclP2P || !P2P_CATS.has(t.cat)));
      const emi = expRows.filter(t=>t.ty==='Loan EMI').reduce((s,t)=>s+t.a,0);
      const exp = expRows.filter(t=>t.ty==='Expense').reduce((s,t)=>s+t.a,0);
      const ref = rows.filter(t=>t.ty==='Refund or reversal'&&(t.st==='Verified'||t.st==='Manual'||t.st==='Edited')).reduce((s,t)=>s+t.a,0);
      const out = Math.max(0, exp + emi - ref);
      const inv = rows.filter(t=>t.ty==='Investment or savings'&&t.dc==='Debit').reduce((s,t)=>s+t.a,0);
      const loansIn = rows.filter(t=>t.cat==='Loans Received').reduce((s,t)=>s+t.a,0);
      const incMap = {};
      rows.filter(t=>t.ty==='Income').forEach(t => {
        const key = t.cat==='Salary'?'employer Salary':t.cat;
        incMap[key] = (incMap[key]||0) + t.a;
      });
      const spMap = Object.create(null);
      expRows.forEach(t => { for(const [cat,n] of t.alloc||[[t.cat,t.a*100]]) spMap[cat] = (spMap[cat]||0) + n/100; });
      const fullMos = [...new Set(rows.map(t=>t.m))].filter(m=>m!==todayIST().slice(0,7)).sort();
      return { incVer, incAll, sal, emi, exp, ref, out, net: incAll - out, savRate: incAll>0?(incAll-out)/incAll*100:null, inv, loansIn, incMap, spMap, fullMos };
    }

    function mSeries(rows, inclP2P = S.inclP2P) {
      const groups=new Map();
      for(const row of rows)storeRow(groups,row.m,row);
      return [...groups.keys()].sort().map(mk => {
        const s = sumRows(groups.get(mk), inclP2P);
        return { m: mk, inc: s.incAll, out: s.out, emi: s.emi, net: s.incAll - s.out };
      });
    }

    function spark(vals, color, w = 72, h = 24, dotPulse = false) {
      if (vals.length < 2) return '';
      const mx = Math.max(...vals), mn = Math.min(...vals), rng = Math.max(1, mx - mn);
      const pts = vals.map((v,i) => `${((i/(vals.length-1))*(w-6)+3).toFixed(1)},${(h-3-((v-mn)/rng)*(h-6)).toFixed(1)}`);
      const last = pts[pts.length-1].split(',');
      const areaPts = `3,${h} ${pts.join(' ')} ${last[0]},${h}`;
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="flex-shrink:0;overflow:visible">
        <polygon points="${areaPts}" fill="${color}" fill-opacity="0.14"/>
        <polyline class="draw-line" pathLength="1" points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="--ld:180ms"/>
        <circle class="pop-dot" style="--di:8" cx="${last[0]}" cy="${last[1]}" r="2.8" fill="${color}"/>
        ${dotPulse ? `<circle cx="${last[0]}" cy="${last[1]}" r="3" fill="none" stroke="${color}" stroke-width="1.6" style="transform-box:fill-box;transform-origin:center;animation:sparkPing 2.2s cubic-bezier(0,0,0.2,1) infinite"/>` : ''}
      </svg>`;
    }

    function miniRing(pct, color, sz = 36) {
      const clamped = Math.max(0, Math.min(100, pct));
      const r = 13.5, circ = 2*Math.PI*r, off = circ * (1 - clamped/100);
      return `<svg width="${sz}" height="${sz}" viewBox="0 0 36 36" style="flex-shrink:0">
        <circle cx="18" cy="18" r="${r}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="3.6"/>
        <circle class="ring-sweep" cx="18" cy="18" r="${r}" fill="none" stroke="${color}" stroke-width="3.6" stroke-linecap="round"
          stroke-dasharray="${circ.toFixed(1)}" style="--circ:${circ.toFixed(1)};--off:${off.toFixed(1)}" transform="rotate(-90 18 18)"/>
      </svg>`;
    }

    function cashFlowSVG(ser, height = 240) {
      if (!ser.length) return '<div class="muted">No data</div>';
      const W = Math.max(560, ser.length * (ser.length>12?68:56) + 80), H = height, pL = 62, pR = 14, pT = 16, pB = 32;
      const pW = W - pL - pR, pH = H - pT - pB;
      const maxV = Math.max(1, ...ser.flatMap(x=>[x.inc,x.out])) * 1.12;
      const y = v => pT + pH - (Math.max(0,v)/maxV)*pH;
      const slot = pW / ser.length, bw = Math.min(19, slot * 0.34);
      const gid = 'cf' + Math.random().toString(36).slice(2,6);

      const defs = `<defs>
        <linearGradient id="${gid}in" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--success)"/><stop offset="100%" stop-color="var(--success)" stop-opacity="0.62"/></linearGradient>
        <linearGradient id="${gid}out" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--chart-2)"/><stop offset="100%" stop-color="var(--chart-2)" stop-opacity="0.64"/></linearGradient>
      </defs>`;

      let grid = '';
      for (let i=0; i<=4; i++) {
        const gv = maxV/4*i, gy = y(gv);
        grid += `<line x1="${pL}" y1="${gy}" x2="${W-pR}" y2="${gy}" stroke="var(--border)" stroke-dasharray="3,4" stroke-opacity="0.8"/>`;
        grid += `<text x="${pL-8}" y="${gy+4}" text-anchor="end" fill="var(--muted-foreground)">${k(gv)}</text>`;
      }
      const fS = ser.filter(x=>x.m!==todayIST().slice(0,7));
      let avgLine = '', avgVal = null;
      if (fS.length >= 2) {
        avgVal = fS.reduce((s,x)=>s+x.out,0)/fS.length;
        avgLine = `<line class="avg-draw" x1="${pL}" y1="${y(avgVal).toFixed(1)}" x2="${W-pR}" y2="${y(avgVal).toFixed(1)}" stroke="var(--chart-3)" stroke-width="1.5"/>`;
      }
      const spanYears=ser[0].m.slice(0,4)!==ser.at(-1).m.slice(0,4);
      const bars = ser.map((x,i) => {
        const cx = pL + i*slot + slot/2;
        const ih = Math.max(2, pH-(y(x.inc)-pT));
        const oh = Math.max(2, pH-(y(x.out)-pT));
        const tipH = esc(`<strong>${periodMonth(x.m)}${x.m===todayIST().slice(0,7)?' (MTD)':''}</strong><br>Money In: <b>${inr(x.inc)}</b><br>Money Out: <b>${inr(x.out)}</b><br>Loan EMIs: ${inr(x.emi)}<br>Net: <b style="color:${x.net>=0?'var(--success)':'var(--error)'}">${inr(x.net)}</b>`);
        const shortM = MON[x.m.slice(5)] + (x.m===todayIST().slice(0,7)?'*':'');
        const mobM = MON[x.m.slice(5)][0] + (x.m===todayIST().slice(0,7)?'*':'');
        const lbl = (ser.length<=12 || i%2===0 || i===ser.length-1) ? `<text x="${cx}" y="${H-9}" text-anchor="middle" fill="var(--muted-foreground)"><tspan class="cf-lbl-d">${spanYears&&ser.length>12?periodMonth(x.m):spanYears?mShort(x.m):shortM}</tspan><tspan class="cf-lbl-m">${spanYears&&ser.length>12?periodMonth(x.m):spanYears?mShort(x.m):mobM}</tspan></text>` : '';
        return `<g class="cf-group" data-tip="${tipH}">
          <rect class="cf-bg" x="${cx-slot/2+2}" y="${pT}" width="${Math.max(4,slot-4)}" height="${pH}" rx="8" fill="rgba(148,163,184,0.09)"/>
          <rect class="cf-bar" style="--bi:${i}" x="${cx-bw-1.5}" y="${y(x.inc)}" width="${bw}" height="${ih}" rx="4" fill="url(#${gid}in)"/>
          <rect class="cf-bar" style="--bi:${i+0.5}" x="${cx+1.5}" y="${y(x.out)}" width="${bw}" height="${oh}" rx="4" fill="url(#${gid}out)"/>
          <rect x="${cx-slot/2}" y="${pT}" width="${slot}" height="${pH}" fill="transparent"/>
        </g>${lbl}`;
      }).join('');
      const isScroll = ser.length > 12;
      return `<div class="cw cf-wrap ${isScroll?'scrollable':''}">${isScroll?'<span class="swipe-hint">← Swipe through '+ser.length+' months →</span>':''}<svg class="cf-svg" style="min-width:${isScroll?W:spanYears?Math.max(360,ser.length*59+80):0}px" viewBox="0 0 ${W} ${H}">${defs}${grid}${bars}${avgLine}</svg></div>
        <div style="display:flex;flex-wrap:wrap;gap:14px;font-size:11.5px;font-weight:600;color:var(--muted-foreground);margin-top:8px">
          <span style="display:inline-flex;align-items:center;gap:6px"><span class="sw" style="background:var(--success)"></span>Money In</span>
          <span style="display:inline-flex;align-items:center;gap:6px"><span class="sw" style="background:var(--chart-2)"></span>Money Out</span>
          ${avgVal!==null?`<span style="display:inline-flex;align-items:center;gap:6px"><span style="width:14px;border-top:2px dashed var(--chart-3)"></span>Avg Out ${k(avgVal)}/mo</span>`:''}
          ${ser.some(x=>x.m===todayIST().slice(0,7))?'<span style="font-weight:500">*Current month</span>':''}
        </div>`;
    }

    function emiLineSVG(ser) {
      const W = Math.max(760,ser.length*28+100), H = 212, pL = 66, pR = 40, pT = 20, pB = 34;
      const pW = W-pL-pR, pH = H-pT-pB;
      const maxV = Math.max(10000, ...ser.map(x=>x.emi)) * 1.18;
      const x = i => pL + (i/Math.max(1,ser.length-1))*pW;
      const y = v => pT + pH - (v/maxV)*pH;
      let grid = '';
      for (let i=0; i<=3; i++) {
        const gv = maxV/3*i;
        grid += `<line x1="${pL}" y1="${y(gv)}" x2="${W-pR}" y2="${y(gv)}" stroke="var(--border)" stroke-dasharray="3,4"/>`;
        grid += `<text x="${pL-8}" y="${y(gv)+4}" text-anchor="end" fill="var(--muted-foreground)">${k(gv)}</text>`;
      }
      const pts = ser.map((s,i)=>`${x(i).toFixed(1)},${y(s.emi).toFixed(1)}`);
      const lastIdx = Math.max(0, ser.length-1);
      const area = `${x(0).toFixed(1)},${y(0).toFixed(1)} ${pts.join(' ')} ${x(lastIdx).toFixed(1)},${y(0).toFixed(1)}`;
      const dots = ser.map((s,i)=>{
        const lbl = (ser.length<=12 || i%4===0 || i===lastIdx) ? `<text x="${x(i)}" y="${H-10}" text-anchor="middle" fill="var(--muted-foreground)">${mShort(s.m)}</text>` : '';
        return `<g data-tip="${esc('<strong>'+mShort(s.m)+'</strong><br>EMIs: <b>'+inr(s.emi)+'</b>')}" style="cursor:pointer">
          <circle class="pop-dot" style="--di:${i}" cx="${x(i).toFixed(1)}" cy="${y(s.emi).toFixed(1)}" r="4" fill="var(--chart-3)"/>
          <circle cx="${x(i).toFixed(1)}" cy="${y(s.emi).toFixed(1)}" r="11" fill="transparent"/>
        </g>${lbl}`;
      }).join('');
      return `<div class="cw emi-wrap"><svg style="min-width:${ser.length>20?W:0}px" viewBox="0 0 ${W} ${H}">
        <defs><linearGradient id="emiArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--chart-3)" stop-opacity="0.28"/><stop offset="100%" stop-color="var(--chart-3)" stop-opacity="0.01"/></linearGradient></defs>
        ${grid}<polygon points="${area}" fill="url(#emiArea)" style="opacity:0;animation:fadeInSimple 0.6s ease forwards 0.35s"/>
        <polyline class="draw-line" pathLength="1" points="${pts.join(' ')}" fill="none" stroke="var(--chart-3)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="--ld:120ms"/>${dots}
      </svg></div>`;
    }

    function donutSVG(items, total, sz = 148) {
      const r = 51, cx = 70, cy = 70, circ = 2*Math.PI*r; let off = 0;
      const segs = items.map(([lbl,val],i) => {
        const len = total>0 ? val/total*circ : 0;
        const dash = Math.max(1, len-1.8);
        const pct = (val/total*100).toFixed(1);
        const sg = `<circle class="d-arc" data-idx="${i}" data-lbl="${esc(lbl)}" data-short="${k(val)}" data-pct="${pct}"
          cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${COLORS[i%COLORS.length]}" stroke-width="16" stroke-linecap="butt"
          stroke-dasharray="${dash.toFixed(1)} ${(circ-dash).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"
          data-tip="${esc('<strong>'+lbl+'</strong><br>'+inr(val)+' ('+pct+'%)')}"/>`;
        off += len; return sg;
      }).join('');
      return `<div class="donut-wrap" style="display:flex;justify-content:center">
        <svg viewBox="0 0 140 140" style="width:${sz}px;height:${sz}px;flex-shrink:0;overflow:visible">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(148,163,184,0.12)" stroke-width="16"/>
          ${segs}
          <text data-dc-top class="donut-center-lbl" x="${cx}" y="${cy-5}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--muted-foreground)">Total</text>
          <text data-dc-val class="donut-center-lbl" x="${cx}" y="${cy+12}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--foreground)">${k(total)}</text>
        </svg>
      </div>`;
    }

    function go(tab, opts) {return pulseRoute(tab,()=>goNow(tab,opts))} function goNow(tab,opts) {const moved=tab!==S.tab;
      S.tab = tab;
      if (opts?.expId !== undefined) S.expId = opts.expId;
      if (opts?.q !== undefined) S.q = opts.q;
      if (opts?.fSt !== undefined) S.fSt = opts.fSt;
      if (opts?.fCat !== undefined) S.fCat = opts.fCat;
      if (opts?.fTy !== undefined) S.fTy = opts.fTy;
      if (opts?.qChip !== undefined) S.qChip = opts.qChip; else if (tab === 'transactions') S.qChip = 'ALL';
      render();
      if (opts?.scrollTo) {
        requestAnimationFrame(() => {
          const el = document.getElementById(opts.scrollTo);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            el.classList.remove('pulse-focus');
            void el.offsetWidth;
            el.classList.add('pulse-focus');
          }
        });
      } else {
        window.scrollTo({top:0,behavior:moved?'instant':'smooth'});
      }
    }

    // ---- 1. HOME ----
    // ---- Monthly Budget Targets (localStorage) & Pace Bars ----
    const LS_BUDGETS = 'mc_pulse_budgets_v1';
    function defaultBudgets() {
      const refMonths=allMonthsList().filter(m=>m<todayIST().slice(0,7)).slice(-3);
      const refRows = TXNS.filter(t => refMonths.includes(t.m));
      const bkts = computeSpendBuckets(refRows, S.inclP2P);
      const out = {};
      bkts.forEach(b => {
        const avg=b.amt/Math.max(1,refMonths.length);
        out[b.key] = Math.max(0, Math.round(avg / 100) * 100);
      });
      return out;
    }
    function getBudgets() {
      const saved = lsGet(LS_BUDGETS, null);
      if (saved && typeof saved === 'object') return { ...defaultBudgets(), ...saved };
      return defaultBudgets();
    }
    function isCustomBudget() {
      const saved = lsGet(LS_BUDGETS, null);
      return !!(saved && typeof saved === 'object' && Object.keys(saved).length > 0);
    }
    function openBudgetModal() {
      const cur = getBudgets();
      const labels = { food: 'Food & Groceries', shop: 'Shopping & Clothing', bills: 'Bills & Rent', travel: 'Travel & Fuel', other: 'Other Spending' };
      document.getElementById('bgt-form-fields').innerHTML = Object.keys(labels).map(k =>
        `<div class="bgt-form-row"><label for="bgt-${k}">${labels[k]}</label><input id="bgt-${k}" type="number" min="0" step="100" value="${cur[k] ?? 0}" /></div>`
      ).join('');
      document.getElementById('budget-modal-bg').classList.add('on');
    }
    function closeBudgetModal() { document.getElementById('budget-modal-bg').classList.remove('on'); }
    function saveBudgets() {
      const obj = {};
      ['food','shop','bills','travel','other'].forEach(k => {
        const v = parseFloat(document.getElementById('bgt-' + k)?.value || '0');
        obj[k] = Number.isFinite(v) && v >= 0 ? Math.round(v) : 0;
      });
      lsSet(LS_BUDGETS, obj);
      closeBudgetModal();
      toast('Monthly budget targets saved');
      render();
    }
    function resetBudgets() {
      try { pulseStore.removeItem(LS_BUDGETS); } catch {}
      closeBudgetModal();
      toast('Budgets reset to recent average');
      render();
    }

    // ---- Loan Payoff Metadata (localStorage — optional, never guessed) ----
    const LS_LOANS = 'mc_pulse_loans_v1';
    function getLoanMeta() { const s = lsGet(LS_LOANS, {}); return (s && typeof s === 'object') ? s : {}; }
    function getActiveEMILenders() { if(managed()&&pulseData.loans.length)return pulseData.loans.filter(l=>l.principal>0).map(l=>({mer:l.name,latestDate:todayIST(),latestAmt:l.emi/100,count:TXNS.filter(t=>t.mer===l.name&&t.ty==='Loan EMI').length,totalPaid:TXNS.filter(t=>t.mer===l.name&&t.ty==='Loan EMI').reduce((n,t)=>n+t.a,0)}));
      const byLender = {};
      TXNS.filter(t => t.ty === 'Loan EMI' && t.dc === 'Debit' && t.mer !== 'Excluded BNPL').forEach(t => {
        if (!byLender[t.mer]) byLender[t.mer] = [];
        byLender[t.mer].push(t);
      });
      return Object.entries(byLender).map(([mer, lst]) => {
        lst.sort((a, b) => a.d.localeCompare(b.d));
        const latest = lst[lst.length - 1];
        return { mer, latestDate: latest.d.slice(0, 10), latestAmt: latest.a, count: lst.length, totalPaid: lst.reduce((s, x) => s + x.a, 0) };
      }).sort((a, b) => b.latestAmt - a.latestAmt);
    }
    function payoffLabel(monthsLeft) {
      if (!monthsLeft || monthsLeft <= 0) return null;
      const now = new Date();
      const dt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + Number(monthsLeft), 1));
      const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
      return `${MON[mm]} ${dt.getUTCFullYear()}`;
    }
    function openLoanModal() {
      const meta = getLoanMeta();
      const lenders = getActiveEMILenders();
      document.getElementById('loan-form-fields').innerHTML = lenders.map((l, i) => {
        const cur = meta[l.mer] || {};
        return `<div class="loan-form-item">
          <label for="lm-m-${i}">${esc(l.mer)}</label>
          <input id="lm-m-${i}" data-mer="${esc(l.mer)}" type="number" min="0" step="1" placeholder="—" value="${cur.mos ?? ''}" />
          <input id="lm-b-${i}" type="number" min="0" step="100" placeholder="—" value="${cur.bal ?? ''}" />
        </div>`;
      }).join('');
      document.getElementById('loan-modal-bg').classList.add('on');
    }
    function closeLoanModal() { document.getElementById('loan-modal-bg').classList.remove('on'); }
    function saveLoanMeta() {
      const obj = {};
      const lenders = getActiveEMILenders();
      lenders.forEach((l, i) => {
        const mRaw = document.getElementById('lm-m-' + i)?.value.trim();
        const bRaw = document.getElementById('lm-b-' + i)?.value.trim();
        const mos = mRaw !== '' ? Math.max(0, Math.round(Number(mRaw))) : null;
        const bal = bRaw !== '' ? Math.max(0, Math.round(Number(bRaw))) : null;
        if (mos !== null || bal !== null) obj[l.mer] = { mos, bal };
      });
      lsSet(LS_LOANS, obj);
      closeLoanModal();
      toast('Loan payoff details saved');
      render();
    }
    function clearLoanMeta() {
      try { pulseStore.removeItem(LS_LOANS); } catch {}
      closeLoanModal();
      toast('Cleared loan payoff details');
      render();
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLoanModal(); });

    // ---- Full MC Pulse Backup / Restore (JSON) + CSV Export ----
    // ---- Monthly Money Wrap Card + Print-to-PDF ----
    function openMonthWrap(mk) {
      const targetMk = mk || (S.period === 'MONTH' ? S.month : todayIST().slice(0, 7));
      const rows = TXNS.filter(t => t.m === targetMk);
      const df = dayFlow(rows, S.inclP2P);
      const spRows = rows.filter(t => t.ty === 'Expense' && t.dc === 'Debit' && (S.inclP2P || !P2P_CATS.has(t.cat)));
      const catMap = {}, merMap = {};
      spRows.forEach(t => {
        catMap[t.cat] = (catMap[t.cat] || 0) + t.a;
        merMap[t.mer] = (merMap[t.mer] || 0) + t.a;
      });
      const topCat = Object.entries(catMap).sort((a,b) => b[1]-a[1])[0];
      const topMer = Object.entries(merMap).sort((a,b) => b[1]-a[1])[0];
      const cal = monthCalendarHTML(targetMk, S.inclP2P);
      const sal = Number(IDEAL_CFG.salary) || 0;
      const totIdeal = computeIdealCategories(sal, IDEAL_CFG.mode || 'payoff').reduce((s, c) => s + c.ideal, 0);
      const bgtDiff = df.spend - totIdeal;
      const totOut = df.spend + df.emi + df.inv;

      const root = document.getElementById('wrap-card-root');
      root.innerHTML = `
        <div class="wrap-hero">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <div class="ph-eyebrow"><span class="ph-dot"></span><span>MC PULSE · MONEY WRAP</span></div>
            <div class="wrap-no-print" style="display:flex;gap:6px">
              <button class="ph-wrap-btn" onclick="window.print()">🖨️ Save PDF</button>
              <button class="ph-wrap-btn" onclick="closeMonthWrap()">✕</button>
            </div>
          </div>
          <h2 style="margin:8px 0 2px;font-size:22px;font-weight:800;color:#fff">${esc(fmtMonth(targetMk).replace(' (This Month)',''))}</h2>
          <div style="font-size:12px;color:rgba(226,232,240,0.75)">${rows.length} transactions · Total outflow <strong class="tab" style="color:#fff">${inr(totOut, 0)}</strong></div>
        </div>
        <div class="wrap-body">
          <div class="wrap-grid4">
            <div class="wrap-stat"><span>Money In</span><strong class="tab pos">${inr(df.moneyIn, 0)}</strong></div>
            <div class="wrap-stat"><span>Spending</span><strong class="tab" style="color:var(--warning)">${inr(df.spend, 0)}</strong></div>
            <div class="wrap-stat"><span>Loan EMIs</span><strong class="tab" style="color:var(--error)">${inr(df.emi, 0)}</strong></div>
            <div class="wrap-stat"><span>Investments</span><strong class="tab" style="color:var(--chart-2)">${inr(df.inv, 0)}</strong></div>
          </div>
          <div class="wrap-rows">
            <div class="wrap-row"><span>Top Spend Category</span><strong>${topCat ? `${esc(topCat[0])} (${inr(topCat[1], 0)})` : '—'}</strong></div>
            <div class="wrap-row"><span>Top Merchant</span><strong>${topMer ? `${esc(topMer[0])} (${inr(topMer[1], 0)})` : '—'}</strong></div>
            <div class="wrap-row"><span>Highest Outflow Day</span><strong>${cal.peakDay && cal.peakDay.totOut > 0 ? `${cal.peakDay.d} ${MON[targetMk.slice(5,7)]} (${inr(cal.peakDay.totOut, 0)})` : '—'}</strong></div>
            <div class="wrap-row"><span>No-Spend Days &amp; Streak</span><strong>${cal.noSpendDays} days${cal.bestStreak >= 2 ? ` · 🔥 ${cal.bestStreak}d streak` : ''}</strong></div>
            <div class="wrap-row"><span>Ideal Living Verdict</span><strong style="color:${bgtDiff > 0 ? 'var(--error)' : 'var(--success)'}">${bgtDiff > 0 ? `Over cap by ${inr(bgtDiff, 0)}` : `Saved ${inr(Math.abs(bgtDiff), 0)} under cap`}</strong></div>
          </div>
        </div>`;
      document.getElementById('wrap-modal-bg').classList.add('on');
    }
    function closeMonthWrap() {
      document.getElementById('wrap-modal-bg')?.classList.remove('on');
    }

    // ---- Direct ICICI / Bank CSV Statement Drop-In ----
    function parseCSVLine(line) {
      const out = []; let cur = '', inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') { if (inQ && line[i+1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
        else if (ch === ',' && !inQ) { out.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      out.push(cur.trim());
      return out;
    }
    function parseFlexDate(s) {
      if (!s) return null;
      const t = s.trim();
      if (/^\d{5}(\.\d+)?$/.test(t)) {
        const serial = Number(t);
        if (serial > 30000 && serial < 80000) {
          const dtObj = new Date(Math.round((serial - 25569) * 86400 * 1000));
          return dtObj.toISOString().slice(0, 10);
        }
      }
      if (/^\d{4}-\d{2}-\d{2}/.test(t)) return t.slice(0, 10);
      const m1 = t.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
      if (m1) {
        const y = m1[3].length === 2 ? '20' + m1[3] : m1[3];
        let a = parseInt(m1[1], 10), b = parseInt(m1[2], 10);
        if (b > 12 && a <= 12) { const tmp = a; a = b; b = tmp; }
        if (b >= 1 && b <= 12 && a >= 1 && a <= 31) {
          return `${y}-${String(b).padStart(2,'0')}-${String(a).padStart(2,'0')}`;
        }
      }
      const m2 = t.match(/^(\d{1,2})[\s\-]([A-Za-z]{3})[\s\-](\d{2,4})/);
      if (m2) {
        const mMap = {jan:'01',feb:'02',mar:'03',apr:'04',may:'05',jun:'06',jul:'07',aug:'08',sep:'09',oct:'10',nov:'11',dec:'12'};
        const mm = mMap[m2[2].toLowerCase()];
        if (mm) {
          const y = m2[3].length === 2 ? '20' + m2[3] : m2[3];
          return `${y}-${mm}-${m2[1].padStart(2,'0')}`;
        }
      }
      return null;
    }
    function loadExternalScriptOnce(src, globalCheck) {
      if (globalCheck()) return Promise.resolve();
      return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = () => globalCheck() ? resolve() : reject(new Error('Library loaded but unavailable'));
        s.onerror = () => reject(new Error('Could not load parser library (check internet connection)'));
        document.head.appendChild(s);
      });
    }

    function classifyImportedDesc(desc, dc) {
      const low = String(desc || '').toLowerCase();
      let ty = dc === 'Credit' ? 'Income' : 'Expense';
      let cat = dc === 'Credit' ? 'Other Income' : 'Local Merchants (UPI)';
      if (dc === 'Debit') {
        if (/emi|nach|loan|bajaj|hdb|moneyview|aditya birla|dsp fin/i.test(low)) { ty = 'Loan EMI'; cat = 'Loan & EMI'; }
        else if (/sip|mutual|groww|zerodha|kuvera|nifty|index/i.test(low)) { ty = 'Investment or savings'; cat = 'Investments'; }
        else if (/swiggy|zomato|mcd|kfc|cafe|biryani|restaurant|starbucks/i.test(low)) cat = 'Restaurants & Delivery';
        else if (/blinkit|zepto|instamart|dmart|grocery|supermarket|bigbasket/i.test(low)) cat = 'Groceries';
        else if (/iocl|bpcl|hpcl|petrol|fuel|uber|ola|rapido|metro|irctc/i.test(low)) cat = 'Transport & Fuel';
        else if (/airtel|jio|electricity|broadband|wifi|bill|bescom|tsspdcl/i.test(low)) cat = 'Mobile & Internet';
        else if (/amazon|flipkart|myntra|ajio|meesho/i.test(low)) cat = 'Shopping & Clothing';
      } else if (/salary|payroll|neft.*sal|employer/i.test(low)) {
        cat = 'Salary';
      }
      return { ty, cat };
    }

    function ingestTabularRows(rows, methodLabel) {
      const hdrIdx = rows.findIndex(cols => {
        const joined = cols.map(c => String(c || '')).join(' ');
        return /date/i.test(joined) && /(withdrawal|debit|amount|remark|description|particular|narration)/i.test(joined);
      });
      if (hdrIdx < 0) return { ok: false, msg: 'Could not detect Date & Amount columns in file' };

      const hdrs = rows[hdrIdx].map(h => String(h || '').trim().toLowerCase());
      const iDate = hdrs.findIndex(h => /transaction date|txn date|value date|date/.test(h));
      const iDesc = hdrs.findIndex(h => /remark|description|particular|narration|merchant/.test(h));
      const iDeb = hdrs.findIndex(h => /withdrawal|debit|dr\b/.test(h));
      const iCred = hdrs.findIndex(h => /deposit|credit|cr\b/.test(h));
      const iAmt = hdrs.findIndex(h => /^amount|txn amount/.test(h));
      const iType = hdrs.findIndex(h => /cr\/dr|type|d\/c/.test(h));

      const seen = new Set(manualTxns.map(t => `${t.d}|${Math.round(t.a)}|${t.dc}`));
      let added = 0, skipped = 0;
      const cleanNum = v => parseFloat(String(v || '').replace(/[^0-9.\-]/g, '')) || 0;

      for (let r = hdrIdx + 1; r < rows.length; r++) {
        const cols = rows[r];
        if (!cols || cols.length < 3) continue;
        const dt = parseFlexDate(String(cols[iDate] || ''));
        if (!dt) continue;
        const desc = (iDesc >= 0 ? String(cols[iDesc] || '').trim() : '') || `${methodLabel} Entry`;
        let amt = 0, dc = 'Debit';
        if (iDeb >= 0 || iCred >= 0) {
          const dVal = iDeb >= 0 ? Math.abs(cleanNum(cols[iDeb])) : 0;
          const cVal = iCred >= 0 ? Math.abs(cleanNum(cols[iCred])) : 0;
          if (cVal > 0 && dVal === 0) { amt = cVal; dc = 'Credit'; }
          else if (dVal > 0) { amt = dVal; dc = 'Debit'; }
          else if (cVal > 0) { amt = cVal; dc = 'Credit'; }
        } else if (iAmt >= 0) {
          const rawStr = String(cols[iAmt] || '');
          const v = cleanNum(rawStr);
          const typeStr = iType >= 0 ? String(cols[iType] || '').toLowerCase() : rawStr.toLowerCase();
          if (/\bcr\b|credit/i.test(typeStr)) { amt = Math.abs(v); dc = 'Credit'; }
          else if (/\bdr\b|debit/i.test(typeStr) || v < 0) { amt = Math.abs(v); dc = 'Debit'; }
          else if (v > 0) { amt = v; dc = 'Debit'; }
        }
        if (amt <= 0) continue;

        const dupKey = `${dt}|${Math.round(amt)}|${dc}`;
        if (seen.has(dupKey)) { skipped++; continue; }
        seen.add(dupKey);

        const { ty, cat } = classifyImportedDesc(desc, dc);
        const mer = desc.split('/')[1]?.trim() || desc.slice(0, 28).trim();
        manualTxns.unshift({
          id: 'IMP-' + Date.now().toString(36).toUpperCase() + r,
          d: dt, a: Math.round(amt * 100) / 100, dc, ty, cat, sub: cat,
          mer, desc: desc.slice(0, 140), acc: 'Cash',
          met: methodLabel, ref: '', st: 'Verified'
        });
        added++;
      }
      if (added > 0) { hideDemo = true; lsSet(LS_MODE, true); lsSet(LS_MANUAL, manualTxns); rebuildTxns(); jumpToImportedPeriod(); render(); }
      return { ok: true, added, skipped };
    }

    async function importBankPDF(file) {
      toast('Loading local PDF reader (100% in browser)…');
      window.pdfjsLib=await import(pulseLibrary('pdf.mjs'));window.pdfjsLib.GlobalWorkerOptions.workerSrc=pulseLibrary('worker.mjs');

      const buf = new Uint8Array(await file.arrayBuffer());
      let pdf = null;
      let pwd = '';
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          pdf = await window.pdfjsLib.getDocument({ data: buf.slice(), password: pwd || undefined }).promise;
          break;
        } catch (err) {
          if (err && (err.name === 'PasswordException' || /password/i.test(err.message || ''))) {
            pwd = window.prompt(
              attempt === 0
                ? 'This PDF is password-protected.\nEnter your PDF password (unlocked 100% locally in your browser — never saved or sent anywhere):'
                : 'Incorrect password. Try again (or click Cancel):'
            );
            if (!pwd) { toast('PDF import cancelled'); return; }
          } else {
            throw err;
          }
        }
      }
      pwd = ''; // Clear password from memory immediately
      if (!pdf) { toast('Could not unlock PDF'); return; }

      const allLines = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const byY = [];
        for (const item of content.items) {
          const txt = String(item.str || '').trim();
          if (!txt) continue;
          const x = item.transform[4], y = item.transform[5];
          let row = byY.find(r => Math.abs(r.y - y) < 3.5);
          if (!row) { row = { y, items: [] }; byY.push(row); }
          row.items.push({ x, txt });
        }
        byY.sort((a, b) => b.y - a.y);
        for (const r of byY) {
          r.items.sort((a, b) => a.x - b.x);
          allLines.push(r.items.map(i => i.txt).join(' '));
        }
      }

      const seen = new Set(manualTxns.map(t => `${t.d}|${Math.round(t.a)}|${t.dc}`));
      let added = 0, skipped = 0;
      const dateRe = /\b(\d{4}-\d{2}-\d{2}|\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}[\s\-][A-Za-z]{3}[\s\-]\d{2,4})\b/;
      const amtRe = /(?:₹|Rs\.?\s*)?(\d{1,3}(?:,\d{2,3})*\.\d{2})\b/g;

      allLines.forEach((line, idx) => {
        const dm = line.match(dateRe);
        if (!dm) return;
        const dt = parseFlexDate(dm[1]);
        if (!dt) return;
        const nums = [...line.matchAll(amtRe)].map(m => parseFloat(m[1].replace(/,/g, ''))).filter(n => n > 0 && n < 1e8);
        if (!nums.length) return;
        // If multiple amounts on the line (e.g. txn amount + running balance), take the first amount
        const amt = nums.length >= 2 ? nums[0] : nums[0];
        if (!amt || amt <= 0) return;
        const isCredit = /\b(cr|credit|deposit|salary|refund|cashback|interest)\b/i.test(line) && !/\b(dr|debit|withdrawal)\b/i.test(line);
        const dc = isCredit ? 'Credit' : 'Debit';
        const dupKey = `${dt}|${Math.round(amt)}|${dc}`;
        if (seen.has(dupKey)) { skipped++; return; }
        seen.add(dupKey);

        const desc = line.replace(dateRe, '').replace(amtRe, '').replace(/\s+/g, ' ').trim() || 'PDF Statement Entry';
        const { ty, cat } = classifyImportedDesc(desc, dc);
        const mer = desc.split('/')[1]?.trim() || desc.slice(0, 28).trim();
        manualTxns.unshift({
          id: 'PDF-' + Date.now().toString(36).toUpperCase() + idx,
          d: dt, a: Math.round(amt * 100) / 100, dc, ty, cat, sub: cat,
          mer, desc: desc.slice(0, 140), acc: 'Cash',
          met: 'PDF Import', ref: '', st: 'Needs review'
        });
        added++;
      });

      if (added > 0) { hideDemo = true; lsSet(LS_MODE, true); lsSet(LS_MANUAL, manualTxns); rebuildTxns(); jumpToImportedPeriod(); render(); }
      toast(added > 0
        ? `Imported ${added} PDF txn${added===1?'':'s'} (${skipped} duplicates skipped)`
        : `No new transactions detected in PDF (${skipped} duplicates) — try Excel/CSV for best accuracy`
      );
    }

    async function importBankCSV(input) {
      const file = input.files?.[0];
      if (!file) return;
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      try {
        if (ext === 'xlsx' || ext === 'xls') {
          toast('Reading Excel statement locally…');
          await loadExternalScriptOnce(
            pulseLibrary('xlsx.js'),
            () => typeof window.XLSX !== 'undefined'
          );
          const buf = await file.arrayBuffer();
          const wb = window.XLSX.read(buf, { type: 'array', cellDates: false });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const rows = window.XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
          const res = ingestTabularRows(rows, 'Excel Import');
          toast(res.ok
            ? (res.added > 0 ? `Imported ${res.added} Excel txn${res.added===1?'':'s'} (${res.skipped} duplicates skipped)` : `No new txns found (${res.skipped} duplicates skipped)`)
            : res.msg
          );
        } else if (ext === 'pdf') {
          await importBankPDF(file);
        } else {
          const text = await file.text();
          const lines = String(text || '').split(/\r?\n/).filter(l => l.trim().length > 3);
          const rows = lines.map(parseCSVLine);
          const res = ingestTabularRows(rows, 'CSV Import');
          toast(res.ok
            ? (res.added > 0 ? `Imported ${res.added} new txn${res.added===1?'':'s'} (${res.skipped} duplicates skipped)` : `No new txns found (${res.skipped} duplicates skipped)`)
            : res.msg
          );
        }
      } catch (err) {
        toast('Import failed: ' + (err?.message || 'Unsupported format'));
      } finally {
        input.value = '';
      }
    }

    function exportMCBackup(){fullBackup()}
 function triggerMCImport(){fullRestore()}
 function importMCBackup(){fullRestore()}
function exportMCCSV() {
      const hdr = ['ID','Date','Amount','Type','Flow','Category','Subcategory','Merchant','Account','Status'];
      const escCsv = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [hdr.join(',')].concat(
        TXNS.map(t => [t.id, t.d, t.a, t.dc, t.ty, t.cat, t.sub, t.mer, t.acc, t.st].map(escCsv).join(','))
      );
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `MC_Pulse_Ledger_${todayIST()}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      toast(`Exported ${TXNS.length} transactions to CSV`);
    }

    const LS_IDEAL = 'mc_pulse_ideal_v1';
    const IDEAL_DEFAULTS = {
      mode: 'payoff', // 'payoff' (strict debt-clearance) | 'balanced' (50/30/20 standard)
salary:0,
      overrides: {}   // optional per-key ₹ overrides
    };
    function editHomeSalary() {
      const cur = Number(IDEAL_CFG.salary) || 0;
      const raw = prompt('Enter your monthly take-home salary (₹) for the Ideal Living Budget Tracker:', String(cur));
      if (raw === null) return;
      const n = Number(raw.replace(/[^0-9.]/g, ''));
      if (!isNaN(n) && n > 0) {
        IDEAL_CFG.salary = Math.round(n);
        lsSet(LS_IDEAL, IDEAL_CFG);
        toast(`Budget salary set to ${inr(IDEAL_CFG.salary)}`);
        render();
      } else {
        toast('Enter a positive salary');
      }
    }
    let IDEAL_CFG = Object.assign({}, IDEAL_DEFAULTS, lsGet(LS_IDEAL, {}) || {});
    function setIdealMode(mode) { IDEAL_CFG.mode = mode; lsSet(LS_IDEAL, IDEAL_CFG); render(); }
    function editIdealLimit(key, label, curVal) {
      const raw = prompt(`Set monthly ideal limit (₹) for ${label} (leave blank to reset to salary formula):`, String(curVal));
      if (raw === null) return;
      const t = raw.trim();
      if (!IDEAL_CFG.overrides) IDEAL_CFG.overrides = {};
      if (t === '') { delete IDEAL_CFG.overrides[key]; }
      else {
        const n = Number(t);
        if (!isNaN(n) && n >= 0) IDEAL_CFG.overrides[key] = Math.round(n);
      }
      lsSet(LS_IDEAL, IDEAL_CFG);
      toast(`Updated ideal budget for ${label}`);
      render();
    }

    function computeIdealCategories(salary, mode) {
      const sal = Math.max(0,Number(salary)||0);
      const isPayoff = mode !== 'balanced';
      // Percentages of take-home salary (scaled sensibly to Indian metro living)
      const defs = isPayoff ? [
        { key: 'rent',    lbl: 'Rent & Housing',      pct: 21.0, hint: 'Cap ≤22% while clearing loans', cats: new Set(['Rent & Housing']), filterCat: 'Rent & Housing', color: 'var(--chart-4)' },
        { key: 'grocery', lbl: 'Groceries',           pct: 8.5,  hint: 'Home cooking saves big vs delivery', cats: new Set(['Groceries']), filterCat: 'Groceries', color: 'var(--chart-2)' },
        { key: 'food',    lbl: 'Food & Dining Out',   pct: 7.5,  hint: 'Swiggy, Zomato, cafes & restaurants', cats: new Set(['Restaurants & Delivery']), filterCat: 'Restaurants & Delivery', color: 'var(--warning)' },
        { key: 'fuel',    lbl: 'Fuel & Travel',       pct: 6.5,  hint: 'Fuel, cab, metro & commute', cats: new Set(['Travel & Hotels','Transport & Fuel']), filterCat: 'Transport & Fuel', color: 'var(--chart-5)' },
        { key: 'bills',   lbl: 'Bills & Utilities',   pct: 6.5,  hint: 'Power, mobile, Wi-Fi, subscriptions', cats: new Set(['Electricity & Utilities','Mobile & Internet','Subscriptions & Software','Insurance']), filterCat: 'Electricity & Utilities', color: 'var(--chart-1)' },
        { key: 'shop',    lbl: 'Shopping & Clothing', pct: 4.5,  hint: 'Clothing, gadgets & wants', cats: new Set(['Shopping & Clothing','Electronics','Home & Personal Care']), filterCat: 'Shopping & Clothing', color: 'var(--chart-3)' },
        { key: 'other',   lbl: 'Entertainment & Misc',pct: 4.0,  hint: 'Movies, local merchant UPI & other', cats: null, filterCat: 'ALL', color: 'var(--muted-foreground)' },
      ] : [
        { key: 'rent',    lbl: 'Rent & Housing',      pct: 25.0, hint: '50/30/20 Needs · Ideal ≤25%', cats: new Set(['Rent & Housing']), filterCat: 'Rent & Housing', color: 'var(--chart-4)' },
        { key: 'grocery', lbl: 'Groceries',           pct: 10.0, hint: '50/30/20 Needs · Essential staples', cats: new Set(['Groceries']), filterCat: 'Groceries', color: 'var(--chart-2)' },
        { key: 'food',    lbl: 'Food & Dining Out',   pct: 10.0, hint: '50/30/20 Wants · Dining & delivery', cats: new Set(['Restaurants & Delivery']), filterCat: 'Restaurants & Delivery', color: 'var(--warning)' },
        { key: 'fuel',    lbl: 'Fuel & Travel',       pct: 8.0,  hint: '50/30/20 Needs/Wants · Commute & trips', cats: new Set(['Travel & Hotels','Transport & Fuel']), filterCat: 'Transport & Fuel', color: 'var(--chart-5)' },
        { key: 'bills',   lbl: 'Bills & Utilities',   pct: 7.0,  hint: '50/30/20 Needs · Fixed utilities', cats: new Set(['Electricity & Utilities','Mobile & Internet','Subscriptions & Software','Insurance']), filterCat: 'Electricity & Utilities', color: 'var(--chart-1)' },
        { key: 'shop',    lbl: 'Shopping & Clothing', pct: 10.0, hint: '50/30/20 Wants · Lifestyle upgrades', cats: new Set(['Shopping & Clothing','Electronics','Home & Personal Care']), filterCat: 'Shopping & Clothing', color: 'var(--chart-3)' },
        { key: 'other',   lbl: 'Entertainment & Misc',pct: 10.0, hint: '50/30/20 Wants · Fun & buffer', cats: null, filterCat: 'ALL', color: 'var(--muted-foreground)' },
      ];
      const ov = IDEAL_CFG.overrides || {};
      return defs.map(d => {
        const formulaAmt = Math.round((sal * d.pct / 100) / 100) * 100;
        const ideal = (ov[d.key] != null) ? ov[d.key] : formulaAmt;
        return { ...d, ideal, isCustom: ov[d.key] != null };
      });
    }

    function budgetPanelHTML(mk, inclP2P = S.inclP2P) {
const sal = Number(IDEAL_CFG.salary)||0;if(!sal)return '<section class="card"><h2>Monthly budget</h2><button class="btn" onclick="editHomeSalary()">Set take-home pay</button></section>';
      const mode = IDEAL_CFG.mode || 'payoff';
      const isBalanced = mode === 'balanced';
      const rows=spendingParts(monthlyIndex.get(mk)||[],inclP2P);
      const invRows = TXNS.filter(t => t.m === mk && t.ty === 'Investment or savings' && t.dc === 'Debit');
      const emiRows = TXNS.filter(t => t.m === mk && t.ty === 'Loan EMI' && t.dc === 'Debit');
      const invActual = invRows.reduce((s, t) => s + t.a, 0);
      const emiActual = emiRows.reduce((s, t) => s + t.a, 0);
      const cats = computeIdealCategories(sal, mode);

      // Assign each expense row to exactly one bucket
      const mapped = new Set();
      cats.forEach(c => { if (c.cats) c.cats.forEach(x => mapped.add(x)); });

      const NEEDS_KEYS = new Set(['rent', 'grocery', 'bills', 'fuel']);
      const WANTS_KEYS = new Set(['food', 'shop', 'other']);

      const items = cats.map(c => {
        const actual = rows.reduce((s, t) => {
          if (c.cats) return c.cats.has(t.cat) ? s + t.a : s;
          return !mapped.has(t.cat) ? s + t.a : s;
        }, 0);
        const diff = actual - c.ideal;
        const pillar = NEEDS_KEYS.has(c.key) ? 'needs' : 'wants';
        return { ...c, actual, diff, pillar };
      });

      const needsItems = items.filter(x => x.pillar === 'needs');
      const wantsItems = items.filter(x => x.pillar === 'wants');

      const needsActual = needsItems.reduce((s, x) => s + x.actual, 0);
      const needsIdeal  = needsItems.reduce((s, x) => s + x.ideal, 0);
      const wantsActual = wantsItems.reduce((s, x) => s + x.actual, 0);
      const wantsIdeal  = wantsItems.reduce((s, x) => s + x.ideal, 0);

      const totActual = needsActual + wantsActual;
      const totIdeal  = needsIdeal + wantsIdeal;
      const totDiff   = totActual - totIdeal;
      const isOver    = totDiff > 0;

      const activeEMI = getActiveEMILenders().reduce((s, l) => s + l.latestAmt, 0);
      const saveTarget = isBalanced ? Math.round(sal * 0.20) : Math.max(Math.round(sal * 0.15), Math.max(0, sal - activeEMI - totIdeal));
      const savePctUsed = saveTarget > 0 ? Math.min(100, (invActual / saveTarget) * 100) : 0;
      const saveGap = Math.max(0, saveTarget - invActual);

      // Recommended split of the 20% Savings & Investment bucket
      const invPrepay = Math.round(saveTarget * 0.40);
      const invSip    = Math.round(saveTarget * 0.40);
      const invEmerg  = Math.max(0, saveTarget - invPrepay - invSip);

      const renderRow = (it) => {
        const over = it.diff > 0;
        const pct = it.ideal > 0 ? (it.actual / it.ideal) * 100 : (it.actual > 0 ? 150 : 0);
        const barCol = over ? 'var(--error)' : 'var(--success, #16a34a)';
        return `<div class="iv-row ${over ? 'over' : 'under'}" onclick="go('transactions',{fTy:'Expense',fCat:'${esc(it.filterCat)}',q:''})">
          <div class="iv-top">
            <span class="iv-left">
              <span class="split-dot" style="background:${it.color}"></span>
              ${esc(it.lbl)}
              <span style="font-size:10px;color:var(--muted-foreground);font-weight:500">${it.pct.toFixed(1)}%${it.isCustom?'*':''}</span>
            </span>
            <span class="iv-right">
              <span><strong>${inr(it.actual,0)}</strong> <span style="color:var(--muted-foreground)">/ ${inr(it.ideal,0)}</span></span>
              <span class="iv-badge ${over ? 'bad' : 'good'}">${over ? `Over ${inr(it.diff,0)}` : `Left ${inr(Math.abs(it.diff),0)}`}</span>
              <button title="Customize ideal cap for ${esc(it.lbl)}" onclick="event.stopPropagation();editIdealLimit('${it.key}','${esc(it.lbl)}',${it.ideal})" style="border:1px solid var(--border);background:var(--card);border-radius:6px;padding:1px 6px;cursor:pointer;font-size:10px;color:var(--muted-foreground)">✎</button>
            </span>
          </div>
          <div class="iv-sub">${esc(it.hint)}</div>
          <div class="budget-track" style="margin-top:6px">
            <div class="budget-fill" style="width:${Math.min(100, pct).toFixed(1)}%;background:${barCol}"></div>
          </div>
        </div>`;
      };

      const needsPct = needsIdeal > 0 ? Math.min(100, (needsActual / needsIdeal) * 100) : 0;
      const wantsPct = wantsIdeal > 0 ? Math.min(100, (wantsActual / wantsIdeal) * 100) : 0;

      return `<section id="ideal-living-card" class="card card-lift stagger" style="--i:7;scroll-margin-top:76px">
        <div class="sh">
          <div class="sh-l">
            <h2>Ideal Living Budget · ${mShort(mk)}</h2>
            <div class="sh-sub">Based on <strong style="color:var(--primary);font-family:'JetBrains Mono',monospace">${inr(sal)}</strong>/mo take-home · ${periodMonth(mk)} · Net category spending</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <button class="sh-link" onclick="S.moveBgtOpen=!S.moveBgtOpen;render()">⇄ Move</button>
            <button class="sh-link" onclick="editHomeSalary()">Set Salary</button>
          </div>
        </div>

        <div class="iv-mode-row">
          <button class="pl-chip ${mode==='payoff'?'on':''}" onclick="setIdealMode('payoff')">EMI-First Plan</button>
          <button class="pl-chip ${mode==='balanced'?'on':''}" onclick="setIdealMode('balanced')">50 / 30 / 20 Rule</button>
          <span style="font-size:10.5px;color:var(--muted-foreground);margin-left:auto">${inclP2P ? 'Incl. P2P' : 'Excl. P2P'}</span>
        </div>

        ${S.moveBgtOpen ? `<div class="mb-panel">
          <div class="mb-row">
            <select id="mb-from" class="sel" style="flex:1">${items.map(c => `<option value="${c.key}">From: ${esc(c.lbl)} (${inr(c.ideal,0)})</option>`).join('')}</select>
            <span style="font-weight:700;color:var(--muted-foreground)">→</span>
            <select id="mb-to" class="sel" style="flex:1">${items.map((c, idx) => `<option value="${c.key}" ${idx===1?'selected':''}>To: ${esc(c.lbl)} (${inr(c.ideal,0)})</option>`).join('')}</select>
          </div>
          <div class="mb-row">
            <input id="mb-amt" class="inp tab" type="number" min="100" step="100" value="1000" placeholder="Amount ₹" style="flex:1;padding:6px 9px;font-size:12px" />
            <button class="btn-primary" style="padding:6px 12px;font-size:11.5px" onclick="applyBudgetMove()">Move ₹</button>
            <button class="btn" style="padding:6px 10px;font-size:11.5px" onclick="S.moveBgtOpen=false;render()">Cancel</button>
          </div>
        </div>` : ''}

        <!-- Clear 3-Pillar 50 / 30 / 20 Visual Overview -->
        <div class="bgt-pillars">
          <div class="bgt-p-card p-needs">
            <div class="bgt-p-top">
              <span class="bgt-p-tag">${isBalanced ? '50% NEEDS' : Math.round(needsIdeal/sal*100) + '% NEEDS'}</span>
              <span class="bgt-p-status ${needsActual > needsIdeal ? 'bad' : 'good'}">${needsActual > needsIdeal ? 'Over' : 'On Track'}</span>
            </div>
            <div class="bgt-p-val tab">${inr(needsActual,0)} <span>/ ${inr(needsIdeal,0)}</span></div>
            <div class="bgt-p-sub">Rent, Groceries, Bills &amp; Fuel</div>
            <div class="budget-track" style="margin-top:6px"><div class="budget-fill" style="width:${needsPct.toFixed(1)}%;background:${needsActual > needsIdeal ? 'var(--error)' : '#0ea5e9'}"></div></div>
          </div>

          <div class="bgt-p-card p-wants">
            <div class="bgt-p-top">
              <span class="bgt-p-tag">${isBalanced ? '30% WANTS' : Math.round(wantsIdeal/sal*100) + '% WANTS'}</span>
              <span class="bgt-p-status ${wantsActual > wantsIdeal ? 'bad' : 'good'}">${wantsActual > wantsIdeal ? 'Over' : 'On Track'}</span>
            </div>
            <div class="bgt-p-val tab">${inr(wantsActual,0)} <span>/ ${inr(wantsIdeal,0)}</span></div>
            <div class="bgt-p-sub">Dining Out, Shopping &amp; Fun</div>
            <div class="budget-track" style="margin-top:6px"><div class="budget-fill" style="width:${wantsPct.toFixed(1)}%;background:${wantsActual > wantsIdeal ? 'var(--error)' : '#f59e0b'}"></div></div>
          </div>

          <div class="bgt-p-card p-save" onclick="go('transactions',{fTy:'Investment or savings',fCat:'ALL',q:''})" style="cursor:pointer">
            <div class="bgt-p-top">
              <span class="bgt-p-tag">${isBalanced ? '20% INVEST & SAVE' : 'INVEST & PREPAY'}</span>
              <span class="bgt-p-status ${saveGap === 0 ? 'good' : 'warn'}">${saveGap === 0 ? 'Goal Hit' : `Gap ${inr(saveGap,0)}`}</span>
            </div>
            <div class="bgt-p-val tab">${inr(invActual,0)} <span>/ ${inr(saveTarget,0)}</span></div>
            <div class="bgt-p-sub">SIPs, Emergency &amp; Debt Prepay</div>
            <div class="budget-track" style="margin-top:6px"><div class="budget-fill" style="width:${savePctUsed.toFixed(1)}%;background:#10b981"></div></div>
          </div>
        </div>

        <!-- Actionable "Where Should I Invest?" Guide -->
        <div class="bgt-invest-box">
          <div class="bgt-inv-head">
            <div>
              <strong>Where to put your ${isBalanced ? '20% Savings & Investments' : 'Monthly Wealth & Debt Prepay'} (${inr(saveTarget,0)}/mo)</strong>
              <div style="font-size:11px;color:var(--muted-foreground);margin-top:2px">Invested so far in ${mShort(mk)}: <strong style="color:#0d9488">${inr(invActual,0)}</strong>${saveGap > 0 ? ` · ${inr(saveGap,0)} left to hit target` : ' · Target achieved'}</div>
            </div>
            <button class="sh-link" onclick="go('transactions',{fTy:'Investment or savings',fCat:'ALL',q:''})">My SIPs →</button>
          </div>
          <div class="bgt-inv-grid">
            <div class="bgt-inv-tile">
              <div class="bgt-inv-k">1. High-APR Loan Prepay (40%)</div>
              <div class="bgt-inv-v tab" style="color:var(--error)">${inr(invPrepay,0)}/mo</div>
              <div class="bgt-inv-d">Target your highest-interest loan first — guaranteed interest saved beats most market returns.</div>
            </div>
            <div class="bgt-inv-tile">
              <div class="bgt-inv-k">2. Equity Index / Flexi-Cap SIP (40%)</div>
              <div class="bgt-inv-v tab" style="color:#0d9488">${inr(invSip,0)}/mo</div>
              <div class="bgt-inv-d">Auto-SIP via <strong>mutual_fund</strong> into Nifty 50 Index + Flexi-Cap for long-term compounding.</div>
            </div>
            <div class="bgt-inv-tile">
              <div class="bgt-inv-k">3. Emergency Fund Buffer (20%)</div>
              <div class="bgt-inv-v tab" style="color:#0284c7">${inr(invEmerg,0)}/mo</div>
              <div class="bgt-inv-d">Keep in a <strong>Liquid Fund / Sweep FD</strong> until you hold 3–6 months of essentials.</div>
            </div>
          </div>
        </div>

        <!-- Grouped Category Breakdown -->
        <div class="bgt-group-hd">
          <span>1 · ${isBalanced ? '50% Needs (Essentials)' : 'Essential Living Needs'}</span>
          <strong class="tab">${inr(needsActual,0)} / ${inr(needsIdeal,0)}</strong>
        </div>
        <div class="budget-list">
          ${needsItems.map(renderRow).join('')}
        </div>

        <div class="bgt-group-hd" style="margin-top:14px">
          <span>2 · ${isBalanced ? '30% Wants (Lifestyle)' : 'Lifestyle & Discretionary Wants'}</span>
          <strong class="tab">${inr(wantsActual,0)} / ${inr(wantsIdeal,0)}</strong>
        </div>
        <div class="budget-list">
          ${wantsItems.map(renderRow).join('')}
        </div>

        <div class="bgt-group-hd" style="margin-top:14px">
          <span>3 · ${isBalanced ? '20% Savings, SIPs & Debt' : 'Investments & Fixed Loan EMIs'}</span>
          <strong class="tab">${inr(invActual,0)} invested · ${inr(activeEMI,0)} EMIs</strong>
        </div>
        <div class="iv-ref-grid" style="margin-top:6px">
          <div class="iv-ref-card" onclick="go('transactions',{fTy:'Investment or savings',fCat:'ALL',q:''})" style="cursor:pointer">
            <div style="font-size:10.5px;color:var(--muted-foreground);font-weight:600">Investments &amp; SIPs (${mShort(mk)})</div>
            <div style="font-size:14px;font-weight:800;font-family:'JetBrains Mono',monospace;color:#0d9488;margin-top:2px">${inr(invActual,0)} <span style="font-size:11px;font-weight:600;color:var(--muted-foreground)">/ ${inr(saveTarget,0)}</span></div>
            <div style="font-size:10px;color:var(--muted-foreground)">${invRows.length} SIP / investment txn${invRows.length===1?'':'s'} logged</div>
          </div>
          <div class="iv-ref-card" onclick="go('transactions',{fTy:'Loan EMI',fCat:'ALL',q:''})" style="cursor:pointer">
            <div style="font-size:10.5px;color:var(--muted-foreground);font-weight:600">Fixed Loan EMIs</div>
            <div style="font-size:14px;font-weight:800;font-family:'JetBrains Mono',monospace;color:var(--error);margin-top:2px">${inr(activeEMI,0)}/mo</div>
            <div style="font-size:10px;color:var(--muted-foreground)">${(activeEMI/sal*100).toFixed(1)}% of salary</div>
          </div>
          <div class="iv-ref-card">
            <div style="font-size:10.5px;color:var(--muted-foreground);font-weight:600">Total Living vs Cap</div>
            <div style="font-size:14px;font-weight:800;font-family:'JetBrains Mono',monospace;color:${isOver?'var(--error)':'var(--success,#16a34a)'};margin-top:2px">${inr(totActual,0)} <span style="font-size:11px;font-weight:600;color:var(--muted-foreground)">/ ${inr(totIdeal,0)}</span></div>
            <div style="font-size:10px;color:var(--muted-foreground)">${isOver ? `Over cap by ${inr(totDiff,0)}` : `Under cap by ${inr(Math.abs(totDiff),0)}`}</div>
          </div>
        </div>
      </section>`;
    }

    // ---- Dedicated Loan EMI Tracker (100% from real TXNS + optional user payoff meta) ----
    
const LOAN_DOCS={},CLOSED_LOANS_NOTE='No closed loans recorded',LOAN_ANCHORS=[];

    function computeLiveLoanState(ln) {
      const extras = (FIN18.extraPayments && Array.isArray(FIN18.extraPayments[ln.key])) ? FIN18.extraPayments[ln.key] : [];
      const extraSum = extras.reduce((s, e) => s + (Number(e.amt) || 0), 0);
      let bal = ln.anchorBal;
      let syncedPrincipalDrop = 0;
      let nextPrincipalDrop = ln.emi > 0 ? Math.max(0, Math.round(ln.emi - (bal * (ln.apr / 100) / 12))) : 0;

      // Auto-reduce from any EMI rows synced strictly AFTER anchorDate
      if (ln.kind === 'emi' && typeof TX !== 'undefined' && Array.isArray(TX)) {
        const postTxns = TX
          .filter(t => t.dc === 0 && t.ty === 'Loan EMI' && t.mer === ln.key && t.date > ln.anchorDate)
          .sort((a, b) => a.date.localeCompare(b.date));
        for (const t of postTxns) {
          const interestPortion = ln.apr > 0 ? (bal * (ln.apr / 100) / 12) : 0;
          const prinDrop = Math.max(0, Math.min(bal, t.amt - interestPortion));
          bal = Math.max(0, bal - prinDrop);
          syncedPrincipalDrop += prinDrop;
        }
      }
      bal = Math.max(0, Math.round(bal - extraSum));
      const paidAmt = Math.max(0, ln.principal - bal);
      const pctPaid = ln.principal > 0 ? Math.min(100, Math.max(0, (paidAmt / ln.principal) * 100)) : 0;
      nextPrincipalDrop = ln.emi > 0 ? Math.max(0, Math.round(ln.emi - (bal * (ln.apr / 100) / 12))) : 0;
      return { ...ln, liveBal: bal, extraSum, extraCount: extras.length, syncedPrincipalDrop: Math.round(syncedPrincipalDrop), paidAmt: Math.round(paidAmt), pctPaid, nextPrincipalDrop };
    }

    function loansHubHTML() {
      const sub = FIN18.loanSub || 'emi';
      const states = managed()?pulseData.loans.map(l=>computeLiveLoanState({label:l.name,key:l.id,acct4:"",kind:l.kind==="secured"?"secured":"emi",anchorDate:l.balanceDate||"",baseline:!!l.originalPrincipal,apr:l.rate,principal:(l.originalPrincipal||l.principal)/100,anchorBal:l.principal/100,emi:l.emi/100,status:l.principal?"Active":"Closed",endLbl:"See schedule"})):LOAN_ANCHORS.map(computeLiveLoanState);
      const emiLoans = states.filter(l => l.liveBal && l.kind === 'emi');
      const secLoans = states.filter(l => l.kind === 'secured' && l.liveBal);
      const totEmiBal = emiLoans.reduce((s, l) => s + l.liveBal, 0);
      const totSecBal = secLoans.reduce((s, l) => s + l.liveBal, 0);
      const totPresent = totEmiBal + totSecBal;
      const totOrig = states.reduce((s, l) => s + Math.max(l.principal, l.liveBal), 0);
      const totCleared = Math.max(0, totOrig - totPresent);
      const overallPct = totOrig > 0 ? Math.min(100, (totCleared / totOrig) * 100) : 0;
      const totExtra = states.reduce((s, l) => s + l.extraSum, 0);

      const closed=states.filter(l=>!l.liveBal);

      const cardHTML = (l) => `<div class="fin-tile" style="padding:12px 13px;border-radius:14px;background:var(--card);border:1px solid var(--border);display:flex;flex-direction:column;gap:7px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
          <div>
            <div style="font-size:13px;font-weight:700;color:var(--foreground)">${esc(l.label)} <span style="font-family:'JetBrains Mono',monospace;font-size:10.5px;color:var(--muted-foreground)">${l.acct4?'•••• '+esc(l.acct4):''}</span></div>
            <div style="font-size:10.5px;color:var(--muted-foreground);margin-top:1px">${l.apr > 0 ? `${l.apr}% APR` : 'No-Cost / 0% APR'} · ${l.kind==='secured' ? `Due ${l.endLbl}` : `Ends ${l.endLbl}`} · <span style="color:#059669;font-weight:600">${l.status}</span></div>
          </div>
          <div style="text-align:right">
            <div style="font-size:10px;color:var(--muted-foreground);text-transform:uppercase;letter-spacing:.04em">Present Left</div>
            <div class="tab" style="font-size:15.5px;font-weight:800;color:${l.liveBal===0?'#059669':'var(--foreground)'}">${inr(l.liveBal, 0)}</div>
          </div>
        </div>
        <div class="budget-track" style="height:7px"><div class="budget-fill" style="width:${l.pctPaid.toFixed(1)}%;background:${l.kind==='secured'?'#f59e0b':'#0d9488'}"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--muted-foreground);flex-wrap:wrap;gap:4px">
          <span>Orig: <strong class="tab">${managed()&&!l.baseline?'Unknown':inr(l.principal,0)}</strong> · Cleared: <strong class="tab" style="color:#059669">${managed()&&!l.baseline?'—':l.pctPaid.toFixed(0)+'%'}</strong></span>
          <span>${l.kind==='emi' ? `Next EMI drops ~<strong class="tab" style="color:var(--foreground)">${inr(l.nextPrincipalDrop,0)}</strong> principal` : (l.collateral > 0 ? `Collateral: <strong class="tab">${inr(l.collateral,0)}</strong>` : 'Secured loan')}</span>
        </div>
        ${(l.extraSum > 0 || l.syncedPrincipalDrop > 0) ? `<div style="font-size:10.5px;color:#059669;background:rgba(16,185,129,.08);padding:4px 8px;border-radius:8px">Live reduction applied: ${l.syncedPrincipalDrop>0?`-${inr(l.syncedPrincipalDrop,0)} synced EMI `:''}${l.extraSum>0?`-${inr(l.extraSum,0)} extra paid`:''}</div>` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:2px">
          <button onclick="logExtraLoanPayment('${esc(l.key)}','${esc(l.label)}')" class="fin-chip on" style="font-size:11px;padding:4px 10px;cursor:pointer">+ Extra Payment</button>
          ${l.extraCount > 0 ? `<button onclick="clearExtraLoanPayments('${esc(l.key)}','${esc(l.label)}')" class="fin-chip" style="font-size:10.5px;padding:4px 8px;cursor:pointer">Reset Extras</button>` : `<span style="font-size:10px;color:var(--muted-foreground)">${l.anchorDate?'Balance as of '+esc(l.anchorDate):'Recorded balance'}</span>`}
        </div>
      </div>`;

      return `<section class="card card-lift stagger" style="--i:1">
        <div class="sh">
          <div class="sh-l">
            <h2>Live Loan Tracker</h2>
            <div class="sh-sub">Linked payments update the remaining principal</div>
          </div>
          <span class="iv-badge good">${states.length} loans</span>
        </div>
        <div class="fin-grid-3" style="margin-bottom:10px">
          <div class="fin-tile">
            <div class="fin-k">Total Present Debt</div>
            <div class="fin-v tab" style="color:var(--error)">${inr(totPresent, 0)}</div>
            <div class="fin-s">${managed()&&states.some(l=>!l.baseline)?'Original balances needed':'Cleared '+inr(totCleared,0)+' ('+overallPct.toFixed(1)+'%)'}</div>
          </div>
          <div class="fin-tile">
            <div class="fin-k">Monthly EMI Loans (${emiLoans.length})</div>
            <div class="fin-v tab" style="color:var(--foreground)">${inr(totEmiBal, 0)}</div>
            <div class="fin-s">Active auto-reducing EMIs</div>
          </div>
          <div class="fin-tile">
            <div class="fin-k">Gold &amp; LAMF (${secLoans.length})</div>
            <div class="fin-v tab" style="color:#b45309">${inr(totSecBal, 0)}</div>
            <div class="fin-s">Secured balances</div>
          </div>
        </div>
        <div class="budget-track" style="height:8px;margin-bottom:10px"><div class="budget-fill" style="width:${overallPct.toFixed(1)}%;background:linear-gradient(90deg,#0d9488,#10b981)"></div></div>
        ${totExtra > 0 ? `<div style="font-size:11px;color:#059669;margin-bottom:8px;font-weight:600">Extra principal logged in tracker: -${inr(totExtra,0)}</div>` : ''}

        <div class="subtab-bar" role="tablist" style="margin:6px 0 12px">
          <button class="subtab-btn ${sub==='emi'?'on':''}" onclick="setLoanSub('emi')">Monthly EMIs (${emiLoans.length})</button>
          <button class="subtab-btn ${sub==='secured'?'on':''}" onclick="setLoanSub('secured')">Gold &amp; LAMF (${secLoans.length})</button>
          <button class="subtab-btn ${sub==='closed'?'on':''}" onclick="setLoanSub('closed')">Closed &amp; NOCs</button>
        </div>
        ${sub === 'emi' ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">${emiLoans.map(cardHTML).join('')}</div>` : ''}
        ${sub === 'secured' ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">${secLoans.map(cardHTML).join('')}</div>` : ''}
        ${sub === 'closed' ? `<div class="fin-list">
${closed.map(cardHTML).join('')||'No closed loans recorded.'}

        </div>` : ''}
        <div style="display:flex;justify-content:flex-end;margin-top:12px">
          <button onclick="setCardsSub('vault')" class="fin-chip on" style="padding:6px 12px;font-size:11.5px;cursor:pointer">Next: Snowball &amp; NOC Vault →</button>
        </div>
      </section>`;
    }

    function emiTrackerHTML() {
      const lenders = getActiveEMILenders();
      const meta = getLoanMeta();
      const runRate = lenders.reduce((s, l) => s + l.latestAmt, 0);
      const maxAmt = lenders[0]?.latestAmt || 1;
      const totBalEntered = lenders.reduce((s, l) => {
        const doc = LOAN_DOCS[l.mer] || {};
        const u = meta[l.mer];
        const b = (u && u.bal != null) ? u.bal : (doc.balDoc ?? 0);
        return s + b;
      }, 0);

      // Upcoming known EMI free-up milestones
      const freeUps = lenders
        .map(l => {
          const doc = LOAN_DOCS[l.mer] || {};
          const u = meta[l.mer];
          const ml = (u && u.mos != null) ? u.mos : doc.monthsLeft;
          const endLbl = (u && u.mos != null) ? payoffLabel(u.mos) : doc.endShort;
          return (ml != null && ml > 0 && endLbl) ? { mer: l.mer.split(' ')[0], amt: l.latestAmt, ml, endLbl } : null;
        })
        .filter(Boolean)
        .sort((a, b) => a.ml - b.ml);

      return `<section class="card card-lift stagger" style="--i:8">
        <div class="sh">
          <div class="sh-l">
            <h2>Active Loans &amp; EMIs (${lenders.length})</h2>
            <div class="sh-sub">Monthly run-rate: <strong style="color:var(--error);font-family:'JetBrains Mono',monospace">${inr(runRate, 2)}/mo</strong>${totBalEntered > 0 ? ` · Known bal: <strong>${inr(totBalEntered)}</strong>` : ''}</div>
          </div>
          <div style="display:flex;gap:10px;align-items:center">
            <button class="sh-link" onclick="openLoanModal()">Set Payoff</button>
            <button class="sh-link" onclick="go('transactions',{fTy:'Loan EMI',fCat:'ALL',q:''})">All →</button>
          </div>
        </div>
        ${freeUps.length ? `<div class="emi-freeup-strip">
          <span style="font-weight:700;color:var(--success,#16a34a)">EMI relief timeline:</span>
          ${freeUps.map(f => `<span class="emi-freeup-pill">${esc(f.endLbl)}: +${inr(f.amt,0)}/mo (${esc(f.mer)})</span>`).join('')}
        </div>` : ''}
        <div class="emi-list">
          ${lenders.map(l => {
            const doc = LOAN_DOCS[l.mer] || {};
            const m = meta[l.mer];
            const mosLeft = (m?.mos != null) ? m.mos : (doc.monthsLeft ?? null);
            const balVal = (m?.bal != null) ? m.bal : (doc.balDoc ?? null);
            const pf = (m?.mos != null) ? payoffLabel(m.mos) : (doc.endDate || null);
            const tenure = doc.tenure || null;
            const paid = doc.paidDoc != null ? doc.paidDoc : l.count;
            const progPct = (tenure && mosLeft != null) ? Math.max(0, Math.min(100, ((tenure - mosLeft) / tenure) * 100)) : null;
            const dispName = doc.brand || l.mer;
            const statusCls = doc.status || 'warn';
            const statusLbl = (m?.mos != null || m?.bal != null) ? 'User Updated' : (doc.statusLbl || 'Unverified');

            return `<div class="emi-item" onclick="go('transactions',{fTy:'Loan EMI',q:'${esc(l.mer.split(' ')[0])}',fCat:'ALL'})">
              <div>
                <div class="emi-title-row">
                  <span class="emi-name">${esc(dispName)}</span>
                  ${doc.acct4 ? `<span class="loan-badge">XX${esc(doc.acct4)}</span>` : ''}
                  ${doc.type ? `<span class="loan-badge type">${esc(doc.type)}</span>` : ''}
                  ${doc.rate ? `<span class="loan-badge rate">${esc(doc.rate)}</span>` : ''}
                  <span class="loan-badge ${statusCls === 'verified' ? 'verified' : 'warn'}">${esc(statusLbl)}</span>
                </div>
              </div>
              <div class="emi-amt">${inr(l.latestAmt, 2)}</div>
              <div class="emi-sub">Last paid ${esc(l.latestDate)} · Paid ${inr(l.totalPaid)}${doc.principal ? ` · Loan ${inr(doc.principal)}` : ''}</div>
              <div class="emi-cnt">${tenure ? `${paid}/${tenure} paid` : `${l.count} debit${l.count===1?'':'s'}`}</div>
              ${progPct != null
                ? `<div class="emi-prog-track" title="${progPct.toFixed(0)}% complete"><div class="emi-prog-fill" style="width:${progPct.toFixed(1)}%"></div></div>`
                : `<div class="emi-bar"><div class="emi-bar-fill" style="width:${Math.max(4, l.latestAmt/maxAmt*100).toFixed(1)}%"></div></div>`}
              <div class="emi-meta-row">
                <span>${balVal != null ? `Bal: <strong style="color:var(--foreground)">${inr(balVal)}</strong>` : (doc.revolving ? 'Bal: Revolving (encrypted PDF)' : 'Bal: Unknown')}</span>
                <span class="emi-payoff">${
                  mosLeft != null
                    ? `${mosLeft} mo left${pf ? ` · Ends ${pf}` : ''}`
                    : (doc.revolving ? 'Revolving · No fixed end' : 'Months left: Unknown')
                }</span>
              </div>
              ${doc.note ? `<div class="emi-doc-note">${esc(doc.note)}</div>` : ''}
            </div>`;
          }).join('')}
        </div>

      </section>`;
    }

    // ---- 1-Tap Quick Log (opens Add Entry pre-filled for fast mobile logging) ----
    function quickLog(ty, cat, sub) {
      openAdd();
      modalCtx.ty = ty;
      document.querySelectorAll('#m-type-grid button').forEach(b => b.classList.toggle('active', b.dataset.ty === ty));
      populateCatSelect(ty);
      const catEl = document.getElementById('m-cat');
      if (catEl && Array.from(catEl.options).some(o => o.value === cat)) {
        catEl.value = cat;
      }
      const subEl = document.getElementById('m-sub');
      if (subEl && sub) subEl.value = sub;
      const amtEl = document.getElementById('m-amt');
      if (amtEl) setTimeout(() => amtEl.focus(), 60);
    }

    // ---- SmartDuke-Inspired UX: Instant 1-Line Spend, Bank After Bills, Move Budget, Quick-Fund Goals ----
    function instantSpendBarHTML() {
      return `<form class="inst-bar stagger" style="--i:0" onsubmit="event.preventDefault();submitInstantSpend();">
        <input id="inst-inp" class="inst-inp" type="text" autocomplete="off" placeholder="⚡ Quick log · merchant and amount" />
        <button type="submit" class="inst-btn">+ Log</button>
      </form>`;
    }

    function submitInstantSpend() {
      const inp = document.getElementById('inst-inp');
      const raw = (inp?.value || '').trim();
      if (!raw) return;
      const isPlus = raw.startsWith('+');
      const mAmt = raw.match(/(?:rs\.?|inr|₹)?\s*(\d+(?:,\d+)*(?:\.\d{1,2})?)/i);
      if (!mAmt) { toast('Include an amount — e.g. "swiggy 350" or "fuel 500"'); return; }
      const amt = parseFloat(mAmt[1].replace(/,/g, ''));
      if (!Number.isFinite(amt) || amt <= 0) return;

      const label = raw.replace(mAmt[0], '').replace(/^[+\-\s]+|[+\-\s]+$/g, '').trim() || (isPlus ? 'Quick Credit' : 'Quick Spend');
      const low = label.toLowerCase();
      let ty = isPlus ? 'Income' : 'Expense';
      let cat = isPlus ? 'Other Income' : 'Local Merchants (UPI)';
      if (!isPlus) {
        if (/swiggy|zomato|food|lunch|dinner|breakfast|coffee|chai|tea|snack|biryani|cafe|pizza|burger/i.test(low)) cat = 'Restaurants & Delivery';
        else if (/zepto|blinkit|instamart|groc|milk|veg|fruit|dmart|mart|super/i.test(low)) cat = 'Groceries';
        else if (/fuel|petrol|diesel|uber|ola|rapido|auto|metro|cab|bus|train|travel/i.test(low)) cat = 'Transport & Fuel';
        else if (/shop|amazon|flipkart|myntra|cloth|shoe|shirt|mall|zudio/i.test(low)) cat = 'Shopping & Clothing';
        else if (/bill|airtel|jio|wifi|power|electric|rent|gas|water|recharge/i.test(low)) cat = 'Electricity & Utilities';
        else if (/emi|loan|bajaj|hdb|LoanA|moneyview/i.test(low)) { ty = 'Loan EMI'; cat = 'Loan & EMI'; }
        else if (/sip|invest|mf|stock|gold/i.test(low)) { ty = 'Investment or savings'; cat = 'Investments'; }
      } else if (/refund|cashback|return/i.test(low)) {
        ty = 'Refund or reversal'; cat = 'Refunds';
      }

      const dt = S.period === 'DAY' ? S.day : todayIST();
      const mer = label.charAt(0).toUpperCase() + label.slice(1);
      const entry = {
        id: 'MAN-' + Date.now().toString(36).toUpperCase(),
        d: dt, a: Math.round(amt * 100) / 100,
        dc: (ty === 'Income' || ty === 'Refund or reversal') ? 'Credit' : 'Debit',
        ty, cat, sub: cat, mer, desc: '1-line quick log',
        acc: 'Cash', met: 'UPI', ref: '', st: 'Manual'
      };
      {entry.acc=pulseData.accounts[0]?.[1]||'Cash';if(pulseData.accounts.length>1){openAdd();quickFillEntry(ty,entry.a,cat,mer);return}return writePulse(entry)}
 manualTxns.unshift(entry);
      lsSet(LS_MANUAL, manualTxns);
      rebuildTxns();
      if (inp) inp.value = '';
      toast(`Logged ${inr(entry.a, 0)} · ${mer} (${cat})`);
      render();
    }

    function bankAfterBillsHTML() {
      const bank = managed() ? pulseData.net : isUserMode() ? getImportedTotals().net : (Number(R.bank?.closing) || 0);
      const allUnpaid = getUpcomingDues().filter(d => !isDuePaid(d) && typeof d.amt === 'number');
      const isUnver = d => (d.name + ' ' + d.note).toLowerCase().includes('unverified');
      const activeUnpaid = S.exclUnverBills ? allUnpaid.filter(d => !isUnver(d)) : allUnpaid;
      const billsTot = activeUnpaid.reduce((s, d) => s + d.amt, 0);
      const after = bank - billsTot;
      const unverCnt = allUnpaid.filter(isUnver).length;
      const pctCovered = billsTot > 0 ? Math.min(100, Math.round((bank / billsTot) * 100)) : 100;

      return `<section class="card card-lift stagger" style="--i:5">
        <div class="sh">
          <div class="sh-l">
            <h2>Bank After Upcoming Bills</h2>
<div class="sh-sub">Tracked balance less ${activeUnpaid.length} upcoming bills and EMIs</div>
          </div>
          ${unverCnt > 0 ? `<button class="pl-chip ${S.exclUnverBills?'on':''}" onclick="S.exclUnverBills=!S.exclUnverBills;render()">${S.exclUnverBills ? 'Excl. unverified HDFC' : 'Incl. unverified HDFC'}</button>` : ''}
        </div>
        <div class="bab-eq">
          <div class="bab-item"><span class="muted">Tracked balance</span><strong class="tab">${inr(bank, 0)}</strong></div>
          <span class="bab-op">−</span>
          <div class="bab-item"><span class="muted">Unpaid Dues</span><strong class="tab" style="color:var(--warning)">${inr(billsTot, 0)}</strong></div>
          <span class="bab-op">=</span>
          <div class="bab-item bab-res ${after >= 0 ? 'good' : 'bad'}">
            <span class="muted">${after >= 0 ? 'Safe Leftover' : 'Cash Needed'}</span>
            <strong class="tab">${after >= 0 ? inr(after, 0) : '-' + inr(Math.abs(after), 0)}</strong>
          </div>
        </div>
        <div class="safe-track" style="margin-top:9px"><div class="safe-fill ${after >= 0 ? 'good' : 'bad'}" style="width:${pctCovered}%"></div></div>
        <div class="muted" style="font-size:11px;margin-top:5px">${after >= 0
          ? `Current bank balance covers 100% of upcoming dues with ${inr(after, 0)} buffer.`
          : `Current balance covers ${pctCovered}% of upcoming dues — keep ${inr(Math.abs(after), 0)} ready (e.g. from Dec salary) before 2nd–5th Jan.`}</div>
      </section>`;
    }

    function applyBudgetMove() {
      const fromKey = document.getElementById('mb-from')?.value;
      const toKey = document.getElementById('mb-to')?.value;
      const amt = Math.round(Number(document.getElementById('mb-amt')?.value || 0));
      if (!fromKey || !toKey || fromKey === toKey) { toast('Pick two different categories'); return; }
      if (!Number.isFinite(amt) || amt <= 0) { toast('Enter a valid ₹ amount'); return; }
      const sal = Number(IDEAL_CFG.salary) || 0;
      const mode = IDEAL_CFG.mode || 'payoff';
      const cats = computeIdealCategories(sal, mode);
      const fromCat = cats.find(c => c.key === fromKey);
      const toCat = cats.find(c => c.key === toKey);
      if (!fromCat || !toCat) return;
      const shift = Math.min(amt, fromCat.ideal);
      if (shift <= 0) { toast(`${fromCat.label} has ₹0 left to move`); return; }
      IDEAL_CFG.overrides = IDEAL_CFG.overrides || {};
      IDEAL_CFG.overrides[fromKey] = Math.max(0, fromCat.ideal - shift);
      IDEAL_CFG.overrides[toKey] = toCat.ideal + shift;
      lsSet(LS_IDEAL, IDEAL_CFG);
      S.moveBgtOpen = false;
      toast(`Moved ${inr(shift, 0)} from ${fromCat.label} → ${toCat.label}`);
      render();
    }

    const LS_GOALS = 'mc_pulse_goals_v1';
    function getGoals() { return lsGet(LS_GOALS,[]);

    }
    function fundGoal(id, delta) {
      const list = getGoals();
      const g = list.find(x => x.id === id);
      if (!g) return;
      g.saved = Math.max(0, Math.round((Number(g.saved) || 0) + delta));
      lsSet(LS_GOALS, list);
      toast(`${delta >= 0 ? 'Added' : 'Removed'} ${inr(Math.abs(delta), 0)} ${delta >= 0 ? 'to' : 'from'} ${g.name}`);
      render();
    }
    function addCustomGoal() {
      const name = prompt('Goal name (e.g., Goa Trip, MacBook, Bike):');
      if (!name || !name.trim()) return;
      const target = Number((prompt('Target amount (₹):', '') || '').replace(/[^0-9.]/g, ''));
      if (!Number.isFinite(target) || target < 1000) { toast('Enter a target of at least ₹1,000'); return; }
      const list = getGoals();
      list.push({ id: 'g_' + Date.now().toString(36), name: name.trim(), target: Math.round(target), saved: 0, icon: '🎯' });
      lsSet(LS_GOALS, list);
      toast(`Goal "${name.trim()}" added`);
      render();
    }
    function savingsGoalsHTML(posInv) {
      const goals = getGoals();
      const totSaved = goals.reduce((s, g) => s + (Number(g.saved) || 0), 0);
      const totTarget = goals.reduce((s, g) => s + (Number(g.target) || 0), 0);
      return `<section class="card card-lift stagger" style="--i:1;margin-bottom:14px">
        <div class="sh">
          <div class="sh-l">
            <h2>Savings Goals · Quick Fund</h2>
            <div class="sh-sub">Saved <strong class="tab pos">${inr(totSaved, 0)}</strong> of ${inr(totTarget, 0)} across ${goals.length} goals · Tap +₹1k / +₹5k as you set money aside</div>
          </div>
          <button class="sh-link" onclick="addCustomGoal()">+ New Goal</button>
        </div>
        <div class="gl-grid">
          ${goals.map(g => {
            const pct = Math.min(100, Math.round(((g.saved || 0) / Math.max(1, g.target)) * 100));
            const left = Math.max(0, g.target - (g.saved || 0));
            const etaMo = (left > 0 && posInv > 500) ? Math.ceil(left / posInv) : null;
            return `<div class="gl-card">
              <div class="gl-top">
                <div class="fw6" style="font-size:13px">${g.icon || '🎯'} ${esc(g.name)}</div>
                <span class="badge ${pct>=100?'ok':'b-neu'}">${pct}%</span>
              </div>
              <div class="gl-amt tab"><strong>${inr(g.saved || 0, 0)}</strong> <span class="muted">/ ${inr(g.target, 0)}</span></div>
              <div class="safe-track" style="margin:6px 0"><div class="safe-fill ${pct>=100?'good':'warn'}" style="width:${pct}%"></div></div>
              <div class="gl-foot">
                <span class="muted" style="font-size:10.5px">${left === 0 ? 'Goal reached ✓' : `${inr(left, 0)} left${etaMo ? ` · ~${etaMo} mo` : ''}`}</span>
                <div class="gl-btns">
                  <button class="gl-btn" onclick="fundGoal('${g.id}', 1000)">+₹1k</button>
                  <button class="gl-btn" onclick="fundGoal('${g.id}', 5000)">+₹5k</button>
                  ${g.saved >= 1000 ? `<button class="gl-btn muted" onclick="fundGoal('${g.id}', -1000)" title="Undo ₹1,000">−1k</button>` : ''}
                </div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </section>`;
    }

    function quickLogStripHTML() {
      const chips = [
        ['Expense', 'Restaurants & Delivery', 'Food', '🍱 Food'],
        ['Expense', 'Groceries', 'Groceries', '🛒 Grocery'],
        ['Expense', 'Transport & Fuel', 'Fuel', '⛽ Fuel'],
        ['Expense', 'Shopping & Clothing', 'Shopping', '🛍️ Shop'],
        ['Expense', 'Electricity & Utilities', 'Bills', '⚡ Bills'],
        ['Income', 'Salary', 'Income', '💰 Income'],
      ];
      return `<div class="qlog-strip stagger" style="--i:1" aria-label="Quick add transaction">
        <span class="qlog-lbl">Quick +</span>
        ${chips.map(([ty, cat, sub, lbl]) =>
          `<button class="qlog-chip" onclick="quickLog('${ty}','${esc(cat)}','${esc(sub)}')">${lbl}</button>`
        ).join('')}
      </div>`;
    }

    // Upcoming items come from the current ledger.
    // ---- Phase 2 Helpers: SMS Parser, Payday Checklist, Net Worth / EF, Spend Nudge ----
    function parseAndFillSMS(silent) {
      const raw = (document.getElementById('m-sms')?.value || '').trim();
      if (!raw) { if (!silent) toast('Paste a bank or UPI SMS first'); return; }
      const amtM = raw.match(/(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i)
        || raw.match(/(?:debited|credited|paid|sent|spent|received)[^\d]{0,16}([\d,]+(?:\.\d{1,2})?)/i);
      if (!amtM) { if (!silent) toast('Could not find ₹ amount in SMS'); return; }
      const amt = parseFloat(amtM[1].replace(/,/g, ''));
      if (!Number.isFinite(amt) || amt <= 0) return;

      const low = raw.toLowerCase();
      const isCredit = /(credited|received|deposited|refund|cashback)/i.test(low) && !/debited/i.test(low);
      let ty = isCredit ? 'Income' : 'Expense';
      if (/emi|nach|bajaj|hdb|personal_loan|moneyview|aditya birla|LoanA/i.test(low) && !isCredit) ty = 'Loan EMI';
      else if (/sip|mutual_fund|mutual fund|groww|zerodha/i.test(low) && !isCredit) ty = 'Investment or savings';

      // Extract merchant
      let mer = '';
      const merM = raw.match(/(?:to|at|towards|info:|vpa|from)\s+([A-Za-z0-9@._\- ]{3,36}?)(?:\s+(?:on|via|ref|utr|upi|avl|bal|using|from|\.|,)|$)/i);
      if (merM) mer = merM[1].trim();
      if (!mer) mer = isCredit ? 'Bank Credit' : 'UPI Merchant';

      // Guess category
      let cat = isCredit ? 'Other Income' : 'Local Merchants (UPI)';
      if (ty === 'Loan EMI') cat = 'Loan & EMI';
      else if (ty === 'Investment or savings') cat = 'Investments';
      else if (/swiggy|zomato|mcd|kfc|domino|cafe|restaurant|biryani|tea|coffee/i.test(low)) cat = 'Restaurants & Delivery';
      else if (/blinkit|zepto|instamart|dmart|ratnadeep|supermarket|grocery|bigbasket|milk/i.test(low)) cat = 'Groceries';
      else if (/iocl|bpcl|hpcl|petrol|fuel|shell|uber|ola|rapido|metro|irctc|redbus/i.test(low)) cat = 'Transport & Fuel';
      else if (/airtel|jio|electricity|tsspdcl|bescom|broadband|wifi|bill/i.test(low)) cat = 'Mobile & Internet';
      else if (/amazon|flipkart|myntra|ajio|meesho|nykaa|zudio|westside/i.test(low)) cat = 'Shopping & Clothing';
      else if (/netflix|youtube|spotify|google play|apple/i.test(low)) cat = 'Subscriptions & Software';

      const matches=pulseData.accounts.filter(([,name])=>name&&low.includes(name.toLowerCase()));
      const acc=matches.length===1?matches[0][1]:null;
      // Apply to modal
      modalCtx.ty = ty;
      document.querySelectorAll('#m-type-grid button').forEach(b => b.classList.toggle('active', b.dataset.ty === ty));
      if (typeof populateCatSelect === 'function') populateCatSelect(ty, cat);
      document.getElementById('m-amt').value = amt;
      document.getElementById('m-mer').value = mer;
      const accSel = document.getElementById('m-acc');
      if (accSel) {
        const hasOpt = [...accSel.options].some(o => o.value === acc);
        if (hasOpt) accSel.value = acc;
      }
      document.getElementById('m-desc').value = raw.slice(0, 120);
      if (!silent) toast(`Parsed ${inr(amt, 2)} · ${mer}`);
    }

    const LS_PAYDAY = 'mc_pulse_payday_v1';
    function getPaydayState(mk) {
      const all = lsGet(LS_PAYDAY, {});
      return (all && typeof all[mk] === 'object') ? all[mk] : {};
    }
    function toggleMonthlyStep(mk, stepId) {
      const all = lsGet(LS_PAYDAY, {});
      if (!all[mk]) all[mk] = {};
      all[mk][stepId] = !all[mk][stepId];
      lsSet(LS_PAYDAY, all);
      render();
    }
    function resetPaydaySteps(mk) {
      const all = lsGet(LS_PAYDAY, {});
      all[mk] = {};
      lsSet(LS_PAYDAY, all);
      toast('Payday checklist reset');
      render();
    }
    function paydayChecklistHTML(sal, activeEMI) {
      const mk = todayIST().slice(0, 7);
      const st = getPaydayState(mk);
      const steps = [
        { id: 'sal', title: `Confirm salary credit (${inr(sal, 0)})`, sub: 'Verify bank credit & update salary if changed' },
        { id: 'emi', title: `Keep ${inr(activeEMI, 0)} reserved for monthly EMIs`, sub: 'Active bank & loan auto-debits (2nd–7th)' },
        { id: 'sip', title: 'Confirm monthly auto-SIPs', sub: 'Index Fund & Equity SIPs on 1st–5th' },
        { id: 'bills', title: 'Clear card & utility bills before due date', sub: 'Check Upcoming Bills & Dues and tap Mark Paid' },
        { id: 'cap', title: 'Review Ideal Living category caps', sub: 'Check monthly variance & adjust caps if needed' },
      ];
      const doneCnt = steps.filter(x => st[x.id]).length;
      const pct = Math.round((doneCnt / steps.length) * 100);
      return `<section class="card card-lift stagger" style="--i:0;margin-bottom:14px">
        <div class="sh">
          <div class="sh-l">
            <h2>Payday Ritual Checklist · ${mShort(mk)}</h2>
            <div class="sh-sub">${doneCnt}/${steps.length} completed (${pct}%) · Resets fresh every month</div>
          </div>
          ${doneCnt > 0 ? `<button class="sh-link" onclick="resetPaydaySteps('${mk}')">Reset</button>` : ''}
        </div>
        <div class="safe-track" style="margin:0 0 10px"><div class="safe-fill ${pct===100?'good':'warn'}" style="width:${pct}%"></div></div>
        <div class="pd-list">
          ${steps.map(x => `<label class="pd-item ${st[x.id]?'done':''}" onclick="toggleMonthlyStep('${mk}','${x.id}')">
            <span class="pd-chk">${st[x.id] ? '✓' : ''}</span>
            <div style="min-width:0">
              <div class="fw6 pd-t">${esc(x.title)}</div>
              <div class="muted" style="font-size:11px">${esc(x.sub)}</div>
            </div>
          </label>`).join('')}
        </div>
      </section>`;
    }

    const LS_NW = 'mc_pulse_nw_v1';
    function getNWAssets() {
const def={mf:0,cash:0,efTarget:0};
      const saved = lsGet(LS_NW, null);
      return (saved && typeof saved === 'object') ? { ...def, ...saved } : def;
    }
    function editNWAssets() {
      const cur = getNWAssets();
      const mf = prompt('Current Mutual Funds / mutual_fund portfolio value (₹):', String(cur.mf));
      if (mf === null) return;
      const cash = prompt('Extra Cash / Other Bank Savings outside the tracked accounts (₹):', String(cur.cash));
      if (cash === null) return;
      const ef = prompt('Emergency Fund 3-Month Target (₹):', String(cur.efTarget));
      if (ef === null) return;
      lsSet(LS_NW, {
        mf: Math.max(0, Number(mf) || 0),
        cash: Math.max(0, Number(cash) || 0),
efTarget:Math.max(0,Number(ef)||0),
      });
      toast('Net Worth & Emergency Fund updated');
      render();
    }
    function netWorthCardHTML() {
      const a = getNWAssets();
      const bank = managed() ? pulseData.net : isUserMode() ? getImportedTotals().net : (Number(R.bank?.closing) || 0);
      const totAssets = managed() ? bank + pulseData.investments : bank + a.mf + a.cash;
const estLoanDebt=pulseData.debt||0;

      const netWorth = totAssets - estLoanDebt;
      const liquidEF=managed()?bank:bank+a.cash;
      const efPct = !a.efTarget?0:Math.min(100, Math.round((liquidEF / Math.max(1, a.efTarget)) * 100));
      const rc = 2 * Math.PI * 30;
      const off = rc * (1 - efPct / 100);

      return `<section class="card card-lift stagger" style="--i:4">
        <div class="sh">
          <div class="sh-l">
            <h2>Net Worth &amp; Emergency Fund</h2>
            <div class="sh-sub">Account balances and investments less outstanding loans</div>
          </div>
          <button class="sh-link" onclick="editNWAssets()">Edit Assets</button>
        </div>
        <div class="nw-grid">
          <div class="nw-box">
            <div class="muted" style="font-size:11px">Estimated Net Worth</div>
            <div class="fw6 tab" style="font-size:20px;color:${netWorth>=0?'var(--success)':'var(--warning)'};margin:2px 0 6px">${inr(netWorth, 0)}</div>
            <div class="nw-rows">
              <div><span class="muted">Assets (Bank + MF)</span><strong class="tab pos">${inr(totAssets, 0)}</strong></div>
              <div><span class="muted">Est. Loan Principal</span><strong class="tab" style="color:var(--error)">-${inr(estLoanDebt, 0)}</strong></div>
            </div>
          </div>
          <div class="nw-box nw-ef">
            <svg width="76" height="76" viewBox="0 0 76 76" style="flex-shrink:0">
              <circle cx="38" cy="38" r="30" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="8"/>
              <circle cx="38" cy="38" r="30" fill="none" stroke="${efPct>=75?'var(--success)':efPct>=35?'var(--warning)':'var(--primary)'}" stroke-width="8" stroke-linecap="round"
                stroke-dasharray="${rc.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 38 38)"/>
              <text x="38" y="42" text-anchor="middle" font-size="13" font-weight="800" fill="var(--foreground)">${efPct}%</text>
            </svg>
            <div style="min-width:0">
              <div class="fw6" style="font-size:13px">Emergency Fund</div>
              <div class="muted" style="font-size:11px;margin:2px 0 5px">Liquid <strong class="tab">${inr(liquidEF, 0)}</strong> / ${inr(a.efTarget, 0)}</div>
              <div class="muted" style="font-size:10.5px">${!a.efTarget ? 'Set a target' : liquidEF >= a.efTarget ? 'Target funded ✓' : `${inr(a.efTarget - liquidEF, 0)} to 3-mo safety net`}</div>
            </div>
          </div>
        </div>
      </section>`;
    }

    function spendNudgeHTML() {
      const tIso = todayIST();
      const mk = tIso.slice(0, 7);
      const [yy, mm, dd] = tIso.split('-').map(Number);
      const daysInMo = new Date(yy, mm, 0).getDate();
      const frac = Math.max(0.15, dd / daysInMo);

      const refMonths=allMonthsList().filter(m=>m<mk).slice(-3);if(!refMonths.length)return '';
      const refBkts = computeSpendBuckets(TXNS.filter(t => refMonths.includes(t.m)), S.inclP2P);
      const curBkts = computeSpendBuckets(TXNS.filter(t => t.m === mk), S.inclP2P);

      let topSpike = null;
      curBkts.forEach(cb => {
        const rb = refBkts.find(x => x.key === cb.key);
        const avgMo = (rb ? rb.amt : 0) / refMonths.length;
        if (avgMo < 1200) return;
        const proj = cb.amt / frac;
        const pctDiff = Math.round(((proj - avgMo) / avgMo) * 100);
        if (pctDiff >= 20 && (!topSpike || pctDiff > topSpike.pctDiff)) {
          topSpike = { label: cb.label, pctDiff, cur: cb.amt, avgMo };
        }
      });

      if (topSpike) {
        return `<div class="nudge-pill warn stagger" style="--i:1" onclick="go('breakdown')">
          <span>⚡ <strong>${esc(topSpike.label)}</strong> is pacing <strong>+${topSpike.pctDiff}%</strong> vs your 3-mo avg (${inr(topSpike.cur, 0)} so far)</span>
          <span style="opacity:.7">→</span>
        </div>`;
      }
      return `<div class="nudge-pill ok stagger" style="--i:1" onclick="go('breakdown')">
        <span>✓ All spending categories are pacing within your 3-month average</span>
        <span style="opacity:.7">→</span>
      </div>`;
    }

    const LS_PAID_DUES = 'mc_pulse_paid_dues_v1';
    function getPaidDues() {
      const arr = lsGet(LS_PAID_DUES, []);
      return new Set(Array.isArray(arr) ? arr : []);
    }
    function dueKey(d) { if(managed())return d.src; return `${d.due}|${d.name}`; }
    function isDuePaid(d) { if(managed())return pulseData.paid.includes(d.src); return getPaidDues().has(dueKey(d)); }
    const LS_AUTOLOG_DUE = 'mc_pulse_autolog_due_v1';
    function isAutoLogDue() {
      const v = lsGet(LS_AUTOLOG_DUE, true);
      return v !== false;
    }
    function toggleAutoLogDue() {
      lsSet(LS_AUTOLOG_DUE, !isAutoLogDue());
      render();
    }
    function toggleDuePaid(key) { if(managed())return changeDue(key);
      const set = getPaidDues();
      const dues = getUpcomingDues();
      const d = dues.find(x => dueKey(x) === key);
      const refTag = 'DUE:' + key;
      if (set.has(key)) {
        set.delete(key);
        const beforeLen = manualTxns.length;
        manualTxns = manualTxns.filter(t => t.ref !== refTag);
        if (manualTxns.length !== beforeLen) { lsSet(LS_MANUAL, manualTxns); rebuildTxns(); }
        toast('Marked unpaid' + (manualTxns.length !== beforeLen ? ' & removed auto-logged entry' : ''));
      } else {
        set.add(key);
        let logged = false;
        if (isAutoLogDue() && d && typeof d.amt === 'number' && d.amt > 0 && !manualTxns.some(t => t.ref === refTag)) {
          const lowTy = (d.type + ' ' + d.name).toLowerCase();
          let ty = 'Expense', cat = 'Electricity & Utilities';
          if (lowTy.includes('loan') || lowTy.includes('emi')) { ty = 'Loan EMI'; cat = 'Loan & EMI'; }
          else if (lowTy.includes('sip') || lowTy.includes('mutual')) { ty = 'Investment or savings'; cat = 'Investments'; }
          else if (lowTy.includes('credit card') || lowTy.includes('bnpl')) { ty = 'Credit card bill payment'; cat = 'Card & BNPL Bills'; }
          else if (lowTy.includes('mobile') || lowTy.includes('wi-fi') || lowTy.includes('airtel') || lowTy.includes('jio')) { cat = 'Mobile & Internet'; }
          else if (lowTy.includes('subscription') || lowTy.includes('youtube')) { cat = 'Subscriptions & Software'; }
          manualTxns.unshift({
            id: 'MAN-' + Date.now().toString(36).toUpperCase(),
            d: todayIST(), a: Math.round(d.amt * 100) / 100, dc: 'Debit',
            ty, cat, sub: d.type || cat, mer: d.name,
            desc: 'Auto-logged from Upcoming Dues', acc: 'Cash',
            met: 'Auto-Log', ref: refTag, st: 'Manual'
          });
          lsSet(LS_MANUAL, manualTxns);
          rebuildTxns();
          logged = true;
        }
        toast(logged ? `Marked paid & logged ${inr(d.amt, 0)} to Ledger ✓` : 'Marked paid for this cycle ✓');
      }
      lsSet(LS_PAID_DUES, [...set]);
      render();
    }

    function openIdealBudget() {
      S.period = 'MONTH';
      S.month = todayIST().slice(0, 7);
      render();
      requestAnimationFrame(() => {
        const el = document.getElementById('ideal-living-card');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          el.classList.remove('pulse-focus');
          void el.offsetWidth;
          el.classList.add('pulse-focus');
        }
      });
    }

    const LS_ACCENT = 'mc_pulse_accent_v1';
    function applyAccent(name) {
      const valid = ['emerald', 'indigo', 'gold'].includes(name) ? name : 'emerald';
      document.documentElement.setAttribute('data-accent', valid);
      try { pulseStore.setItem(LS_ACCENT, valid); } catch {}
    }
    applyAccent((() => { try { return pulseStore.getItem(LS_ACCENT) || 'emerald'; } catch { return 'emerald'; } })());
    function setAccent(name) {
      applyAccent(name);
      render();
    }

    function safeSpendBarHTML(currentRows,currentFlow) {
      const tIso = todayIST();
      const isDay = S.period === 'DAY';
      const isMonth = S.period === 'MONTH';
      const rows = currentRows||pRows();
      const df = currentFlow||dayFlow(rows, S.inclP2P);
      const totOut = df.spend + df.emi + df.inv;
      const netFlow = df.moneyIn - totOut;
      const spPct = totOut > 0 ? Math.round((df.spend / totOut) * 100) : 0;
      const emiPct = totOut > 0 ? Math.round((df.emi / totOut) * 100) : 0;
      const invPct = totOut > 0 ? Math.max(0, 100 - spPct - emiPct) : 0;

      // Strictly 0% empty when zero outflow & zero activity; rises smoothly only when > 0
      const hasActivity=rows.length>0;
      // Height expresses activity, not an invented spending limit.
      const fillRatio=hasActivity?Math.min(.89,.18+.15*Math.log2(1+rows.length)):0;
      const waveY = hasActivity ? Math.round(92 - fillRatio * 74) : 104;
      const gid = 'pulseHeroOrb';
      const curAcc = document.documentElement.getAttribute('data-accent') || 'emerald';

      const eyebrow = isDay
        ? `${fmtDay(S.day).replace(' (Today)', '').toUpperCase()} · DAILY PULSE`
        : isMonth
          ? `${mShort(S.month).toUpperCase()} · MONTHLY PULSE`
          : `${S.period === 'ALL' ? 'ALL-TIME' : classicLabel(S.period)} · LIQUID PULSE`;

      const capLbl = isDay
        ? (S.day === tIso ? "Today's Outflow" : "Day Outflow")
        : isMonth
          ? "Monthly Outflow"
          : "Period Outflow";

      const dec = isDay && (totOut % 1 !== 0) ? 2 : 0;
      const latDay = latestActiveDay();
      const latLbl = fmtDay(latDay).replace(' (Today)', '').replace(/\s+\d{4}$/, '');

      // Liquid proportion bar for Mo/Year views only; plain INR amounts in Day view (no confusing 100% bar)
      const heroLiquidBar = totOut > 0
        ? (isDay
            ? `<div class="ph-leg" style="margin-top:8px">
                ${df.spend > 0 ? `<span><i style="background:#f59e0b"></i>Spend ${inr(df.spend, dec)}</span>` : ''}
                ${df.emi > 0 ? `<span><i style="background:#f43f5e"></i>EMIs ${inr(df.emi, dec)}</span>` : ''}
                ${df.inv > 0 ? `<span><i style="background:#0ea5e9"></i>Inv ${inr(df.inv, dec)}</span>` : ''}
              </div>`
            : `<div class="lq-hero-tube" title="Spend ${spPct}% · EMIs ${emiPct}% · Inv ${invPct}%">
                ${spPct > 0 ? `<span class="lq-seg lq-amber" style="width:${spPct}%"></span>` : ''}
                ${emiPct > 0 ? `<span class="lq-seg lq-rose" style="width:${emiPct}%"></span>` : ''}
                ${invPct > 0 ? `<span class="lq-seg lq-sky" style="width:${invPct}%"></span>` : ''}
              </div>
              <div class="ph-leg">
                <span><i style="background:#f59e0b"></i>Spend ${spPct}%</span>
                <span><i style="background:#f43f5e"></i>EMIs ${emiPct}%</span>
                <span><i style="background:#0ea5e9"></i>Inv ${invPct}%</span>
              </div>`)
        : `<div class="lq-hero-tube lq-calm"></div>
          <div class="ph-leg ph-leg-quiet">
            <span>${isDay ? 'Calm day · zero outflow recorded' : 'No outflow in this period'}</span>
          </div>`;

      const ringLabel = rows.length === 1 ? 'TXN' : 'TXNS';
      const wrapBtn = isMonth
        ? `<button class="ph-wrap-btn" onclick="event.stopPropagation();openMonthWrap('${S.month}')" title="Open Monthly Money Wrap &amp; PDF">✨ Wrap</button>`
        : '';

      const footerHTML = isDay
        ? `<div class="ph-inset-grid ph-inset-day">
            <div class="ph-inset-pill" onclick="go('transactions',{fTy:'ALL',fCat:'ALL',q:'',qChip:'CREDITS'})">
              <span>Day In</span>
              <strong class="tab" style="color:${df.moneyIn > 0 ? '#10b981' : 'var(--foreground)'}">${inr(df.moneyIn, 0)}</strong>
            </div>
            <div class="ph-inset-pill">
              <span>Day Net</span>
              <strong class="tab" style="color:${netFlow > 0 ? '#10b981' : netFlow < 0 ? '#f43f5e' : 'var(--foreground)'}">${netFlow > 0 ? '+' : ''}${inr(netFlow,Number.isInteger(netFlow)?0:2)}</strong>
            </div>
            <div class="ph-inset-pill" onclick="go('transactions',{fTy:'ALL',fCat:'ALL',q:''})">
                  <span>Entries</span>
                  <strong class="tab">${rows.length} ${ringLabel.toLowerCase()}</strong>
                </div>
          </div>`
        : `<div class="ph-inset-grid ph-inset-mo" onclick="go('transactions',{fTy:'ALL',fCat:'ALL',q:''})">
            <div class="ph-inset-pill"><span>In</span><strong class="tab" style="color:#10b981">${k(df.moneyIn)}</strong></div>
            <div class="ph-inset-pill"><span>Spend</span><strong class="tab" style="color:#f59e0b">${k(df.spend)}</strong></div>
            <div class="ph-inset-pill"><span>EMIs</span><strong class="tab" style="color:#f43f5e">${k(df.emi)}</strong></div>
            <div class="ph-inset-pill"><span>Inv</span><strong class="tab" style="color:#0ea5e9">${k(df.inv)}</strong></div>
          </div>`;

      return `<section class="pulse-hero ph-liquid stagger" style="--i:0">
        <div class="glass-current" aria-hidden="true"><svg viewBox="0 0 1080 250" preserveAspectRatio="none">
<defs>
 <linearGradient id="water-skin" x1=".25" y1="0" x2=".45" y2="1">
 <stop stop-color="currentColor" stop-opacity=".48"/><stop offset=".21" stop-color="currentColor" stop-opacity=".33"/><stop offset=".53" stop-color="#fff" stop-opacity=".03"/><stop offset=".94" stop-color="#061632" stop-opacity=".4"/><stop offset="1" stop-color="currentColor" stop-opacity=".5"/>
 </linearGradient>
 <linearGradient id="water-line"><stop stop-color="white" stop-opacity="0"/><stop offset=".43" stop-color="white" stop-opacity=".18"/><stop offset=".67" stop-color="white" stop-opacity=".75"/><stop offset="1" stop-color="white" stop-opacity=".08"/></linearGradient>
 <linearGradient id="water-lens" x1="0" y1=".3" x2=".2" y2=".9"><stop stop-color="#fff" stop-opacity=".32"/><stop offset=".22" stop-color="currentColor" stop-opacity=".25"/><stop offset=".74" stop-color="#041733" stop-opacity=".2"/><stop offset="1" stop-color="currentColor" stop-opacity=".45"/></linearGradient>
 <linearGradient id="water-fade"><stop offset=".06" stop-color="white" stop-opacity="0"/><stop offset=".58" stop-color="white"/></linearGradient>
 <mask id="water-mask" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1300" height="500"><rect x="-100" y="-100" width="1300" height="500" fill="url(#water-fade)"/></mask>
</defs>
<!-- Shared horizontal control points keep the three contours ordered.
     All closing segments are beyond the viewport, even during pointer movement. -->
<g mask="url(#water-mask)" stroke="url(#water-line)" stroke-width="1.15">
 <path d="M-80 109 C115 66 218 150 388 150 C554 150 627 54 788 54 C949 54 991 154 1160 133 V350 H-80Z" fill="url(#water-lens)"/>
 <path d="M-80 134 C115 88 218 169 388 169 C554 169 627 81 788 81 C949 81 991 174 1160 155 V350 H-80Z" fill="url(#water-skin)"/>
 <path d="M-80 154 C115 110 218 188 388 188 C554 188 627 99 788 99 C949 99 991 194 1160 172 V350 H-80Z" fill="url(#water-skin)" opacity=".68"/>
</g></svg></div>
<div class="ph-prism-rim" aria-hidden="true"></div>
        <div class="ph-topbar">
          <div class="ph-eyebrow">
            <span class="ph-dot"></span>
            <span>${esc(eyebrow)}</span>
          </div>
          <div class="ph-swatches" title="Switch Liquid Glass atmosphere">
            ${wrapBtn}
            <button class="ph-sw sw-em ${curAcc==='emerald'?'on':''}" onclick="event.stopPropagation();setAccent('emerald')" aria-label="Emerald Aurora"></button>
            <button class="ph-sw sw-in ${curAcc==='indigo'?'on':''}" onclick="event.stopPropagation();setAccent('indigo')" aria-label="Cobalt Prism"></button>
            <button class="ph-sw sw-go ${curAcc==='gold'?'on':''}" onclick="event.stopPropagation();setAccent('gold')" aria-label="Obsidian Gold"></button>
          </div>
        </div>
        <div class="ph-main" onclick="${isDay ? `go('transactions',{fTy:'ALL',fCat:'ALL',q:''})` : `go('breakdown')`}">
          <div class="ph-left">
            <div class="ph-cap-lbl">${esc(capLbl)}</div>
            <div class="ph-num tab">${inr(totOut, dec)}</div>
            ${heroLiquidBar}
          </div>
          <div class="lq-orb-wrap" aria-label="Liquid activity orb">
            <svg width="88" height="88" viewBox="0 0 92 92" class="lq-orb-svg">
              <defs>
                <clipPath id="${gid}clip"><circle cx="46" cy="46" r="40"/></clipPath>
                <linearGradient id="${gid}w1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="var(--lq-c1)"/>
                  <stop offset="100%" stop-color="var(--lq-c2)"/>
                </linearGradient>
                <linearGradient id="${gid}w2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="var(--lq-c2)" stop-opacity="0.65"/>
                  <stop offset="100%" stop-color="var(--lq-c1)" stop-opacity="0.92"/>
                </linearGradient>
                <radialGradient id="${gid}gloss" cx="32%" cy="24%" r="65%">
                  <stop offset="0%" stop-color="#ffffff" stop-opacity="0.65"/>
                  <stop offset="45%" stop-color="#ffffff" stop-opacity="0.08"/>
                  <stop offset="100%" stop-color="#000000" stop-opacity="0.06"/>
                </radialGradient>
              </defs>
              <circle cx="46" cy="46" r="41" fill="var(--lq-orb-bg)" stroke="var(--lq-orb-ring)" stroke-width="1.5"/>
              <g clip-path="url(#${gid}clip)"><g class="pulse-fluid" data-level="${waveY}"><g>
                <path class="lq-wave-back" d="M -40 ${waveY + 3} Q -20 ${waveY - 6}, 0 ${waveY + 3} T 40 ${waveY + 3} T 80 ${waveY + 3} T 120 ${waveY + 3} T 160 ${waveY + 3} L 160 125 L -40 125 Z" fill="url(#${gid}w2)"/>
                <path class="lq-wave-front" d="M -40 ${waveY} Q -20 ${waveY + 7}, 0 ${waveY} T 40 ${waveY} T 80 ${waveY} T 120 ${waveY} T 160 ${waveY} T 200 ${waveY} L 200 125 L -40 125 Z" fill="url(#${gid}w1)"/>
                <circle visibility="${hasActivity?'visible':'hidden'}" class="lq-bub b1" cx="30" cy="84" r="2.2" fill="#ffffff" fill-opacity="0.55"/>
                <circle visibility="${hasActivity?'visible':'hidden'}" class="lq-bub b2" cx="54" cy="88" r="1.6" fill="#ffffff" fill-opacity="0.48"/>
                <circle visibility="${hasActivity?'visible':'hidden'}" class="lq-bub b3" cx="66" cy="82" r="2.0" fill="#ffffff" fill-opacity="0.42"/>
              </g></g></g>
              <circle cx="46" cy="46" r="40" fill="url(#${gid}gloss)"/>
              <path d="M 24 23 A 30 30 0 0 1 48 14" fill="none" stroke="#ffffff" stroke-opacity="0.72" stroke-width="2.4" stroke-linecap="round"/>
              <text x="46" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="var(--lq-orb-txt)" font-family="-apple-system, BlinkMacSystemFont, 'Plus Jakarta Sans', sans-serif">${rows.length}</text>
              <text x="46" y="58" text-anchor="middle" font-size="8.5" font-weight="800" letter-spacing="0.09em" fill="var(--lq-orb-sub)">${ringLabel}</text>
            </svg>
          </div>
        </div>
        ${footerHTML}
      </section>`;
    }

function snowballTrackerHTML(){return managed()?pulseDebtCard():''}

    function autopayWatchHTML() {
      const raw = (R.upcoming || []).filter(b => Array.isArray(b));
      const items = raw.filter(b => {
        const ty = String(b[1] || '').toLowerCase();
        return !ty.includes('loan emi') && !ty.includes('credit card');
      });
      const subTot = items.filter(b => !String(b[1]||'').toLowerCase().includes('sip') && typeof b[2] === 'number').reduce((s, b) => s + b[2], 0);
      const sipTot = items.filter(b => String(b[1]||'').toLowerCase().includes('sip') && typeof b[2] === 'number').reduce((s, b) => s + b[2], 0);

      return `<section class="card card-lift stagger" style="--i:6">
        <div class="sh">
          <div class="sh-l">
            <h2>Subscriptions &amp; UPI AutoPay Watch (${items.length})</h2>
            <div class="sh-sub">Bills &amp; Subs: <strong class="tab">${inr(subTot, 2)}/mo</strong> · Auto-SIPs: <strong class="tab" style="color:var(--primary)">${inr(sipTot, 0)}/mo</strong></div>
          </div>
        </div>
        <div class="ap-list">
          ${items.map(b => {
            const isCleared = String(b[5] || '').toUpperCase().includes('CLEARED');
            const isSip = String(b[1] || '').toLowerCase().includes('sip');
            const badge = isCleared
              ? '<span class="badge ok">Cleared</span>'
              : (isSip ? '<span class="badge b-inv">Auto-SIP</span>' : '<span class="badge warn">AutoPay</span>');
            return `<div class="ap-row">
              <div style="min-width:0">
                <div class="fw6" style="font-size:12.5px">${esc(b[0])}</div>
                <div class="muted" style="font-size:11px">${esc(b[1])} · ${esc(b[4] || '')}</div>
              </div>
              <div style="text-align:right;flex-shrink:0">
                <div class="fw6 tab" style="font-size:13px">${typeof b[2] === 'number' ? inr(b[2], 2) : 'Open cycle'}</div>
                <div style="margin-top:2px">${badge}</div>
              </div>
            </div>`;
          }).join('')}
        </div>
      </section>`;
    }

    function getUpcomingDues() {
      const today = new Date(todayIST() + 'T00:00:00Z');
      return (R.upcoming || [])
        .filter(b => Array.isArray(b) && !(b[5] || '').toUpperCase().includes('CLEARED'))
        .map(b => {
          const due = String(b[3] || '');
          const days = due.length >= 10
            ? Math.round((new Date(due.slice(0, 10) + 'T00:00:00Z') - today) / 86400000)
            : 999;
          return {
            name: b[0] || '',
            type: b[1] || '',
            amt: b[2],
            due,
            src: b[4] || '',
            note: b[5] || '',
            days
          };
        })
        .sort((a, b) => a.days - b.days);
    }
    function nextDueStripHTML() {
      const all = getUpcomingDues();
      const unpaid = all.filter(x => !isDuePaid(x));
      const upcoming = unpaid.filter(x => x.days >= 0 && typeof x.amt === 'number').slice(0, 2);
      if (!upcoming.length) return '';
      const moreCnt = Math.max(0, unpaid.filter(x => x.days >= 0).length - upcoming.length);
      return `<div class="due-strip stagger" style="--i:1" onclick="go('accounts',{scrollTo:'upcoming-dues'})" title="Tap to jump to all upcoming bills &amp; EMIs">
        <div class="due-items">
          <span class="due-tag">Next Due</span>
          ${upcoming.map(u => `<span class="due-pill">${esc(u.name.split(' (')[0])} <strong>${inr(u.amt,0)}</strong> <span style="opacity:.75">(${u.days===0?'Today':u.days+'d'})</span></span>`).join('<span style="opacity:.4">·</span>')}
          ${moreCnt > 0 ? `<span style="font-size:11px;opacity:.7;font-weight:600">+${moreCnt} more</span>` : ''}
        </div>
        <span style="font-weight:700;color:var(--warning,#d97706);flex-shrink:0">→</span>
      </div>`;
    }

    // ---- Mobile Touch Swipe on Day / Month Navigator ----
    function bindMobileSwipe(root) {
      const bar = root.querySelector('.day-bar');
      if (!bar||wiredElements.has(bar)) return;
 wiredElements.add(bar);
 let sx = 0, sy = 0;
      bar.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) return;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      }, { passive: true });
      bar.addEventListener('touchend', e => {
        if (!e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (S.period === 'DAY') shiftDay(dx < 0 ? 1 : -1);
          else if (S.period === 'MONTH') shiftMonth(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

// === MC PULSE v14: 5 FINANCIAL POWER FEATURES START ===
const LS_FIN_V14 = 'mc_pulse_fin_v14';
let FIN14 = originalDefaults(LS_FIN_V14, {
prepayExtra:0,emergSaved:0,cardCycles:{},

}, lsGet(LS_FIN_V14, {}) || {});

function saveFin14() { lsSet(LS_FIN_V14, FIN14); }
function setPrepayExtra(val) {
  FIN14.prepayExtra = Math.max(0, Math.round((Number(val)||0)*100)/100);
  saveFin14();
  render();
}
function editEmergencySaved() {
  const raw = prompt('Enter your current Emergency Fund savings (₹) across Liquid Fund / Sweep FD / Savings:', String(FIN14.emergSaved || 0));
  if (raw === null) return;
  const n = Number(raw.replace(/[^0-9.]/g, ''));
  if (!isNaN(n) && n >= 0) {
    FIN14.emergSaved = Math.round(n);
    saveFin14();
    toast('Updated Emergency Fund to ' + inr(FIN14.emergSaved, 0));
    render();
  }
}
function editCardCycle(key) {if(managed())return pulseEditCard(key);
  const c = FIN14.cardCycles[key];
  if (!c) return;
  const raw = prompt(`Set cycle dates of month (1-28) for ${c.name}:`, String(c.stmtDay));
  if (raw === null) return;
  const d = parseInt(raw, 10);
  if (!isNaN(d) && d >= 1 && d <= 28) {
    c.stmtDay = d;
    saveFin14();
    toast(`Updated statement day for ${c.name} to day ${d}`);
    render();
  }
}

// FEATURE 1: 15-Day EMI & Bill Cashflow Forecast (Bounce-Protection Radar)
function cashflowForecastHTML() {
  const bankBal = Number(R?.bank?.closing) || 0;
  const lenders = getActiveEMILenders();
  const nowStr=todayIST(),upcoming15=[];
  for(const item of (pulseData.forecast||[])){
 const days=Math.round((Date.parse(item.date)-Date.parse(nowStr))/86400000)
 if(days>=0&&days<=15)upcoming15.push({name:item.name,amt:item.amount/100,days,dateLbl:fmtDay(item.date)})
 }
  upcoming15.sort((a, b) => a.days - b.days);
  const tot15 = upcoming15.reduce((s, x) => s + x.amt, 0);
const buffer=0;
  const minSafe = tot15 + buffer;
  const gap = Math.max(0, minSafe - bankBal);
  const statusCls = gap === 0 ? 'ok' : (gap <= 15000 ? 'warn' : 'bad');

  return `<section class="card card-lift stagger" style="--i:4">
    <div class="sh">
      <div class="sh-l">
        <h2>15-Day EMI &amp; Bill Cashflow Radar</h2>
        <div class="sh-sub">Unposted scheduled outflows for the next 15 days</div>
      </div>
      <span class="iv-badge ${gap === 0 ? 'good' : 'bad'}">${gap === 0 ? 'Safe Buffer' : `Top-up ${inr(gap,0)}`}</span>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">Due in Next 15 Days</div>
        <div class="fin-v tab" style="color:var(--error)">${inr(tot15,0)}</div>
        <div class="fin-s">${upcoming15.length} scheduled debit${upcoming15.length===1?'':'s'}</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Net account balances</div>
        <div class="fin-v tab" style="color:#0d9488">${inr(bankBal,0)}</div>
        <div class="fin-s">Includes card balances</div>
      </div>
      <div class="fin-tile">
<div class="fin-k">Scheduled payments</div>
        <div class="fin-v tab">${inr(minSafe,0)}</div>
        <div class="fin-s">${gap === 0 ? 'Fully covered' : `Needs ${inr(gap,0)} from next salary`}</div>
      </div>
    </div>
    <div class="fin-alert-banner ${statusCls}">
<span>${gap?`Shortfall for the next 15 days · ${inr(gap)}`:upcoming15.length?"Scheduled payments are covered.":"No payments scheduled for the next 15 days."}</span>
    </div>
    ${upcoming15.length ? `<div class="fin-list">
      ${upcoming15.map(u => `<div class="fin-row">
        <div><strong>${esc(u.name)}</strong> <span style="font-size:10.5px;color:var(--muted-foreground)">· ${u.dateLbl} (in ${u.days}d)</span></div>
        <strong class="tab" style="color:var(--error)">${inr(u.amt,0)}</strong>
      </div>`).join('')}
    </div>` : ''}
  </section>`;
}

// FEATURE 2: Interactive Loan Freedom & Prepayment Simulator (Plan tab)
let prepayId=''
function prepaySimHTML() {
 const loans=(pulseData.loans||[]).filter(l=>l.principal&&l.emi)
 const loan=loans.find(l=>l.id===prepayId)||loans[0]
 if(!loan)return '<section class="card"><h2>Prepayment simulator</h2><button class="btn" onclick="openPulse(&quot;Planner&quot;)">Set up a loan</button></section>'
 const extra=Number(FIN14.prepayExtra)||0, baseEmi=loan.emi/100,bal=loan.principal/100
 const base=window.pulseSchedule(loan,0),boost=window.pulseSchedule(loan,extra)
 const baseRes={months:base?.length},boostRes={months:boost?.length}
 const mosSaved=base&&boost?base.length-boost.length:0
 const interest=rows=>rows.reduce((sum,row)=>sum+row.interest,0)
 const intSaved=base&&boost?(interest(base)-interest(boost))/100:null
 return `<section class="card card-lift stagger" style="--i:3">
    <div class="sh">
      <div class="sh-l">
        <h2>Loan Freedom &amp; Prepayment Simulator</h2>
        <div class="sh-sub"><strong>${esc(loan.name)+" · "+loan.rate+"% APR · "+inr(bal)}</strong></div>
      </div>
      <span class="iv-badge good">${mosSaved > 0 ? `${mosSaved} mo earlier` : 'Baseline'}</span>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:12px">
      <span>Extra monthly prepayment</span>
      <strong class="tab" style="font-size:15px;color:#0d9488">+${inr(extra,0)}/mo</strong>
    </div>
    <div class="g2"><label>Loan<select class="inp" onchange="prepayId=this.value;setPrepayExtra(0)">${loans.map(l=>'<option value="'+esc(l.id)+'" '+(loan===l?'selected':'')+'>'+esc(l.name)+'</option>').join('')}</select></label>
    <label>Extra per month ₹<input class="inp" type="number" step=".01" min="0" value="${extra}" onchange="setPrepayExtra(this.value)"></label></div>
    ${base&&boost?'':'<p>Payment insufficient or term beyond 1,200 months. An incomplete schedule has no payoff date.</p>'}
    <input aria-label="Extra monthly payment" type="range" class="fin-slider" min="0" max="${Math.max(extra,baseEmi*2)}" step="any" value="${extra}" onchange="setPrepayExtra(this.value)" />
    <div class="fin-pill-row">
      <button class="fin-chip ${extra===0?'on':''}" onclick="setPrepayExtra(0)">Baseline (₹0)</button>
${[.25,.5,1].map(f=>`<button class="fin-chip" onclick="setPrepayExtra(${Math.round(baseEmi*f)})">+${inr(Math.round(baseEmi*f))}</button>`).join("")}

    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">Loan closes in</div>
        <div class="fin-v tab" style="color:#0d9488">${boost?boostRes.months+' mo':'Unavailable'}</div>
        <div class="fin-s">${base?'Baseline '+baseRes.months+' mo':'Base term unavailable'}</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Interest saved at ${loan.rate}% APR</div>
        <div class="fin-v tab" style="color:#059669">${intSaved===null?'—':inr(intSaved,2)}</div>
        <div class="fin-s">Estimate excluding fees</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Monthly payment</div>
        <div class="fin-v tab" style="font-size:14px">${inr(baseEmi+extra)}</div>
        <div class="fin-s">Including extra principal</div>
      </div>
    </div>
  </section>`;
}

// FEATURE 3: Credit Card Billing-Cycle & CIBIL Utilization Guard (Cards tab)
function cardGuardHTML() {
  const totalLim = Number(R?.limit?.total_limit) || 0;
  const usedLim = Number(R?.limit?.used_limit) || 0;
  const utilPct = totalLim > 0 ? (usedLim / totalLim) * 100 : 0;
  const usageTarget=pulseData.assumptions?.util||30
  const safeCap = Math.round(totalLim * usageTarget/100);
  const overSafe = Math.max(0, usedLim - safeCap);
  const cibilCls = utilPct <= usageTarget ? 'good' : (utilPct <= 50 ? 'warn' : 'bad');
  const cardsArr = Object.entries(managed()?pulseData.cycles:FIN14.cardCycles).map(([key,c])=>({
    key,...c,floatDays:window.pulseFloat(c.stmtDay,c.dueDay)
  })).sort((a,b)=>(b.floatDays??-1)-(a.floatDays??-1));
  const bestCard = cardsArr.find(c=>c.floatDays!==null);

  return `<section class="card card-lift stagger" style="--i:6">
    <div class="sh">
      <div class="sh-l">
        <h2>Credit Card Billing-Cycle &amp; CIBIL Guard</h2>
        <div class="sh-sub">Your utilization target · ${usageTarget}% (${inr(safeCap,0)}) · editable in Command Centre</div>
      </div>
      <span class="iv-badge ${cibilCls === 'good' ? 'good' : 'bad'}">${utilPct.toFixed(1)}% Used</span>
    </div>
    <div class="fin-grid-2">
      <div class="fin-tile">
        <div class="fin-k">Card utilization</div>
        <div class="fin-v tab" style="color:${utilPct<=30?'#059669':(utilPct<=50?'#d97706':'var(--error)')}">${inr(usedLim,0)} <span style="font-size:11px;font-weight:600;color:var(--muted-foreground)">/ ${inr(totalLim,0)}</span></div>
        <div class="budget-track" style="margin-top:6px"><div class="budget-fill" style="width:${Math.min(100,utilPct).toFixed(1)}%;background:${utilPct<=30?'#10b981':(utilPct<=50?'#f59e0b':'var(--error)')}"></div></div>
        <div class="fin-s">${overSafe > 0 ? `Pay down ${inr(overSafe,0)} to get back to your ${usageTarget}% target` : `Healthy! ${inr(safeCap - usedLim,0)} room left under 30%`}</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Longest billing window</div>
        <div class="fin-v" style="font-size:14.5px;color:#0d9488">${esc(bestCard?.stmtDay?bestCard.name:'Set statement day')}</div>
        <div class="fin-s">${bestCard?.stmtDay?"Estimated days to due date · "+bestCard.floatDays:"Edit a card to set its cycle"}</div>
      </div>
    </div>
    <div style="margin:10px 0 6px;padding:10px 12px;border-radius:12px;background:rgba(16,185,129,.08);border:1px solid rgba(16,185,129,.22);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px">
      <div>
        <strong>Credit limits and outstanding balances</strong></div><div>Based on your recorded cards. No credit report is connected.</div>
    </div>
    <div class="fin-list">
      ${cardsArr.map(c => `<div class="fin-row">
        <div>
          <strong>${esc(c.name)}</strong>
          <div style="font-size:10.5px;color:var(--muted-foreground)">Stmt: ${c.stmtDay||"—"} · Due: ${c.dueDay||"—"}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <strong class="tab">${inr(c.used,0)}</strong>
          <button onclick="editCardCycle('${c.key}')" style="border:1px solid var(--border);background:var(--card);border-radius:6px;padding:2px 7px;cursor:pointer;font-size:10.5px;color:var(--muted-foreground)">✎</button>
        </div>
      </div>`).join('')}
    </div>
  </section>`;
}

// FEATURE 4: mutual_fund SIP & Emergency Fund Progress Card (Plan tab)
function wealthGuardHTML() {
  const invTxns = TXNS.filter(t => t.ty === 'Investment or savings' && t.dc === 'Debit');
  const totInv = invTxns.reduce((s, t) => s + t.a, 0);
  const byMo = {};
  invTxns.forEach(t => { byMo[t.m] = (byMo[t.m] || 0) + t.a; });
  const activeMos = Object.keys(byMo).sort();
  const avgSip = activeMos.length ? Math.round(totInv / activeMos.length) : 0;

  // Calculate consecutive monthly SIP streak from latest active month backwards
  let streak = 0;
  if (activeMos.length) {
    const setM = new Set(activeMos);
    let cur = activeMos[activeMos.length - 1];
    while (setM.has(cur)) {
      streak++;
      cur = prevMonthKey(cur);
    }
  }

const essMo=Math.max(0,Number(PLAN.essentials)||0);
if(!essMo)return '<section class="card"><h2>Emergency fund</h2><p>Set monthly essentials in the planner to calculate your target.</p></section>';const target3m=essMo*3;
  const target6m = essMo * 6;
  const saved = Number(FIN14.emergSaved) || 0;
  const pct3 = Math.min(100, (saved / target3m) * 100);
  const pct6 = Math.min(100, (saved / target6m) * 100);

  return `<section class="card card-lift stagger" style="--i:4">
    <div class="sh">
      <div class="sh-l">
        <h2>mutual_fund SIP &amp; Emergency Fund Progress</h2>
        <div class="sh-sub">Live investment consistency from your synced ledger + safety buffer milestones</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="sh-link" onclick="editEmergencySaved()">✎ Update Saved</button>
        <button class="sh-link" onclick="go('transactions',{fTy:'Investment or savings',fCat:'ALL',q:''})">All SIPs →</button>
      </div>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">Total invested</div>
        <div class="fin-v tab" style="color:#0d9488">${inr(totInv,0)}</div>
        <div class="fin-s">${invTxns.length} SIP / investment entries</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Active Monthly SIP Avg</div>
        <div class="fin-v tab">${inr(avgSip,0)}/mo</div>
        <div class="fin-s">Across ${activeMos.length} active month${activeMos.length===1?'':'s'}</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">SIP Consistency Streak</div>
        <div class="fin-v tab" style="color:#0284c7">${streak} mo${streak===1?'':'s'}</div>
        <div class="fin-s">${streak >= 3 ? '🔥 Strong compounding habit' : 'Keep monthly mutual_fund SIPs steady'}</div>
      </div>
    </div>
    <div class="fin-grid-2">
      <div class="fin-tile">
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700">
          <span>3-Month Emergency Buffer</span>
          <span class="tab">${pct3.toFixed(0)}%</span>
        </div>
        <div class="fin-v tab" style="font-size:14.5px;margin-top:3px">${inr(saved,0)} <span style="font-size:11px;font-weight:600;color:var(--muted-foreground)">/ ${inr(target3m,0)}</span></div>
        <div class="budget-track" style="margin-top:6px"><div class="budget-fill" style="width:${pct3.toFixed(1)}%;background:#0ea5e9"></div></div>
      </div>
      <div class="fin-tile">
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700">
          <span>6-Month Full Safety Net</span>
          <span class="tab">${pct6.toFixed(0)}%</span>
        </div>
        <div class="fin-v tab" style="font-size:14.5px;margin-top:3px">${inr(saved,0)} <span style="font-size:11px;font-weight:600;color:var(--muted-foreground)">/ ${inr(target6m,0)}</span></div>
        <div class="budget-track" style="margin-top:6px"><div class="budget-fill" style="width:${pct6.toFixed(1)}%;background:#10b981"></div></div>
      </div>
    </div>
  </section>`;
}

// FEATURE 5: Monthly "Money Leak" Detector (Mix / Breakdown tab)
function moneyLeakHTML() {
  // Always analyze a real month (current selected month, or latest month in TXNS if in DAY/other mode)
  const targetMk = budgetMonth();
  const prevMk = prevMonthKey(targetMk);
  const curExp = TXNS.filter(t => t.m === targetMk && t.ty === 'Expense' && t.dc === 'Debit' && (S.inclP2P || !P2P_CATS.has(t.cat)));
  const prevExp = TXNS.filter(t => t.m === prevMk && t.ty === 'Expense' && t.dc === 'Debit' && (S.inclP2P || !P2P_CATS.has(t.cat)));

  // 1) High-frequency delivery / micro-spends
  const foodRows = curExp.filter(t => t.cat === 'Restaurants & Delivery');
  const foodTot = foodRows.reduce((s, t) => s + t.a, 0);
  const smallUpi = curExp.filter(t => t.a <= (pulseData.assumptions?.small??500));
  const smallTot = smallUpi.reduce((s, t) => s + t.a, 0);

  // 2) Recurring subscriptions & utilities
  const subRows = curExp.filter(t => t.cat === 'Subscriptions & Software' || t.cat === 'Mobile & Internet');
  const subTot = subRows.reduce((s, t) => s + t.a, 0);

  // 3) Category spikes (>20% jump vs previous month, min ₹500 delta)
  const cMap = {}, pMap = {};
  curExp.forEach(t => { cMap[t.cat] = (cMap[t.cat] || 0) + t.a; });
  prevExp.forEach(t => { pMap[t.cat] = (pMap[t.cat] || 0) + t.a; });
  const spikes = Object.entries(cMap).map(([cat, val]) => {
    const prev = pMap[cat] || 0;
    const diff = val - prev;
    const pct = prev > 0 ? (diff / prev) * 100 : (val >= 1500 ? 100 : 0);
    return { cat, val, prev, diff, pct };
  }).filter(x => x.diff >= 500 && x.pct >= 20).sort((a, b) => b.diff - a.diff).slice(0, 4);

  return `<section class="card card-lift stagger" style="--i:3">
    <div class="sh">
      <div class="sh-l">
        <h2>Monthly Money Leak Detector · ${mShort(targetMk)}</h2>
        <div class="sh-sub">Flags repeat food orders, subscriptions &amp; categories jumping &gt;20% vs ${mShort(prevMk)}</div>
      </div>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile" onclick="go('transactions',{fTy:'Expense',fCat:'Restaurants & Delivery',q:''})" style="cursor:pointer">
        <div class="fin-k">Food &amp; Delivery Orders</div>
        <div class="fin-v tab" style="color:${foodTot>3500?'var(--error)':'var(--foreground)'}">${inr(foodTot,0)}</div>
        <div class="fin-s">${foodRows.length} order${foodRows.length===1?'':'s'} · Tap to inspect</div>
      </div>
      <div class="fin-tile" onclick="go('transactions',{fTy:'Expense',fCat:'Subscriptions & Software',q:''})" style="cursor:pointer">
        <div class="fin-k">Subscriptions &amp; Telecom</div>
        <div class="fin-v tab">${inr(subTot,0)}</div>
        <div class="fin-s">${subRows.length} recurring charge${subRows.length===1?'':'s'}</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Small Spends (≤${inr(pulseData.assumptions?.small??500)})</div>
        <div class="fin-v tab">${inr(smallTot,0)}</div>
        <div class="fin-s">${smallUpi.length} impulse / micro txns</div>
      </div>
    </div>
    ${spikes.length ? `<div class="fin-list">
      ${spikes.map(sp => `<div class="fin-row" onclick="go('transactions',{fTy:'Expense',fCat:'${jsStr(sp.cat)}',q:''})" style="cursor:pointer">
        <div>
          <strong>${esc(sp.cat)}</strong>
          <div style="font-size:10.5px;color:var(--muted-foreground)">${inr(sp.prev,0)} in ${mShort(prevMk)} → ${inr(sp.val,0)} in ${mShort(targetMk)}</div>
        </div>
        <span class="iv-badge bad">+${inr(sp.diff,0)} (+${Math.round(sp.pct)}%)</span>
      </div>`).join('')}
    </div>` : `<div class="fin-alert-banner ok">✅ No category jumped &gt;20% vs ${mShort(prevMk)} — clean spending control!</div>`}
  </section>`;
}
// === MC PULSE v14: 5 FINANCIAL POWER FEATURES END ===

// === MC PULSE v15: 5 NEXT-LEVEL FEATURES START ===
const LS_FIN_V15 = 'mc_pulse_fin_v15';
let FIN15 = originalDefaults(LS_FIN_V15, {
taxGross:0,tax80C:0,taxHRA:0,tax80D:0,offerCTC:0,studioItems:[],goals:[],

}, lsGet(LS_FIN_V15, {}) || {});

function saveFin15() { lsSet(LS_FIN_V15, FIN15); }

// Helper: India FY26-27 Tax Calculators (New Regime w/ ₹75k std ded & ₹12L 87A rebate vs Old Regime)
function calcNewRegimeTax(gross) {
  const taxable = Math.max(0, gross - 75000);
  if (taxable <= 1200000) return 0; // Sec 87A rebate under FY25-26/FY26-27 New Regime
  const slabs = [
    [400000, 0], [800000, 0.05], [1200000, 0.10],
    [1600000, 0.15], [2000000, 0.20], [2400000, 0.25], [Infinity, 0.30]
  ];
  let tax = 0, prev = 0;
  for (const [lim, rate] of slabs) {
    if (taxable > prev) {
      tax += (Math.min(taxable, lim) - prev) * rate;
      prev = lim;
    }
  }
  // Marginal relief just above ₹12L
  const excessOver12L = taxable - 1200000;
  if (tax > excessOver12L) tax = excessOver12L;
  return Math.round(tax * 1.04); // +4% Health & Education Cess
}

function calcOldRegimeTax(gross, d80c, hra, d80d) {
  const ded = 50000 + Math.min(150000, Number(d80c)||0) + Math.max(0, Number(hra)||0) + Math.min(50000, Number(d80d)||0);
  const taxable = Math.max(0, gross - ded);
  if (taxable <= 500000) return 0;
  let tax = 0;
  if (taxable > 250000) tax += (Math.min(taxable, 500000) - 250000) * 0.05;
  if (taxable > 500000) tax += (Math.min(taxable, 1000000) - 500000) * 0.20;
  if (taxable > 1000000) tax += (taxable - 1000000) * 0.30;
  return Math.round(tax * 1.04);
}

function updateTaxField(k, val) {
  const n = Math.max(0, Number(val) || 0);
  FIN15[k] = Math.round(n*100)/100;
  saveFin15();
  render();
}
function setOfferCTC(val) {
FIN15.offerCTC=Math.max(0,Number(val)||0);
  saveFin15();
  render();
}
function addStudioEntry(type) {if(managed())return pulseStudio(type);
  const lbl = type === 'IN' ? 'Client booking / side income' : 'Gear, software or shoot expense';
  const title = prompt(`Enter ${lbl} description (e.g. Pre-wedding shoot / Lightroom):`);
  if (!title || !title.trim()) return;
  const amtRaw = prompt(`Enter amount (₹) for "${title.trim()}":`, '');
  if (amtRaw === null) return;
  const amt = Math.round(Number(amtRaw.replace(/[^0-9.]/g, '')));
  if (isNaN(amt) || amt <= 0) { toast('Please enter a valid positive amount'); return; }
  FIN15.studioItems.unshift({ id: 'st_' + Date.now(), date: todayIST(), title: title.trim(), type, amt });
  saveFin15();
  toast(`${type === 'IN' ? 'Added booking' : 'Logged expense'}: ${inr(amt, 0)}`);
  render();
}
function delStudioEntry(id) {if(id.startsWith('V2-'))return deletePulse(id);
  FIN15.studioItems = FIN15.studioItems.filter(x => x.id !== id);
  saveFin15();
  render();
}
function topUpGoal(id) {
  const g = FIN15.goals.find(x => x.id === id);
  if (!g) return;
  const raw = prompt(`Add savings (₹) to "${g.name}" (current saved: ${inr(g.saved,0)}):`, '');
  if (raw === null) return;
  const n = Math.round(Number(raw.replace(/[^0-9.\-]/g, '')));
  if (!isNaN(n)) {
    g.saved = Math.max(0, (g.saved || 0) + n);
    saveFin15();
    toast(`Updated ${g.name} → ${inr(g.saved, 0)}`);
    render();
  }
}
function addNewGoal() {
  const name = prompt('Goal name (e.g. Goa Trip, New iPhone, Health Insurance):');
  if (!name || !name.trim()) return;
  const tgtRaw = prompt(`Target amount (₹) for "${name.trim()}":`, '');
  if (tgtRaw === null) return;
  const target=Number(tgtRaw.replace(/,/g,''));if(!Number.isFinite(target)||target<=0)return toast('Enter a positive target amount');
  const mosRaw = prompt('How many months from now is your target?', '6');
  const months = Math.max(1, Math.min(60, parseInt(mosRaw, 10) || 6));
  FIN15.goals.push({ id: 'g_' + Date.now(), name: name.trim(), target, saved: 0, months, icon: '🎯' });
  saveFin15();
  toast(`Created goal: ${name.trim()}`);
  render();
}
function delGoal(id) {
  FIN15.goals = FIN15.goals.filter(x => x.id !== id);
  saveFin15();
  render();
}

// FEATURE 6: Indian Tax Regime Optimizer (New vs Old FY26-27) — Plan tab
function taxOptimizerHTML() {
 const year=FIN15.taxYear||fiscalStart(todayIST().slice(0,7))
 const caption='<section class="card"><h2>Tax comparison · '+fiscalLabel(year)+'</h2><label>FY starting April<input class="inp" type="number" min="1900" max="9998" value="'+year+'" onchange="if(this.checkValidity())updateTaxField(\'taxYear\',Number(this.value))"></label><p>No verified rules installed for this year. Enter the annual estimates from your own calculation.</p>'
 const a=FIN15['new'+year],b=FIN15['old'+year]
 const box=(k,label,v)=>'<label>'+label+' ₹<input type="number" min="0" step=".01" class="inp" value="'+(v??'')+'" onchange="if(this.value&&this.checkValidity())updateTaxField(\''+k+year+'\',+this.value)"></label>'
 const custom=caption+'<div class="g2">'+box('new','New regime',a)+box('old','Old regime',b)+'</div>'+(a!=null&&b!=null?'<p>Difference '+inr(Math.abs(a-b),2)+(a===b?' · Equal':a<b?' · New lower':' · Old lower')+'</p>':'')+'</section>'
 if(+year!==2026)return custom
 return custom+'<details class="card"><summary>Legacy FY 2026–27 illustration · unverified</summary><p>Earlier assumptions for reference only. Verify independently before use.</p>'+legacyTaxHTML()+'</details>'
}
function legacyTaxHTML() {
const gross=Number(FIN15.taxGross)||0;
  const d80c = Number(FIN15.tax80C) || 0;
  const hra = Number(FIN15.taxHRA) || 0;
  const d80d = Number(FIN15.tax80D) || 0;
  const newTax = calcNewRegimeTax(gross);
  const oldTax = calcOldRegimeTax(gross, d80c, hra, d80d);
  const winner = newTax <= oldTax ? 'New Regime' : 'Old Regime';
  const saved = Math.abs(oldTax - newTax);

  return `<section class="card card-lift stagger" style="--i:5">
    <div class="sh">
      <div class="sh-l">
        <h2>Legacy comparison · FY 2026–27</h2>
        <div class="sh-sub">New Regime (₹75k std ded + ₹12L rebate) vs Old Regime (80C + HRA + 80D)</div>
      </div>
      <span class="iv-badge good">${winner} ${saved > 0 ? `saves ${inr(saved,0)}` : 'Tied (₹0)'}</span>
    </div>
    <div class="fin-grid-2">
      <div class="fin-tile">
        <div class="fin-k">Annual Gross Salary (₹)</div>
        <input type="number" class="inp tab" step="25000" value="${gross}" onchange="updateTaxField('taxGross', this.value)" style="width:100%;margin-top:4px;padding:6px 8px;font-size:13px" />
      </div>
      <div class="fin-tile">
        <div class="fin-k">Old Regime Deductions (80C / HRA / 80D)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-top:4px">
          <input type="number" class="inp tab" title="80C" value="${d80c}" onchange="updateTaxField('tax80C', this.value)" style="padding:5px 6px;font-size:11.5px" placeholder="80C" />
          <input type="number" class="inp tab" title="HRA" value="${hra}" onchange="updateTaxField('taxHRA', this.value)" style="padding:5px 6px;font-size:11.5px" placeholder="HRA" />
          <input type="number" class="inp tab" title="80D" value="${d80d}" onchange="updateTaxField('tax80D', this.value)" style="padding:5px 6px;font-size:11.5px" placeholder="80D" />
        </div>
      </div>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">New Regime Tax</div>
        <div class="fin-v tab" style="color:${newTax<=oldTax?'#059669':'var(--foreground)'}">${inr(newTax,0)}/yr</div>
        <div class="fin-s">${inr(Math.round(newTax/12),0)}/mo</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Old Regime Tax</div>
        <div class="fin-v tab" style="color:${oldTax<newTax?'#059669':'var(--foreground)'}">${inr(oldTax,0)}/yr</div>
        <div class="fin-s">${inr(Math.round(oldTax/12),0)}/mo</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Lower illustration</div>
        <div class="fin-v" style="font-size:14.5px;color:#0d9488">${winner}</div>
        <div class="fin-s">${newTax===0 && oldTax===0 ? '₹0 tax under both regimes!' : `Keeps ${inr(saved,0)}/yr extra in your pocket`}</div>
      </div>
    </div>
  </section>`;
}

// FEATURE 7: Salary Hike / Offer Take-Home Planner — Plan tab
function amountControl(label,value,action){return '<label class="pulse-amount">'+label+' (₹)<input type="number" min="0" class="inp" value="'+(Number(value)||'')+'" placeholder="Enter amount" onchange="'+action+'(Math.max(0,+this.value))"></label>'}function setOfferTax(n){updateTaxField('offerTax',n)}function salaryOfferHTML(){const gross=Number(FIN15.offerCTC)||0,tax=Number(FIN15.offerTax)||0,sal=Number(PLAN.salary)||Number(IDEAL_CFG.salary)||0,net=(gross-tax)/12;return '<section class="card"><h2>Salary comparison</h2>'+amountControl('Annual gross offer',gross,'setOfferCTC')+amountControl('Current monthly take-home',sal,'setPlanPreset')+amountControl('Estimated annual tax',''+tax,'setOfferTax')+(gross?'<p>Monthly after estimated income tax '+inr(net)+' · Annual tax '+inr(tax)+'</p>'+(sal?'<p>Difference per month '+inr(net-sal)+'</p>':'')+'<small>Uses your annual tax estimate before payroll deductions. Exclude non-cash benefits from gross.</small>':'')+'</section>'}

function mcStudiosHTML() {
  const list = [...TXNS.filter(t=>t.met==='Studio').map(t=>({id:t.id,title:t.mer,amt:t.a,type:t.dc==='Credit'?'IN':'OUT',date:t.d})),...(FIN15.studioItems||[])];
  const rev = list.filter(x => x.type === 'IN').reduce((s, x) => s + x.amt, 0);
  const exp = list.filter(x => x.type === 'OUT').reduce((s, x) => s + x.amt, 0);
  const net = rev - exp;

  return `<section class="card card-lift stagger" style="--i:3">
    <div class="sh">
      <div class="sh-l">
        <h2>Personal · Side-Income &amp; Gear Tracker</h2>
        <div class="sh-sub">Track photography &amp; filmmaking bookings separately from your regular salary</div>
      </div>
      <div style="display:flex;gap:6px">
        <button class="sh-link" onclick="addStudioEntry('IN')">+ Booking</button>
        <button class="sh-link" onclick="addStudioEntry('OUT')">+ Expense</button>
      </div>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">Bookings Revenue</div>
        <div class="fin-v tab" style="color:#059669">${inr(rev,0)}</div>
        <div class="fin-s">${list.filter(x=>x.type==='IN').length} client project${list.filter(x=>x.type==='IN').length===1?'':'s'}</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Gear &amp; Shoot Costs</div>
        <div class="fin-v tab" style="color:var(--error)">${inr(exp,0)}</div>
        <div class="fin-s">${list.filter(x=>x.type==='OUT').length} expense${list.filter(x=>x.type==='OUT').length===1?'':'s'}</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Net Personal Profit</div>
        <div class="fin-v tab" style="color:${net>=0?'#0d9488':'var(--error)'}">${net>=0?'+':''}${inr(net,0)}</div>
        <div class="fin-s">${rev>0 ? `${Math.round(net/rev*100)}% profit margin` : 'Log your first booking above'}</div>
      </div>
    </div>
    ${list.length ? `<div class="fin-list">
      ${list.slice(0, 8).map(x => `<div class="fin-row">
        <div>
          <strong>${esc(x.title)}</strong>
          <div style="font-size:10.5px;color:var(--muted-foreground)">${x.date} · ${x.type==='IN'?'Client Income':'Studio Expense'}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <strong class="tab" style="color:${x.type==='IN'?'#059669':'var(--error)'}">${x.type==='IN'?'+':'-'}${inr(x.amt,0)}</strong>
          <button onclick="delStudioEntry('${x.id}')" style="border:none;background:transparent;color:var(--muted-foreground);cursor:pointer;font-size:12px" title="Delete">✕</button>
        </div>
      </div>`).join('')}
    </div>` : ''}
  </section>`;
}

// FEATURE 9: P2P / Friend Settlement ("Who Owes Whom") Tracker — Mix / Breakdown tab
function p2pLedgerHTML() {
  const p2pRows = TXNS.filter(t => P2P_CATS.has(t.cat));
  const byPerson = {};
  p2pRows.forEach(t => {
    const nm = (t.mer || 'Unknown').trim();
    if (!byPerson[nm]) byPerson[nm] = { name: nm, sent: 0, rec: 0, cnt: 0 };
    if (t.dc === 'Debit') byPerson[nm].sent += t.a;
    else byPerson[nm].rec += t.a;
    byPerson[nm].cnt++;
  });
  const people = Object.values(byPerson).map(p => ({ ...p, net: p.sent - p.rec }))
    .filter(p => Math.abs(p.net) >= 100)
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net))
    .slice(0, 8);
  const totSent = p2pRows.filter(t=>t.dc==='Debit').reduce((s,t)=>s+t.a,0);
  const totRec  = p2pRows.filter(t=>t.dc==='Credit').reduce((s,t)=>s+t.a,0);
  const netAll  = totSent - totRec;

  return `<section class="card card-lift stagger" style="--i:4">
    <div class="sh">
      <div class="sh-l">
        <h2>P2P &amp; Friend Settlement Tracker</h2>
        <div class="sh-sub">Net UPI transfers grouped by person (kept separate from your regular spending)</div>
      </div>
      <span class="iv-badge ${netAll<=0?'good':'warn'}">Net ${netAll>=0?'Sent':'Rec'} ${inr(Math.abs(netAll),0)}</span>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">Total Sent (P2P)</div>
        <div class="fin-v tab">${inr(totSent,0)}</div>
        <div class="fin-s">${p2pRows.filter(t=>t.dc==='Debit').length} transfers out</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Total Received Back</div>
        <div class="fin-v tab" style="color:#059669">${inr(totRec,0)}</div>
        <div class="fin-s">${p2pRows.filter(t=>t.dc==='Credit').length} transfers in</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Overall Net P2P</div>
        <div class="fin-v tab" style="color:${netAll>0?'#d97706':'#059669'}">${netAll>=0?'+':''}${inr(netAll,0)}</div>
        <div class="fin-s">${netAll>0 ? 'More sent out than received' : 'Net positive received'}</div>
      </div>
    </div>
    ${people.length ? `<div class="fin-list">
      ${people.map(p => `<div class="fin-row" onclick="S.inclP2P=true;go('transactions',{q:'${jsStr(p.name)}',fCat:'ALL',fTy:'ALL'})" style="cursor:pointer">
        <div>
          <strong>${esc(p.name)}</strong>
          <div style="font-size:10.5px;color:var(--muted-foreground)">Sent ${inr(p.sent,0)} · Rec ${inr(p.rec,0)} (${p.cnt} txns)</div>
        </div>
        <span class="iv-badge ${p.net>0?'bad':'good'}">${p.net>0 ? `Out ${inr(p.net,0)}` : `In ${inr(Math.abs(p.net),0)}`}</span>
      </div>`).join('')}
    </div>` : `<div class="fin-alert-banner ok">✅ No open P2P balances found.</div>`}
  </section>`;
}

// FEATURE 10: Goal Buckets & Sinking Funds — Plan tab
function goalBucketsHTML() {
  const goals = Array.isArray(FIN15.goals) ? FIN15.goals : [];
  const totMonthlyNeeded = goals.reduce((s, g) => s + Math.ceil(Math.max(0, g.target - g.saved) / Math.max(1, g.months)), 0);

  return `<section class="card card-lift stagger" style="--i:7">
    <div class="sh">
      <div class="sh-l">
        <h2>Goal Buckets &amp; Sinking Funds</h2>
        <div class="sh-sub">Set aside <strong>${inr(totMonthlyNeeded,0)}/mo</strong> across ${goals.length} goal jar${goals.length===1?'':'s'} so big expenses never break your budget</div>
      </div>
      <button class="sh-link" onclick="addNewGoal()">+ Add Goal</button>
    </div>
    <div class="fin-grid-3">
      ${goals.map(g => {
        const pct = g.target > 0 ? Math.min(100, (g.saved / g.target) * 100) : 0;
        const rem = Math.max(0, g.target - g.saved);
        const perMo = Math.ceil(rem / Math.max(1, g.months));
        return `<div class="fin-tile">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <strong style="font-size:12.5px">${esc(g.icon || '🎯')} ${esc(g.name)}</strong>
            <button onclick="delGoal('${g.id}')" style="border:none;background:transparent;color:var(--muted-foreground);cursor:pointer;font-size:11px" title="Remove">✕</button>
          </div>
          <div class="fin-v tab" style="font-size:15px;margin-top:4px">${inr(g.saved,0)} <span style="font-size:11px;font-weight:600;color:var(--muted-foreground)">/ ${inr(g.target,0)}</span></div>
          <div class="budget-track" style="margin-top:6px"><div class="budget-fill" style="width:${pct.toFixed(1)}%;background:#0d9488"></div></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:7px">
            <span class="fin-s" style="margin:0">${rem > 0 ? `Save <strong>${inr(perMo,0)}/mo</strong> (${g.months}m)` : '🎉 Goal reached!'}</span>
            <button onclick="topUpGoal('${g.id}')" class="fin-chip" style="padding:3px 8px;font-size:10.5px">+ Add ₹</button>
          </div>
        </div>`;
      }).join('')}
    </div>
  </section>`;
}
// === MC PULSE v15: 5 NEXT-LEVEL FEATURES END ===

// === MC PULSE v16: FEATURES 11-15 START ===
function jsStr(s) {
  return String(s ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

const LS_FIN_V16 = 'mc_pulse_fin_v16';
var FIN16 = window.FIN16 = originalDefaults(LS_FIN_V16, {
vault:[],autoRules:[],

}, lsGet(LS_FIN_V16, {}) || {});

function saveFin16() { lsSet(LS_FIN_V16, FIN16); }

function toggleVaultItem(id) {
  const it = FIN16.vault.find(x => x.id === id);
  if (!it) return;
  it.done = !it.done;
  saveFin16();
  render();
}
function editVaultItem(id) {return pulsePolicy(id);
  const it = FIN16.vault.find(x => x.id === id);
  if (!it) return;
  const cov = prompt(`Coverage / note for "${it.name}":`, it.cover || '');
  if (cov === null) return;
  const ren = prompt(`Renewal month / date for "${it.name}" (e.g. Oct 2027):`, it.renew || '');
  if (ren === null) return;
  it.cover = cov.trim() || it.cover;
  it.renew = ren.trim() || it.renew;
  saveFin16();
  toast('Updated ' + it.name);
  render();
}
function addVaultPolicy() {return pulsePolicy();
  const name = prompt('Policy or protection item name (e.g. Super Top-Up Health):');
  if (!name || !name.trim()) return;
  const cover = prompt('Coverage amount or note (e.g. ₹10L cover):', '') || 'Active';
  const renew = prompt('Renewal date (e.g. Mar 2027):', 'Annual') || 'Annual';
  FIN16.vault.push({ id: 'v_' + Date.now(), name: name.trim(), cover: cover.trim(), renew: renew.trim(), done: true });
  saveFin16();
  toast('Added to Protection Vault');
  render();
}

function addAutoTagRule() {
  const kw = prompt('Merchant keyword to match (e.g. blinkit, airtel, uber):');
  if (!kw || !kw.trim()) return;
  const cat = prompt('Category to assign (e.g. Groceries, Mobile & Internet, Transport & Fuel, Restaurants & Delivery):', 'Groceries');
  if (!cat || !cat.trim()) return;
  FIN16.autoRules.unshift({ id: 'r_' + Date.now(), kw: kw.trim().toLowerCase(), cat: cat.trim(), ty: 'Expense' });
  saveFin16();
  rebuildTxns();
  toast(`Auto-tag rule added: "${kw.trim()}" → ${cat.trim()}`);
  render();
}
function delAutoTagRule(id) {
  FIN16.autoRules = FIN16.autoRules.filter(x => x.id !== id);
  saveFin16();
  rebuildTxns();
  render();
}
function applyAllAutoRules() { return applyPulseRules();
  rebuildTxns();
  toast(`Applied ${FIN16.autoRules.length} smart auto-tag rule${FIN16.autoRules.length===1?'':'s'} across your ledger`);
  render();
}

// FEATURE 14: One-Tap Monthly Report Card (Copy Summary + Print/PDF)
function copyMonthlyReport() {
  const mk = (S.period === 'MONTH' && S.month) ? S.month : latestActiveDay().slice(0, 7);
  const rows = TXNS.filter(t => t.m === mk);
  const df = dayFlow(rows, S.inclP2P);
  const activeEMI = getActiveEMILenders().reduce((s, l) => s + l.latestAmt, 0);
  const sal = Number(IDEAL_CFG?.salary) || 0;
  const report = [
    `MC PULSE · MONTHLY FINANCIAL REPORT (${mShort(mk)})`,
    `----------------------------------------`,
    `Money In:        ${inr(df.moneyIn, 0)}`,
    `Living Spending: ${inr(df.spend, 0)}`,
    `Loan EMIs Paid:  ${inr(df.emi, 0)} (Active fixed: ${inr(activeEMI, 0)}/mo)`,
    `Investments/SIP: ${inr(df.inv, 0)}`,
    `EMI-to-Salary:   ${(activeEMI / (sal||1) * 100).toFixed(1)}%`,
    `Net balance:   ${inr(R?.bank?.closing || 0, 2)}`,
    `Generated on ${todayIST()} IST · MC Pulse`
  ].join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(report).then(() => toast('Monthly report copied to clipboard!')).catch(() => prompt('Copy your Monthly Report:', report));
  } else {
    prompt('Copy your Monthly Report:', report);
  }
}
function printMonthlyReport() {
  try { window.print(); } catch { copyMonthlyReport(); }
}

// FEATURE 11: Monthly Financial Health Score (0-100 Pulse Score) — Trends tab
function healthScoreHTML() {
const sal=Number(IDEAL_CFG.salary)||Number(PLAN.salary);if(!sal||!TXNS.length)return '<section class="card"><h2>Financial health</h2>Set your salary and add transactions to see a score.</section>';
  const activeEMI = getActiveEMILenders().reduce((s, l) => s + l.latestAmt, 0);
  const foir = (activeEMI / (sal||1)) * 100;
  // Pillar 1: EMI-to-Income (30 pts; <=25% = 30, >=65% = 4)
  const pFoir = Math.round(Math.max(4, Math.min(30, 30 - Math.max(0, foir - 25) * 0.65)));

  // Pillar 2: SIP / Savings Rate (25 pts; based on latest active month investments vs 20% target)
  const mk = latestActiveDay().slice(0, 7);
  const invMo = TXNS.filter(t => t.m === mk && t.ty === 'Investment or savings' && t.dc === 'Debit').reduce((s, t) => s + t.a, 0);
  const sipPct = (invMo / (sal||1)) * 100;
  const pSip = Math.round(Math.max(4, Math.min(25, (sipPct / 20) * 25)));

  // Pillar 3: CIBIL Card Utilization (25 pts; <=30% = 25, >=75% = 4)
  const lim = Math.max(1, Number(R?.limit?.total_limit) || 0);
  const used = Number(R?.limit?.used_limit) || 0;
  const util = (used / lim) * 100;
  const pCard = Math.round(Math.max(4, Math.min(25, util <= (pulseData.assumptions?.util||30) ? 25 : 25 - (util - (pulseData.assumptions?.util||30)) * 0.48)));

  // Pillar 4: Living Cap Discipline (20 pts; actual living vs balanced 80% cap)
  const liveMo = TXNS.filter(t => t.m === mk && t.ty === 'Expense' && t.dc === 'Debit' && (S.inclP2P || !P2P_CATS.has(t.cat))).reduce((s, t) => s + t.a, 0);
  const cap = sal * 0.65;
  const pLive = Math.round(Math.max(5, Math.min(20, liveMo <= cap ? 20 : 20 - ((liveMo - cap) / (sal||1)) * 30)));

  const score = Math.max(0, Math.min(100, pFoir + pSip + pCard + pLive));
  const grade = score >= 80 ? 'Strong' : (score >= 60 ? 'Building' : 'Focus Needed');
  const col = score >= 80 ? '#10b981' : (score >= 60 ? '#f59e0b' : '#ef4444');
  const circ = 2 * Math.PI * 38;
  const dashOff = circ * (1 - score / 100);

  const tip=foir>40?'Review your scheduled loan payments.':util>30?'Review card usage against your credit limits.':'Review contribution goals each month.';
  return `<section class="card card-lift stagger" style="--i:0">
    <div class="sh">
      <div class="sh-l">
        <h2>Monthly Financial Health Score · ${mShort(mk)}</h2>
        <div class="sh-sub">Live 0–100 Pulse Score across Debt, SIPs, Credit Utilization &amp; Living Discipline</div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="sh-link" onclick="copyMonthlyReport()">📋 Copy Report</button>
        <button class="sh-link" onclick="printMonthlyReport()">🖨️ Print / PDF</button>
      </div>
    </div>
    <div class="hs-wrap">
      <div style="position:relative;width:96px;height:96px;flex-shrink:0">
        <svg width="96" height="96" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="38" fill="none" stroke="rgba(148,163,184,0.20)" stroke-width="9"/>
          <circle cx="48" cy="48" r="38" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff.toFixed(1)}" transform="rotate(-90 48 48)"/>
        </svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
          <strong class="tab" style="font-size:22px;line-height:1;color:${col}">${score}</strong>
          <span style="font-size:9.5px;font-weight:700;color:var(--muted-foreground);margin-top:2px">${grade}</span>
        </div>
      </div>
      <div class="hs-pillars">
        <div class="hs-mini"><div class="fin-k">Debt Load (FOIR ${foir.toFixed(0)}%)</div><div class="fin-v tab" style="font-size:14px">${pFoir} / 30</div></div>
        <div class="hs-mini"><div class="fin-k">SIP Rate (${sipPct.toFixed(1)}% of sal)</div><div class="fin-v tab" style="font-size:14px">${pSip} / 25</div></div>
        <div class="hs-mini"><div class="fin-k">Card Utilization (${util.toFixed(0)}%)</div><div class="fin-v tab" style="font-size:14px">${pCard} / 25</div></div>
        <div class="hs-mini"><div class="fin-k">Living Discipline</div><div class="fin-v tab" style="font-size:14px">${pLive} / 20</div></div>
      </div>
    </div>
    <div class="fin-alert-banner ${score>=75?'ok':'warn'}" style="margin-top:10px">
      <span>💡 ${tip}</span>
    </div>
  </section>`;
}

// FEATURE 12: Debt-Free & Net Worth 24-Month Projection Chart (Jan 2027 - Dec 2028) — Trends tab
function netWorthProjHTML(){
 const pts=pulseProjection()
  const minV = Math.min(...pts.map(p => p.nw), 0);
  const maxV = Math.max(...pts.map(p => p.nw), 100000);
  const span = Math.max(1, maxV - minV);
  const W = 560, H = 175, padL = 12, padR = 12, padT = 18, padB = 26;
  const xAt = i => padL + (i / 23) * (W - padL - padR);
  const yAt = v => padT + (1 - (v - minV) / span) * (H - padT - padB);
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(p.nw).toFixed(1)}`).join(' ');
  const areaD = `${pathD} L${xAt(23).toFixed(1)},${(H - padB).toFixed(1)} L${xAt(0).toFixed(1)},${(H - padB).toFixed(1)} Z`;
  const zeroY = yAt(0);
  const debtFreePt=pts.find(p=>p.debt<=0)||{lbl:"Beyond 24 months"};
  const endPt = pts[pts.length - 1];

  return `<section class="card card-lift stagger" style="--i:1">
    <div class="sh">
      <div class="sh-l">
        <h2>Net Worth &amp; Debt-Free Projection · 24 months</h2>
        <div class="sh-sub">Includes scheduled flows and future entries. Assumes scheduled loan payments fund modeled EMIs first. No assumed salary.</div>
      </div>
      <span class="iv-badge good">${endPt.lbl}: ${inr(endPt.nw,0)}</span>
    </div>
    <div style="width:100%;overflow:hidden;margin-top:6px">
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
        <defs>
          <linearGradient id="nwGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10b981" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#10b981" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${zeroY >= padT && zeroY <= H - padB ? `<line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W-padR}" y2="${zeroY.toFixed(1)}" stroke="rgba(148,163,184,0.45)" stroke-dasharray="4 4"/>` : ''}
        <path d="${areaD}" fill="url(#nwGrad)"/>
        <path d="${pathD}" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        ${[0, 5, 11, 17, 23].map(idx => {
          const p = pts[idx];
          return `<circle cx="${xAt(idx).toFixed(1)}" cy="${yAt(p.nw).toFixed(1)}" r="4" fill="#0d9488" stroke="#fff" stroke-width="1.5"/>
            <text x="${xAt(idx).toFixed(1)}" y="${H - 6}" text-anchor="${idx===0?'start':(idx===23?'end':'middle')}" font-size="10" fill="var(--muted-foreground)">${p.lbl}</text>`;
        }).join('')}
      </svg>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">Est. Debt-Free Milestone</div>
        <div class="fin-v" style="font-size:15px;color:#059669">${debtFreePt.lbl}</div>
        <div class="fin-s">When all active personal loans reach ₹0</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Projected Assets (${endPt.lbl})</div>
        <div class="fin-v tab" style="color:#0284c7">${inr(endPt.assets,0)}</div>
        <div class="fin-s">Current balances + projected investments</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Projected Net Worth (${endPt.lbl})</div>
        <div class="fin-v tab" style="color:#0d9488">${inr(endPt.nw,0)}</div>
        <div class="fin-s">Investment assumption: ${PLAN.sipReturn}% per year</div>
      </div>
    </div>
  </section>`;
}

// FEATURE 13: Insurance & Protection Vault — Cards (Accounts) tab
function protectionVaultHTML() {
  const list = Array.isArray(FIN16.vault) ? FIN16.vault : [];
  const doneCnt = list.filter(x => x.done).length;
  return `<section class="card card-lift stagger" style="--i:8">
    <div class="sh">
      <div class="sh-l">
        <h2>Insurance &amp; Protection Vault</h2>
        <div class="sh-sub">Track Health, Term Life, Vehicle policies &amp; nominees (key checklist during job switches)</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <span class="iv-badge ${doneCnt===list.length?'good':'warn'}">${doneCnt}/${list.length} Covered</span>
        <button class="sh-link" onclick="addVaultPolicy()">+ Add</button>
      </div>
    </div>
    <div class="fin-list">
      ${list.map(v => `<div class="fin-row">
        <div style="display:flex;align-items:center;gap:10px">
          <button class="vault-chk ${v.done?'done':''}" onclick="toggleVaultItem('${v.id}')" aria-label="Toggle covered">${v.done?'✓':''}</button>
          <div>
            <strong style="${v.done?'':'color:var(--foreground)'}">${esc(v.name)}</strong>
            <div style="font-size:10.5px;color:var(--muted-foreground)">${esc(v.cover)} · Renewal: <strong>${esc(v.renew)}</strong></div>
          </div>
        </div>
        <button onclick="editVaultItem('${v.id}')" style="border:1px solid var(--border);background:var(--card);border-radius:6px;padding:2px 7px;cursor:pointer;font-size:10.5px;color:var(--muted-foreground)">✎</button>
      </div>`).join('')}
    </div>
  </section>`;
}

// FEATURE 15: Smart Auto-Tagging Rules — Ledger (Transactions) tab
function autoTagRulesHTML() {
  const rules = Array.isArray(FIN16.autoRules) ? FIN16.autoRules : [];
  return `<section class="card card-lift stagger" style="--i:2">
    <div class="sh">
      <div class="sh-l">
        <h2>Smart Auto-Tagging Rules</h2>
        <div class="sh-sub">Auto-categorize matching merchants across your ledger, quick logs &amp; CSV imports</div>
      </div>
      <div style="display:flex;gap:6px">
        <button class="sh-link" onclick="applyAllAutoRules()">↻ Apply</button>
        <button class="sh-link" onclick="addAutoTagRule()">+ New Rule</button>
      </div>
    </div>
    <div class="fin-pill-row" style="margin-top:6px">
      ${rules.length ? rules.map(r => `<span class="fin-chip" style="display:inline-flex;align-items:center;gap:6px;cursor:default">
        <span>"${esc(r.kw)}" → <strong>${esc(r.cat)}</strong></span>
        <button onclick="delAutoTagRule('${r.id}')" style="border:none;background:transparent;color:var(--muted-foreground);cursor:pointer;font-size:11px;padding:0" title="Remove rule">✕</button>
      </span>`).join('') : '<span class="fin-s">No custom rules yet — click + New Rule to add one.</span>'}
    </div>
  </section>`;
}
// === MC PULSE v16: FEATURES 11-15 END ===

// === MC PULSE v17: FEATURES 16-20 START ===
const LS_FIN_V17 = 'mc_pulse_fin_v17';
var FIN17 = window.FIN17 = originalDefaults(LS_FIN_V17, {
  subFlags: {},        // { merchantKey: 'cancel' | 'keep' }
  hmYear: todayIST().slice(0,4),
buyPrice:0,
  paydayDone: {}       // { 'YYYY-MM': { stepId: true } }
}, lsGet(LS_FIN_V17, {}) || {});

function saveFin17() { lsSet(LS_FIN_V17, FIN17); }

function toggleSubFlag(key) {
  FIN17.subFlags[key] = FIN17.subFlags[key] === 'cancel' ? 'keep' : 'cancel';
  saveFin17();
  render();
}
function setHmYear(yr) {
  S.gridChoice=yr;
  FIN17.hmYear = yr;
  saveFin17();
  render();
}
function jumpToMonth(mk) {
  S.period = 'MONTH';
  S.month = mk;
  go('home');
}
function setBuyPrice(v) {
FIN17.buyPrice=Math.max(0,Number(v)||0);
  saveFin17();
  render();
}
function togglePaydayStep(mk, stepId) {
  if (!FIN17.paydayDone[mk]) FIN17.paydayDone[mk] = {};
  FIN17.paydayDone[mk][stepId] = !FIN17.paydayDone[mk][stepId];
  saveFin17();
  render();
}

function copySettingsBackup(){copyFull()}
 function downloadSettingsBackup(){fullBackup()}
 function restoreSettingsBackup(){fullRestore()}
// FEATURE 16: Subscription & Renewal Audit Card — Mix (Breakdown) tab
function subAuditHTML() {
  const list=window.pulseRecurring().map(({key,label,last,annual,group})=>({key,name:label,cnt:group.length,annual,latest:last.amount/100})).sort((a,b)=>b.latest-a.latest)
  const yearly=x=>x.latest*(x.annual?1:12)
  const estAnnual=list.reduce((s,x)=>s+yearly(x),0)
  const estMonthly=estAnnual/12
  const cancelSaveYr=list.filter(x=>FIN17.subFlags[x.key]==='cancel').reduce((s,x)=>s+yearly(x),0)
  return `<section class="card card-lift stagger" style="--i:5">
    <div class="sh">
      <div class="sh-l">
        <h2>Subscription &amp; Renewal Audit</h2>
        <div class="sh-sub">Estimates from three monthly or two yearly payments · Review before scheduling</div>
      </div>
      <span class="iv-badge ${cancelSaveYr>0?'good':'warn'}">${cancelSaveYr>0 ? `Save ${inr(cancelSaveYr,0)}/yr` : `${inr(estAnnual,0)}/yr`}</span>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">Detected Recurring</div>
        <div class="fin-v tab">${list.length} service${list.length===1?'':'s'}</div>
        <div class="fin-s">From synced history</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Est. Monthly Run-Rate</div>
        <div class="fin-v tab">${inr(estMonthly,0)}/mo</div>
        <div class="fin-s">Annualized: ${inr(estAnnual,0)}/yr</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Marked for Review/Cancel</div>
        <div class="fin-v tab" style="color:#059669">${inr(cancelSaveYr,0)}/yr</div>
        <div class="fin-s">${cancelSaveYr>0 ? 'Potential yearly savings' : 'Tap any service to flag'}</div>
      </div>
    </div>
    ${list.length ? `<div class="fin-list">
      ${list.map(x => {
        const isCan = FIN17.subFlags[x.key] === 'cancel';
        return `<div class="fin-row">
          <div>
            <strong>${esc(x.name)}</strong>
            <div style="font-size:10.5px;color:var(--muted-foreground)">Latest ${inr(x.latest,0)} · ~${inr(yearly(x),0)}/yr · ${x.annual?'Yearly':'Monthly'} · ${x.cnt}× seen</div>
          </div>
          <button onclick="toggleSubFlag('${jsStr(x.key)}')" class="fin-chip ${isCan?'on':''}" style="padding:4px 10px;font-size:10.5px">${isCan ? '✂️ Cancel?' : '✓ Keep'}</button>
        </div>`;
      }).join('')}
    </div>` : `<div class="fin-alert-banner ok">✅ No recurring subscription charges detected yet.</div>`}
  </section>`;
}

// FEATURE 17: 12-Month Surplus vs Deficit Year Grid — Trends tab
function yearHeatmapHTML(allSer,preferred) {
  const years=[...new Set([...monthlyIndex.keys()].map(m=>m.slice(0,4)).concat([preferred,todayIST().slice(0,4),String(Number(todayIST().slice(0,4))-1)]))].sort().reverse()
 const yr=S.gridChoice||(S.period==='ALL'&&years.includes(FIN17.hmYear)?FIN17.hmYear:preferred);
  const byM = {};
  allSer.forEach(x => { byM[x.m] = x; });
  const mos = ['01','02','03','04','05','06','07','08','09','10','11','12'];
  const lbls = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let posCnt = 0, negCnt = 0, yrNet = 0;

  const cells = mos.map((mm, idx) => {
    const mk = `${yr}-${mm}`;
    const d = byM[mk];
    if (!d || (d.inc === 0 && d.out === 0)) {
      return `<div class="yr-cell nil"><div class="yr-m">${lbls[idx]}</div><div class="yr-n" style="color:var(--muted-foreground)">—</div><div class="yr-s">No data</div></div>`;
    }
    const isPos = d.net >= 0;
    if (isPos) posCnt++; else negCnt++;
    yrNet += d.net;
    return `<div class="yr-cell ${isPos?'pos':'neg'}" onclick="jumpToMonth('${mk}')" title="Tap to open ${lbls[idx]} ${yr}">
      <div class="yr-m">${lbls[idx]}</div>
      <div class="yr-n tab" style="color:${isPos?'#059669':'var(--error)'}">${isPos?'+':'-'}${inr(Math.abs(d.net),0)}</div>
      <div class="yr-s">Out ${inr(d.out,0)}</div>
    </div>`;
  }).join('');

  return `<section class="card card-lift stagger" style="--i:2">
    <div class="sh">
      <div class="sh-l">
        <h2>12-Month Surplus vs. Deficit Grid · ${yr}</h2>
        <div class="sh-sub">${posCnt} surplus month${posCnt===1?'':'s'} · ${negCnt} deficit · Net ${yrNet>=0?'+':''}${inr(yrNet,0)} · Tap any month to inspect</div>
      </div>
      <select class="day-date-input" aria-label="Grid year" onchange="setHmYear(this.value)">${years.map(y=>`<option ${y===yr?"selected":""}>${y}</option>`).join("")}</select>
    </div>
    <div class="yr-grid-12">${cells}</div>
  </section>`;
}

// FEATURE 18: Impulse "Buy vs. Invest" Cooldown Calculator — Plan tab
function setBuySalaryBasis(v) {
FIN17.buySal=Math.max(0,Number(v)||0);
  saveFin17();
  render();
}
function buyVsInvestHTML(){const price=Number(FIN17.buyPrice)||0,sal=Number(FIN17.buySal)||Number(PLAN.salary)||0,rate=Number(PLAN.sipReturn)||0;return '<section class="card"><h2>Buy or invest</h2>'+amountControl('Purchase price',price,'setBuyPrice')+amountControl('Monthly income',sal,'setBuySalaryBasis')+(price&&sal?'<p>'+ ((pulseData.assumptions?.hours||176)*price/sal).toFixed(1)+' working hours at '+(pulseData.assumptions?.hours||176)+' hours per month · '+(100*price/sal).toFixed(1)+'% of pay</p>':'')+(price?'<p>'+(pulseData.assumptions?.years||5)+'-year scenario at '+rate+'% annually · '+inr(price*Math.pow(1+rate/100,pulseData.assumptions?.years||5))+'</p>'+ (pulseData.loans||[]).map(l=>'<p>'+esc(l.name)+' · One year of simple interest on this amount at '+l.rate+'% is '+inr(price*l.rate/100)+'</p>').join(''):'')+'</section>'}

function paydayRoutineHTML() {
  const mk = todayIST().slice(0, 7);
  const doneMap = FIN17.paydayDone[mk] || {};
  const activeEMI = getActiveEMILenders().reduce((s, l) => s + l.latestAmt, 0);
  const steps = [
{id:'p1',title:'Confirm salary credit',sub:'Check your payment account'},{id:'p2',title:'Reserve '+inr(activeEMI)+' for EMIs',sub:'Review scheduled payments'},{id:'p3',title:'Review card dues',sub:'Check due dates'},{id:'p4',title:'Verify recurring investments',sub:'Match posted debits'},{id:'p5',title:'Allocate surplus',sub:'Review loans and goals'}

  ];
  const doneCnt = steps.filter(s => doneMap[s.id]).length;
  const pct = (doneCnt / steps.length) * 100;

  return `<section class="card card-lift stagger" style="--i:2">
    <div class="sh">
      <div class="sh-l">
        <h2>Monthly Payday Routine · ${mShort(mk)}</h2>
        <div class="sh-sub">Auto-resets every month · Check off your 5 money-day habits in order</div>
      </div>
      <span class="iv-badge ${doneCnt===steps.length?'good':'warn'}">${doneCnt}/${steps.length} Done</span>
    </div>
    <div class="budget-track" style="margin:6px 0 10px"><div class="budget-fill" style="width:${pct.toFixed(0)}%;background:#10b981"></div></div>
    <div class="fin-list">
      ${steps.map(st => {
        const isD = !!doneMap[st.id];
        return `<div class="fin-row" onclick="togglePaydayStep('${mk}','${st.id}')" style="cursor:pointer">
          <div style="display:flex;align-items:center;gap:10px">
            <span class="vault-chk ${isD?'done':''}">${isD?'✓':''}</span>
            <div>
              <strong style="${isD?'text-decoration:line-through;opacity:0.65':''}">${esc(st.title)}</strong>
              <div style="font-size:10.5px;color:var(--muted-foreground)">${esc(st.sub)}</div>
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>
  </section>`;
}

// FEATURE 19: One-Tap Full backup & Restore (JSON Vault) — Plan tab
function settingsVaultHTML() {
  return `<section class="card card-lift stagger" style="--i:9">
    <div class="sh">
      <div class="sh-l">
        <h2>Full backup &amp; Restore Vault</h2>
        <div class="sh-sub">Save or restore all custom Goals, Asset Portfolio, NOC &amp; Protection Vaults, Cash Wallet, custom entries &amp; Auto-Tag rules across devices</div>
      </div>
    </div>
    <div class="fin-pill-row" style="margin-top:6px">
      <button class="fin-chip on" onclick="copySettingsBackup()">📋 Copy Backup JSON</button>
      <button class="fin-chip" onclick="downloadSettingsBackup()">⬇ Download .json</button>
      <button class="fin-chip" onclick="restoreSettingsBackup()">📥 Restore from JSON</button>
    </div>
  </section>`;
}
// === MC PULSE v17: FEATURES 16-20 END ===

// === MC PULSE v18: FEATURES 21-25 & SUB-TABS START ===
const LS_FIN_V18 = 'mc_pulse_fin_v18';
var FIN18 = window.FIN18 = originalDefaults(LS_FIN_V18, {
  planSub: 'payday',    // 'payday' | 'invest' | 'carhome' | 'goals' | 'tools'
  mixSub: 'spending',   // 'spending' | 'p2p'
  cardsSub: 'accounts', // 'accounts' | 'loans' | 'vault'
  loanSub: 'emi',       // 'emi' | 'secured' | 'closed'
  extraPayments: {},    // { lenderKey: [{ id, date, amt, note }] }
portfolio:{mf:0,epf:0,gold:0,fd:0},milestone:{name:'',todayCost:0,years:5,infl:6,ret:12},cashBal:0,cashLogs:[],splitBill:0,splitPeople:2,nocDocs:[]

}, lsGet(LS_FIN_V18, {}) || {});

function saveFin18() { lsSet(LS_FIN_V18, FIN18); }
function setPlanSub(sub) { FIN18.planSub = sub; saveFin18(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function setMixSub(sub) { FIN18.mixSub = sub; saveFin18(); render(); }
function setCardsSub(sub) { FIN18.cardsSub = sub; saveFin18(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function setLoanSub(sub) { FIN18.loanSub = sub; saveFin18(); render(); }
function logExtraLoanPayment(key, label) { if(managed())return pulsePayLoan(key);
  const raw = prompt(`Log extra principal payment (₹) for ${label}:`, '');
  if (raw === null) return;
  const amt = Math.round(Number(raw.replace(/[^0-9.]/g, '')) || 0);
  if (amt <= 0) return;
  const note = prompt('Short note (optional):', 'Part-payment') || 'Part-payment';
  if (!FIN18.extraPayments || typeof FIN18.extraPayments !== 'object') FIN18.extraPayments = {};
  if (!Array.isArray(FIN18.extraPayments[key])) FIN18.extraPayments[key] = [];
  FIN18.extraPayments[key].unshift({ id: 'ep_' + Date.now(), date: todayIST(), amt, note: note.trim() });
  saveFin18();
  toast(`Logged ${inr(amt, 0)} extra payment on ${label}`);
  render();
}
function clearExtraLoanPayments(key, label) {
  if (!confirm(`Clear logged extra payments for ${label}?`)) return;
  if (FIN18.extraPayments) delete FIN18.extraPayments[key];
  saveFin18();
  toast(`Cleared extra payments for ${label}`);
  render();
}

function editPortfolioAsset(key, label) { if(pulseData.assets.some(a=>a.id===key))return pulseEditAsset(key);
  const raw = prompt(`Enter current value (₹) for ${label}:`, String(FIN18.portfolio[key] || 0));
  if (raw === null) return;
  const n = Math.max(0, Math.round(Number(raw.replace(/[^0-9.]/g, '')) || 0));
  FIN18.portfolio[key] = n;
  saveFin18();
  toast(`Updated ${label} to ${inr(n, 0)}`);
  render();
}
function updateMilestone(field, val) {
  if (field === 'name') FIN18.milestone.name = String(val || 'Big Goal');
  else FIN18.milestone[field] = Math.max(1, Number(val) || 1);
  saveFin18();
  render();
}
function cashAction(dir) {return pulseCash(dir);
  const lbl = dir === 'IN' ? 'Add cash to wallet (e.g. ATM withdrawal)' : 'Spend cash (e.g. Auto / Local shop)';
  const note = prompt(lbl + ' — short note:', dir === 'IN' ? 'ATM Cash' : 'Cash Spend');
  if (!note) return;
  const raw = prompt('Amount (₹):', '500');
  if (raw === null) return;
  const amt = Math.round(Number(raw.replace(/[^0-9.]/g, '')));
  if (isNaN(amt) || amt <= 0) return;
  FIN18.cashBal = Math.max(0, (FIN18.cashBal || 0) + (dir === 'IN' ? amt : -amt));
  FIN18.cashLogs.unshift({ id: 'c_' + Date.now(), date: todayIST(), note: note.trim(), dir, amt });
  FIN18.cashLogs = FIN18.cashLogs.slice(0, 10);
  saveFin18();
  toast(`Cash wallet: ${inr(FIN18.cashBal, 0)}`);
  render();
}
function setSplitVal(k, v) {
  FIN18[k] = Math.max(1, Number(v) || 1);
  saveFin18();
  render();
}
function copySplitSummary() {
  const tot = Number(FIN18.splitBill) || 0;
  const ppl = Math.max(1, Number(FIN18.splitPeople) || 1);
  const each = Math.ceil(tot / ppl);
  const txt = `Bill Split: ${inr(tot, 0)} ÷ ${ppl} people = ${inr(each, 0)} per person`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => toast('Split copied: ' + txt)).catch(() => prompt('Copy split:', txt));
  } else {
    prompt('Copy split:', txt);
  }
}
function editNocDoc(id) {
  const d = FIN18.nocDocs.find(x => x.id === id);
  if (!d) return;
  const url = prompt(`Paste Google Drive link or URL for "${d.name}" (leave blank to clear):`, d.url || '');
  if (url === null) return;
  d.url = url.trim();
  saveFin18();
  toast(d.url ? 'Saved Drive link!' : 'Cleared link');
  render();
}
function addNocDoc() {
  const name = prompt('Document / Receipt / Warranty name (e.g. Sony Lens Invoice):');
  if (!name || !name.trim()) return;
  const note = prompt('Short note (e.g. 2-yr warranty till Dec 2028):', '') || 'Saved document';
  const url = prompt('Optional Google Drive link (can add later):', '') || '';
  FIN18.nocDocs.push({ id: 'n_' + Date.now(), name: name.trim(), note: note.trim(), url: url.trim() });
  saveFin18();
  toast('Added to Receipt & NOC Vault');
  render();
}

// FEATURE 21: Full Asset Portfolio & Allocation View — Plan -> Wealth & Goals
function assetPortfolioHTML() {
  const cashBank = Math.round(Number(R?.bank?.closing) || 0);
const p=FIN18.portfolio||{};
  const items = [
    { key: 'mf',   lbl: 'mutual_fund Mutual Funds (Equity)', val: Number(p.mf)||0,   col: '#0d9488' },
    { key: 'epf',  lbl: 'EPF / Provident Fund (Debt)',  val: Number(p.epf)||0,  col: '#0284c7' },
    { key: 'gold', lbl: 'Gold / SGB',                   val: Number(p.gold)||0, col: '#f59e0b' },
    { key: 'fd',   lbl: 'FDs & Liquid Buffer',          val: Number(p.fd)||0,   col: '#8b5cf6' }
  ];
  if(managed())for(const a of pulseData.assets.filter(a=>!a.slot))items.push({key:a.id,lbl:esc(a.name),val:a.value/100,col:'var(--chart-4)'})
 const totAssets = items.reduce((s, x) => s + x.val, 0) + cashBank;
  const safeTot = Math.max(1, totAssets);

  return `<section class="card card-lift stagger" style="--i:3">
    <div class="sh">
      <div class="sh-l">
        <h2>Full Asset Portfolio &amp; Allocation</h2>
        <div class="sh-sub">Equity, EPF, Gold, FDs + account balances (${inr(cashBank,0)}) · Tap ✎ to update balances</div>
      </div>
      <strong class="tab" style="font-size:15px;color:#0d9488">${inr(totAssets,0)}</strong>
    </div>
    <div class="port-bar">
      ${items.map(x => `<div style="width:${(x.val/safeTot*100).toFixed(1)}%;background:${x.col}" title="${esc(x.lbl)}: ${inr(x.val,0)}"></div>`).join('')}
      <div style="width:${(cashBank/safeTot*100).toFixed(1)}%;background:#64748b" title="Bank Cash: ${inr(cashBank,0)}"></div>
    </div>
    <div class="fin-list">
      ${items.map(x => `<div class="fin-row">
        <div style="display:flex;align-items:center;gap:8px">
          <span class="split-dot" style="background:${x.col}"></span>
          <div>
            <strong>${esc(x.lbl)}</strong>
            <div style="font-size:10.5px;color:var(--muted-foreground)">${(x.val/safeTot*100).toFixed(1)}% of portfolio</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <strong class="tab">${inr(x.val,0)}</strong>
          <button onclick="editPortfolioAsset('${x.key}','${jsStr(x.lbl)}')" style="border:1px solid var(--border);background:var(--card);border-radius:6px;padding:2px 7px;cursor:pointer;font-size:10.5px;color:var(--muted-foreground)">✎</button>
        </div>
      </div>`).join('')}
      <div class="fin-row">
        <div style="display:flex;align-items:center;gap:8px">
          <span class="split-dot" style="background:#64748b"></span>
          <div><strong>Account balances</strong><div style="font-size:10.5px;color:var(--muted-foreground)">${(cashBank/safeTot*100).toFixed(1)}% · Auto-synced</div></div>
        </div>
        <strong class="tab">${inr(cashBank,0)}</strong>
      </div>
    </div>

  </section>`;
}

// FEATURE 22: Mid-Month 80% Category Cap Alert Strip — Home tab (only renders when >=1 category hits 80%+)
function midMonthCapAlertHTML(mk) {
const sal=Number(IDEAL_CFG.salary)||0;if(!sal)return '';
  const mode = IDEAL_CFG?.mode || 'payoff';
  const rows=spendingParts(monthlyIndex.get(mk)||[],S.inclP2P);
  const cats = computeIdealCategories(sal, mode);
  const mapped = new Set();
  cats.forEach(c => { if (c.cats) c.cats.forEach(x => mapped.add(x)); });

  const alerts = cats.map(c => {
    const act = rows.reduce((s, t) => c.cats ? (c.cats.has(t.cat) ? s + t.a : s) : (!mapped.has(t.cat) ? s + t.a : s), 0);
    const pct = c.ideal > 0 ? (act / c.ideal) * 100 : 0;
    return { lbl: c.lbl, act, ideal: c.ideal, pct, filterCat: c.filterCat };
  }).filter(x => x.pct >= 80 && x.act > 0).sort((a, b) => b.pct - a.pct);

  if (!alerts.length) return '';
  const top = alerts[0];
  return `<div class="cap-alert-strip" onclick="go('transactions',{fTy:'Expense',fCat:'${jsStr(top.filterCat)}',q:''})" style="cursor:pointer">
    <div>
      <strong>⚠️ ${alerts.length} Budget Cap Alert${alerts.length===1?'':'s'} (${mShort(mk)}):</strong>
      <span> ${alerts.slice(0,2).map(a => `${esc(a.lbl)} at <strong>${Math.round(a.pct)}%</strong> (${inr(a.act,0)}/${inr(a.ideal,0)})`).join(' · ')}</span>
    </div>
    <span style="font-weight:700;color:#b45309;font-size:11px">Inspect →</span>
  </div>`;
}

// FEATURE 23: Big-Ticket Receipt, Warranty & Loan NOC Vault — Cards -> Loans & Vault
function nocVaultHTML() {
  const docs = Array.isArray(FIN18.nocDocs) ? FIN18.nocDocs : [];
  return `<section class="card card-lift stagger" style="--i:9">
    <div class="sh">
      <div class="sh-l">
        <h2>Receipt, Warranty &amp; Loan NOC Vault</h2>
        <div class="sh-sub">Store clickable Google Drive links to Loan NOCs, camera gear bills &amp; warranties</div>
      </div>
      <button class="sh-link" onclick="addNocDoc()">+ Add Doc</button>
    </div>
    <div class="fin-list">
      ${docs.map(d => `<div class="fin-row">
        <div>
          <strong>${esc(d.name)}</strong>
          <div style="font-size:10.5px;color:var(--muted-foreground)">${esc(d.note)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px">
          ${d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener" class="fin-chip on" style="text-decoration:none;padding:3px 9px;font-size:10.5px">Open ↗</a>` : ''}
          <button onclick="editNocDoc('${d.id}')" class="fin-chip" style="padding:3px 8px;font-size:10.5px">${d.url ? '✎' : '🔗 Link'}</button>
        </div>
      </div>`).join('')}
    </div>
  </section>`;
}

// FEATURE 24: Cash Wallet & Group Trip Splitter — Mix -> P2P, Cash & Subs
function cashSplitHTML() {
  const bal = Number(FIN18.cashBal) || 0;
  const logs = Array.isArray(FIN18.cashLogs) ? FIN18.cashLogs : [];
const bill=Number(FIN18.splitBill)||0;
  const ppl = Math.max(1, Number(FIN18.splitPeople) || 4);
  const each = Math.ceil(bill / ppl);

  return `<section class="card card-lift stagger" style="--i:6">
    <div class="sh">
      <div class="sh-l">
        <h2>Cash Wallet &amp; Group Bill Splitter</h2>
        <div class="sh-sub">Track physical cash-in-hand + split trip or dinner bills in seconds</div>
      </div>
      <div style="display:flex;gap:6px">
        <button class="sh-link" onclick="cashAction('IN')">+ Cash</button>
        <button class="sh-link" onclick="cashAction('OUT')">- Spend</button>
      </div>
    </div>
    <div class="fin-grid-2">
      <div class="fin-tile">
        <div class="fin-k">Cash in Hand</div>
        <div class="fin-v tab" style="color:#0d9488">${inr(bal,0)}</div>
        <div class="fin-s">${logs.length ? `Last: ${esc(logs[0].note)} (${logs[0].dir==='IN'?'+':'-'}${inr(logs[0].amt,0)})` : 'Tap + Cash or - Spend above'}</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Quick Group Split (₹ ÷ People)</div>
        <div style="display:grid;grid-template-columns:1.2fr 0.8fr;gap:6px;margin-top:4px">
          <input type="number" class="inp tab" value="${bill}" step="100" onchange="setSplitVal('splitBill', this.value)" style="padding:5px 7px;font-size:12px" placeholder="Bill ₹" />
          <input type="number" class="inp tab" value="${ppl}" min="1" max="30" onchange="setSplitVal('splitPeople', this.value)" style="padding:5px 7px;font-size:12px" placeholder="People" />
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
          <strong class="tab" style="font-size:13.5px;color:#059669">${inr(each,0)} / person</strong>
          <button onclick="copySplitSummary()" class="fin-chip" style="padding:3px 8px;font-size:10.5px">📋 Copy</button>
        </div>
      </div>
    </div>
  </section>`;
}

// FEATURE 25: Inflation-Adjusted Big Milestone Planner — Plan -> Wealth & Goals
function milestonePlannerHTML() {
  const m = FIN18.milestone || { name: '', todayCost: 0, years: 5, infl: 6, ret: 12 };
  const yrs = Math.max(1, Math.min(25, Number(m.years) || 5));
  const infl = Math.max(0, Math.min(15, Number(m.infl) || 6)) / 100;
  const ret = Math.max(1, Math.min(25, Number(m.ret) || 12)) / 100;
  const futureCost = Math.round((Number(m.todayCost) || 0) * Math.pow(1 + infl, yrs));
  const rMo = ret / 12;
  const nMo = yrs * 12;
  const reqSip = Math.round(futureCost * rMo / (Math.pow(1 + rMo, nMo) - 1));
  // With 10% annual SIP step-up, starting SIP is ~24% lower
  const stepUpStart = Math.round(reqSip * 0.76);

  return `<section class="card card-lift stagger" style="--i:5">
    <div class="sh">
      <div class="sh-l">
        <h2>Inflation-Adjusted Big Milestone Planner</h2>
        <div class="sh-sub">Models 6% Indian inflation for 3–15 yr goals (Car, Home Down Payment, Sabbatical)</div>
      </div>
      <span class="iv-badge good">${yrs} Yr Target</span>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">Today's Cost (₹)</div>
        <input type="number" class="inp tab" step="50000" value="${m.todayCost}" onchange="updateMilestone('todayCost', this.value)" style="width:100%;margin-top:4px;padding:5px 7px;font-size:12.5px" />
      </div>
      <div class="fin-tile">
        <div class="fin-k">Years to Goal</div>
        <input type="number" class="inp tab" min="1" max="25" value="${yrs}" onchange="updateMilestone('years', this.value)" style="width:100%;margin-top:4px;padding:5px 7px;font-size:12.5px" />
      </div>
      <div class="fin-tile">
        <div class="fin-k">Inflation % / Return %</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:4px">
          <input type="number" class="inp tab" value="${m.infl}" onchange="updateMilestone('infl', this.value)" style="padding:5px 6px;font-size:12px" />
          <input type="number" class="inp tab" value="${m.ret}" onchange="updateMilestone('ret', this.value)" style="padding:5px 6px;font-size:12px" />
        </div>
      </div>
    </div>
    <div class="fin-grid-3">
      <div class="fin-tile">
        <div class="fin-k">Inflation-Adjusted Cost</div>
        <div class="fin-v tab" style="color:var(--error)">${inr(futureCost,0)}</div>
        <div class="fin-s">In ${yrs} yrs @ ${m.infl}% inflation</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">Flat Monthly SIP Needed</div>
        <div class="fin-v tab" style="color:#0d9488">${inr(reqSip,0)}/mo</div>
        <div class="fin-s">At ${m.ret}% est. annual CAGR</div>
      </div>
      <div class="fin-tile">
        <div class="fin-k">With 10%/yr Step-Up SIP</div>
        <div class="fin-v tab" style="color:#059669">~${inr(stepUpStart,0)}/mo</div>
        <div class="fin-s">Easier start, scales with hikes</div>
      </div>
    </div>

  </section>`;
}
// === MC PULSE v18: FEATURES 21-25 & SUB-TABS END ===

function renderHome() {
      const isDay = S.period === 'DAY';
      const isMonth = S.period === 'MONTH';
      const rows = pRows();
      const s = sumRows(rows, S.inclP2P);
      const df = (isDay || isMonth) ? (dayStatsCache.get((isDay?S.day:S.month)+S.inclP2P)||dayFlow(rows,S.inclP2P)) : null;
      const dSer = isDay ? dSeries(S.day, 14, S.inclP2P) : [];
      const ser = mSeries(rows, S.inclP2P);
      const nF = s.fullMos.length || 1;
      const buckets = computeSpendBuckets(rows, S.inclP2P);

      // Month-to-date quick summary for Day mode glance pill
      const curMoKey = S.day.slice(0, 7);
      const mtdDf = isDay ? (dayStatsCache.get(curMoKey+S.inclP2P)||dayFlow((monthlyIndex.get(curMoKey)||[]),S.inclP2P)) : null;

      // Month-over-Month comparison when in Month mode
      const prevMk = isMonth ? prevMonthKey(S.month) : null;
      const prevDf = isMonth ? dayFlow(TXNS.filter(t => t.m === prevMk), S.inclP2P) : null;
      const momDelta = (cur, prev, invertGood = true) => {
        if (!isMonth || !prev || prev <= 0) return '';
        const pct = ((cur - prev) / prev) * 100;
        const good = invertGood ? pct <= 0 : pct >= 0;
        const sign = pct > 0 ? '+' : '';
        return `<span class="delta ${good ? 'd-pos' : 'd-neg'}" title="vs ${esc(mShort(prevMk))} (${inr(prev)})">${sign}${pct.toFixed(0)}%</span>`;
      };

      const cal = isMonth ? monthCalendarHTML(S.month, S.inclP2P) : null;
      const allMos = isMonth ? [...new Set([...allMonthsList(),S.month])].sort().reverse() : [];

      const avgInc = ser.filter(x=>x.m!==todayIST().slice(0,7)).reduce((a,b)=>a+b.inc,0)/nF;
      const avgOut = ser.filter(x=>x.m!==todayIST().slice(0,7)).reduce((a,b)=>a+b.out,0)/nF;
      const peakIn = ser.filter(x=>x.m!==todayIST().slice(0,7)).sort((a,b)=>b.inc-a.inc)[0];
      const peakOut = ser.filter(x=>x.m!==todayIST().slice(0,7)).sort((a,b)=>b.out-a.out)[0];
      const avg14Out = dSer.length ? dSer.reduce((a,b)=>a+b.out,0)/dSer.length : 0;

      // Pure spending categories (excluding Loan EMI & Investments)
      const pureSpMap = Object.create(null);
      rows.filter(t => t.ty === 'Expense' && t.dc === 'Debit' && (S.inclP2P || !P2P_CATS.has(t.cat)))
        .forEach(t => { for(const [cat,n] of t.alloc||[[t.cat,t.a*100]]) pureSpMap[cat] = (pureSpMap[cat]||0) + n/100; });
      const spCats = Object.entries(pureSpMap).sort((a,b)=>b[1]-a[1]);
      const spTop = spCats.slice(0,5);
      const spRest = spCats.slice(5).reduce((a,[,v])=>a+v,0);
      if (spRest > 0) spTop.push(['Other Categories', spRest]);
      const spTot = spCats.reduce((a,[,v])=>a+v,0) || 1;

      const incTop = Object.entries(s.incMap).sort((a,b)=>b[1]-a[1]).slice(0,4);
      const incMax = incTop[0]?.[1] || 1;
      const ccPct = R.limit.total_limit?R.limit.used_limit / R.limit.total_limit * 100:0;
      const sortedRows = rows.slice().sort((a,b)=>b.d.localeCompare(a.d)||b.id.localeCompare(a.id));
      const recent = isDay ? sortedRows : sortedRows.slice(0,6);
      const latDay = latestActiveDay();

      // 4 separated buckets
      const kpiInVal = (isDay || isMonth) ? df.moneyIn : s.incAll;
      const kpiSpendVal = (isDay || isMonth) ? df.spend : Math.max(0, s.exp - s.ref);
      const kpiEmiVal = (isDay || isMonth) ? df.emi : s.emi;
      const kpiInvVal = (isDay || isMonth) ? df.inv : s.inv;
      const dec = isDay && [kpiInVal,kpiSpendVal,kpiEmiVal,kpiInvVal].some(v=>Math.round(v*100)%100!==0) ? 2 : 0;

      const emiCountAll = rows.filter(t => t.ty === 'Loan EMI' && t.dc === 'Debit').length;
      const invCountAll = rows.filter(t => t.ty === 'Investment or savings' && t.dc === 'Debit').length;
      const emiShare = s.sal > 0 ? (s.emi / s.sal * 100) : 0;

      const kpiInBdg = (isDay || isMonth) ? (df.inCount === 0 ? 'Verified' : (df.inVer ? 'Verified' : 'Unverified')) : (s.incAll===s.incVer?'Verified':'Estimate');
      const kpiSpendBdg = (isDay || isMonth) ? (df.spendCount === 0 ? 'Verified' : (df.spendVer ? 'Verified' : 'Unverified')) : 'Estimate';
      const kpiEmiBdg = (isDay || isMonth) ? (df.emiCount === 0 ? 'Verified' : (df.emiVer ? 'Verified' : 'Unverified')) : 'Verified';
      const kpiInvBdg = (isDay || isMonth) ? (df.invCount === 0 ? 'Verified' : (df.invVer ? 'Verified' : 'Unverified')) : (rows.filter(t=>t.ty==='Investment or savings').every(t=>t.st==='Verified')?'Verified':'Unverified');

      const foodAmt = buckets[0].amt, shopAmt = buckets[1].amt;

      // Segmented Outflow Allocation Bar
      const totalAllocated = kpiSpendVal + kpiEmiVal + kpiInvVal;
      const allocParts = [
        ...buckets.map(b => ({ lbl: b.lbl, amt: b.amt, color: b.color, action: `go('transactions',{fTy:'Expense',fCat:'${esc(b.filterCat)}',q:''})` })),
        { lbl: 'Loan EMIs', amt: kpiEmiVal, color: 'var(--error)', action: `go('transactions',{fTy:'Loan EMI',fCat:'ALL',q:''})` },
        { lbl: 'Investments', amt: kpiInvVal, color: 'var(--chart-2)', action: `go('transactions',{fTy:'Investment or savings',fCat:'ALL',q:''})` },
      ].filter(x => x.amt > 0);

      const navBarHTML = isDay ? `<div class="day-bar stagger" style="--i:0">
          <div class="day-nav">
            <button class="day-btn" onclick="shiftDay(-1)" title="Previous day">‹ Prev</button>
            <input class="day-date-input" type="date" value="${S.day}" onchange="setDay(this.value)" aria-label="Select date"/>
            <button class="day-btn" onclick="shiftDay(1)" title="Next day">Next ›</button>
            ${S.day !== todayIST() ? `<button class="day-btn" onclick="setDay(todayIST())">Today</button>` : ''}

          </div>

        </div>` : isMonth ? `<div class="day-bar stagger" style="--i:0">
          <div class="day-nav">
            <button class="day-btn" onclick="shiftMonth(-1)" title="Previous month">‹ Prev</button>
            <select class="day-date-input" onchange="setMonth(this.value)" aria-label="Select month">
              ${allMos.map(mk => `<option value="${mk}" ${mk===S.month?'selected':''}>${esc(fmtMonth(mk))}</option>`).join('')}
            </select>
            <button class="day-btn" onclick="shiftMonth(1)" title="Next month">Next ›</button>
            ${S.month !== todayIST().slice(0,7) ? `<button class="day-btn" onclick="setMonth(todayIST().slice(0,7))">This Month</button>` : ''}
          </div>
          <div class="day-meta">
            <span><strong>${rows.length}</strong> txns · Avg <strong>${inr(cal.avgDailySpend)}/day</strong> · <strong>${cal.noSpendDays}</strong> no-spend days${cal.bestStreak >= 2 ? ` · <strong style="color:var(--success)">🔥 ${cal.bestStreak}d best streak</strong>` : ''}</span>
          </div>
        </div>` : '';

      // Dynamic Live Signals / Watchlist
      const upBills = (R.upcoming || []).filter(b => Array.isArray(b) && b[3] >= todayIST() && !(b[5]||'').includes('CLEARED')).sort((a,b) => String(a[3]).localeCompare(String(b[3]))).slice(0, 2);
      const unknownCnt = unknownTotal;

      return `<div class="stack">
        ${navBarHTML}
        ${safeSpendBarHTML(rows,df)}<div class="kpi-grid">
          <div class="card card-lift kpi kpi-half kpi-accent kpi-in stagger" style="--i:0;cursor:pointer" onclick="go('transactions',{fTy:'ALL',fCat:'ALL',q:'',qChip:'CREDITS'})" title="View all Money In credits">
            <div class="kpi-head">
              <div class="kpi-title-row">
                <span class="ico-chip ico-green"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 19V5m0 0-7 7m7-7 7 7"/></svg></span>
                <span class="kpi-lbl">Money In</span>
              </div>
              ${isMonth ? (momDelta(kpiInVal, prevDf.moneyIn, false) || bdg(kpiInBdg)) : bdg(kpiInBdg)}
            </div>
            <div class="kpi-val pos" data-count="${kpiInVal}" data-dec="${dec}">${inr(kpiInVal, dec)}</div>
            <div class="kpi-foot"><span class="kpi-meta">${isDay ? `${df.inCount} inflow${df.inCount===1?'':'s'} on ${S.day.slice(5)}` : isMonth ? `${df.inCount} credits in ${mShort(S.month)}` : `Avg ${k(avgInc)}/mo · Sal. ${k(s.sal)}`}</span><span class="kpi-spark">${isDay ? spark(dSer.map(x=>x.inc), 'var(--success)') : spark(ser.map(x=>x.inc), 'var(--success)')}</span></div>
            <div class="kpi-lq-tube"><div class="kpi-lq-fill lqf-green" style="width:${kpiInVal > 0 ? Math.min(100, Math.max(14, Math.round(kpiInVal / Math.max(kpiInVal, kpiSpendVal + kpiEmiVal + kpiInvVal, 1) * 100))) : 0}%"></div></div>
          </div>

          <div class="card card-lift kpi kpi-half kpi-accent kpi-spend stagger" style="--i:1;cursor:pointer" onclick="go('breakdown')" title="View Spending by category">
            <div class="kpi-head">
              <div class="kpi-title-row">
                <span class="ico-chip ico-amber"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg></span>
                <span class="kpi-lbl">Spending</span>
              </div>
              ${isMonth ? (momDelta(kpiSpendVal, prevDf.spend, true) || bdg(kpiSpendBdg)) : bdg(kpiSpendBdg)}
            </div>
            <div class="kpi-val" data-count="${kpiSpendVal}" data-dec="${dec}">${inr(kpiSpendVal, dec)}</div>
            <div class="kpi-foot"><span class="kpi-meta">${isDay ? `${df.spendCount} txn${df.spendCount===1?'':'s'} · Excl. EMIs &amp; Inv` : `Food ${k(foodAmt)} · Shop ${k(shopAmt)}`}</span><span class="kpi-spark">${isDay ? spark(dSer.map(x=>x.out), 'var(--chart-2)') : spark(ser.map(x=>x.out), 'var(--chart-2)')}</span></div>
            <div class="kpi-lq-tube"><div class="kpi-lq-fill lqf-amber" style="width:${kpiSpendVal > 0 ? Math.min(100, Math.max(14, Math.round(kpiSpendVal / Math.max(totalAllocated, 1) * 100))) : 0}%"></div></div>
          </div>

          <div class="card card-lift kpi kpi-half kpi-accent kpi-emi stagger" style="--i:2;cursor:pointer" onclick="go('transactions',{fTy:'Loan EMI',fCat:'ALL',q:''})" title="View Loan EMI payments">
            <div class="kpi-head">
              <div class="kpi-title-row">
                <span class="ico-chip ico-red"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg></span>
                <span class="kpi-lbl">Loan EMIs</span>
              </div>
              ${isMonth ? (momDelta(kpiEmiVal, prevDf.emi, true) || bdg(kpiEmiBdg)) : bdg(kpiEmiBdg)}
            </div>
            <div class="kpi-val ${kpiEmiVal>0?'neg':''}" data-count="${kpiEmiVal}" data-dec="${dec}">${inr(kpiEmiVal, dec)}</div>
            <div class="kpi-foot"><span class="kpi-meta">${isDay ? `${df.emiCount} EMI payment${df.emiCount===1?'':'s'}` : isMonth ? `${df.emiCount} EMI debits in ${mShort(S.month)}` : `${emiCountAll} EMIs · ${emiShare.toFixed(0)}% of salary`}</span></div>
            <div class="kpi-lq-tube"><div class="kpi-lq-fill lqf-rose" style="width:${kpiEmiVal > 0 ? Math.min(100, Math.max(14, Math.round(kpiEmiVal / Math.max(totalAllocated, 1) * 100))) : 0}%"></div></div>
          </div>

          <div class="card card-lift kpi kpi-half kpi-accent kpi-inv stagger" style="--i:3;cursor:pointer" onclick="go('transactions',{fTy:'Investment or savings',fCat:'ALL',q:''})" title="View Investments & SIPs">
            <div class="kpi-head">
              <div class="kpi-title-row">
                <span class="ico-chip ico-blue"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg></span>
                <span class="kpi-lbl">Investments</span>
              </div>
              ${isMonth ? (momDelta(kpiInvVal, prevDf.inv, false) || bdg(kpiInvBdg)) : bdg(kpiInvBdg)}
            </div>
            <div class="kpi-val" data-count="${kpiInvVal}" data-dec="${dec}">${inr(kpiInvVal, dec)}</div>
            <div class="kpi-foot"><span class="kpi-meta">${isDay ? `${df.invCount} investment${df.invCount===1?'':'s'} on ${S.day.slice(5)}` : isMonth ? `${df.invCount} SIP / savings entries` : `${invCountAll} SIP / savings entries`}</span></div>
            <div class="kpi-lq-tube"><div class="kpi-lq-fill lqf-sky" style="width:${kpiInvVal > 0 ? Math.min(100, Math.max(14, Math.round(kpiInvVal / Math.max(totalAllocated, 1) * 100))) : 0}%"></div></div>
          </div>
        </div>

        <div class="qcap-card stagger" style="--i:3">
          ${instantSpendBarHTML()}
          ${quickLogStripHTML()}
        </div>
        ${nextDueStripHTML()}
        ${spendNudgeHTML()}

        ${totalAllocated > 0 ? `<div class="alloc-card stagger" style="--i:4">
          <div class="alloc-head">
            <span class="alloc-title">Outflow Split · Where Every Rupee Went</span>
            <span class="alloc-sub">Total tracked outflow: <strong style="color:var(--foreground)">${inr(totalAllocated, dec)}</strong>${isDay ? '' : ` (Spend ${Math.round(kpiSpendVal/totalAllocated*100)}% · EMIs ${Math.round(kpiEmiVal/totalAllocated*100)}% · Inv ${Math.round(kpiInvVal/totalAllocated*100)}%)`}</span>
          </div>
          <div class="alloc-bar">
            ${allocParts.map(p => `<div class="alloc-seg" style="width:${Math.max(1.5, p.amt/totalAllocated*100).toFixed(2)}%;background:${p.color}" onclick="${p.action}" data-tip="<strong>${esc(p.lbl)}</strong><br>${inr(p.amt, dec)} (${(p.amt/totalAllocated*100).toFixed(1)}%)"></div>`).join('')}
          </div>
          <div class="alloc-leg">
            ${allocParts.map(p => `<span class="alloc-leg-item" onclick="${p.action}"><span class="split-dot" style="background:${p.color}"></span>${esc(p.lbl)} <strong>${k(p.amt)}</strong></span>`).join('')}
          </div>
        </div>` : ''}

        <div class="split-grid stagger" style="--i:5">
          ${buckets.map(b => {
            const pct = kpiSpendVal > 0 ? (b.amt / Math.max(1, spTot) * 100) : 0;
            return `<div class="split-chip" onclick="go('transactions',{fTy:'Expense',fCat:'${esc(b.filterCat)}',q:''})" title="View ${esc(b.lbl)}">
              <div class="split-top"><span>${esc(b.lbl)}</span><span class="split-dot" style="background:${b.color}"></span></div>
              <div class="split-val">${inr(b.amt, dec)}</div>
              <div class="split-sub">${b.cnt} txn${b.cnt===1?'':'s'}${kpiSpendVal > 0 ? ` · ${Math.round(pct)}% of spend` : ''}</div>
              <div class="split-bar"><div class="split-bar-fill" style="width:${Math.min(100, pct).toFixed(1)}%;background:${b.color}"></div></div>
            </div>`;
          }).join('')}
        </div>

        <div class="bento-main">
          <section class="card card-lift stagger" style="--i:6;display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div class="sh">
                <div class="sh-l">
                  <h2>${isDay ? `Daily Cash Flow (${S.cfDays===7?'7':'14'} Days)` : isMonth ? `Monthly Spend Calendar · ${mShort(S.month)}` : 'Monthly Cash Flow'}</h2>
                  <div class="sh-sub">${isDay ? 'Select a bar to inspect that day without changing the range' : isMonth ? 'Daily outflow heat intensity · click any date to drill in' : `${S.inclP2P?'Incl. P2P':'Personal + EMIs'} · ${pName(S.period).split(' (')[0]}`}</div>
                </div>
                <button class="sh-link" onclick="go('trends')">Compare years →</button>
              </div>
${!TXNS.length?'<p class="muted">Add a transaction or import a statement to chart your cash flow.</p>':isDay ? dailyCashFlowSVG(dSer, S.day, 218) : isMonth ? cal.html : cashFlowSVG(ser, 218)}
            </div>
            <div class="cf-strip">
              ${isDay ? `
                <div><div class="cf-stat-k">Day Money In</div><div class="cf-stat-v pos">${inr(df.moneyIn, 2)}</div></div>
                <div><div class="cf-stat-k">Day Total Out</div><div class="cf-stat-v">${inr(df.moneyOut, 2)}</div></div>
                <div><div class="cf-stat-k">14-Day Avg Out</div><div class="cf-stat-v">${inr(avg14Out)}/day</div></div>
              ` : isMonth ? `
                <div style="cursor:pointer" onclick="${cal.peakDay && cal.peakDay.totOut > 0 ? `setDay('${cal.peakDay.iso}')` : ''}"><div class="cf-stat-k">Highest Outflow Day</div><div class="cf-stat-v">${cal.peakDay && cal.peakDay.totOut > 0 ? `${cal.peakDay.d} ${MON[S.month.slice(5,7)]} · ${k(cal.peakDay.totOut)}` : '—'}</div></div>
                <div><div class="cf-stat-k">Avg Daily Spend</div><div class="cf-stat-v">${inr(cal.avgDailySpend)}/day</div></div>
                <div><div class="cf-stat-k">Zero-Outflow Days</div><div class="cf-stat-v pos">${cal.noSpendDays} / ${cal.elapsedDays}</div></div>
              ` : `
                <div><div class="cf-stat-k">Peak Month In</div><div class="cf-stat-v pos">${peakIn?mShort(peakIn.m)+' · '+k(peakIn.inc):'—'}</div></div>
                <div><div class="cf-stat-k">Peak Month Out</div><div class="cf-stat-v">${peakOut?mShort(peakOut.m)+' · '+k(peakOut.out):'—'}</div></div>
                <div><div class="cf-stat-k">Avg Out / Mo</div><div class="cf-stat-v">${inr(avgOut)}</div></div>
              `}
            </div>
          </section>

          <section class="card card-lift stagger" data-donut-scope style="--i:7;display:flex;flex-direction:column">
            <div class="sh">
              <div class="sh-l"><h2>Spending Breakdown</h2><div class="sh-sub">Lifestyle spending only (EMIs &amp; Investments separated above)</div></div>
              <button class="sh-link" onclick="go('breakdown')">All ${spCats.length} →</button>
            </div>
            ${spCats.length === 0 ? `<div class="ios-empty">
              <div class="ios-empty-ico" aria-hidden="true">✓</div>
              <div class="ios-empty-t">Zero spending on ${esc(pName(S.period))}</div>
              <div class="ios-empty-s">Clean day so far — log a spend below or inspect your latest activity.</div>
              
            </div>` : `<div class="cop-seg-wrap">
              <div class="cop-seg-bar">${spTop.map(([lbl,val],i) => `<span class="cop-seg" style="width:${Math.max(3, val/spTot*100).toFixed(1)}%;background:${COLORS[i%COLORS.length]}" title="${esc(lbl)}: ${inr(val)}"></span>`).join('')}</div>
              <div style="padding:8px 0 4px">${donutSVG(spTop, spTot, 148)}</div>
            </div>`}
            <div class="cat-list">
              ${spTop.map(([lbl,val],i) => {
                const pct = val/spTot*100;
                const click = lbl==='Other Categories' ? `go('breakdown')` : `go('transactions',{fCat:'${esc(lbl)}',q:''})`;
                return `<div class="cat-row" data-cat-idx="${i}" onclick="${click}">
                  <div class="cat-top">
                    <span class="cat-lbl"><span class="sw" style="background:${COLORS[i%COLORS.length]}"></span><span class="txt">${esc(lbl)}</span></span>
                    <span class="tab"><strong>${inr(val)}</strong> <span class="muted">${pct.toFixed(0)}%</span></span>
                  </div>
                  <div class="track"><div class="fill" style="--ri:${i};width:${pct.toFixed(1)}%;background:${COLORS[i%COLORS.length]}"></div></div>
                </div>`;
              }).join('')}
            </div>
          </section>
        </div>

        <div class="bento-2">
          ${midMonthCapAlertHTML(budgetMonth())}
        ${budgetPanelHTML(budgetMonth(),S.inclP2P)}
          ${emiTrackerHTML()}
        </div>

        <div class="bento-3">
          <section class="card card-lift stagger" style="--i:8;display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <div class="sh"><div class="sh-l"><h2>Income Sources</h2><div class="sh-sub">Where money comes from</div></div><button class="sh-link" onclick="go('trends')">Trends →</button></div>
              <div class="cat-list" style="margin-top:0;gap:14px">
                ${incTop.length === 0 ? `<div class="muted" style="font-size:12.5px;padding:12px 0">No income entries in this period.</div>` : incTop.map(([lbl,val],i) => `<div class="cat-row" onclick="go('transactions',{fCat:'${esc(lbl==='employer Salary'?'Salary':lbl)}',q:''})">
                  <div class="cat-top"><span class="cat-lbl"><span class="txt">${esc(lbl)}</span></span><span class="tab fw6">${inr(val)}</span></div>
                  <div class="track"><div class="fill" style="--ri:${i};width:${(val/incMax*100).toFixed(1)}%;background:var(--success)"></div></div>
                </div>`).join('')}
              </div>
            </div>
            <div style="margin-top:18px;padding-top:12px;border-top:1px solid var(--border);font-size:12px;display:flex;flex-direction:column;gap:8px" class="muted">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <span>Monthly Salary & Split Rules</span>
                <button class="sh-link" onclick="go('planner');setPlanSub('payday')">Salary Structure →</button>
              </div>
              <div style="display:flex;justify-content:space-between"><span>Bank &amp; Card Balances</span><button class="sh-link" onclick="go('accounts')" style="font-size:12px">Open Cards &amp; Accounts →</button></div>
              ${s.loansIn>0?`<div style="display:flex;justify-content:space-between"><span>Loans disbursed (excl.)</span><strong class="tab">${inr(s.loansIn)}</strong></div>`:''}
            </div>
          </section>

          <section class="card card-lift stagger" style="--i:9">
            <div class="sh"><div class="sh-l"><h2>Live Signals</h2><div class="sh-sub">Bills, limits &amp; items to verify</div></div><button class="sh-link" onclick="go('accounts')">Cards →</button></div>
            <div class="wl-list">
              <div class="wl-row" onclick="go('accounts')">
                <span class="wl-dot" style="background:${ccPct>65?'var(--error)':'var(--warning)'}"></span>
                <div><div class="wl-t">Credit Limit Used</div><div class="wl-s">${inr(R.limit.available_limit,0)} left of ${inr(R.limit.total_limit,0)} shared limit</div></div>
                <span class="wl-v warn">${ccPct.toFixed(0)}%</span>
              </div>
              ${upBills.map(b => `<div class="wl-row" onclick="go('accounts')">
                <span class="wl-dot" style="background:var(--warning)"></span>
                <div><div class="wl-t">${esc(b[0])}</div><div class="wl-s">Due ${esc(b[3])} · ${esc(b[1])}</div></div>
                <span class="wl-v">${typeof b[2] === 'number' ? inr(b[2]) : esc(b[2])}</span>
              </div>`).join('')}
              ${unknownCnt > 0 ? `<div class="wl-row" onclick="go('transactions',{q:'Unknown',fCat:'ALL',fTy:'ALL'})">
                <span class="wl-dot" style="background:var(--chart-2)"></span>
                <div><div class="wl-t">${unknownCnt} Unknown Account Entries</div><div class="wl-s">Click to assign payment account &amp; verify</div></div>
                <span class="wl-v">${unknownCnt}</span>
              </div>` : `<div class="wl-row" onclick="go('transactions',{fCat:'Local Merchants (UPI)',q:''})">
                <span class="wl-dot" style="background:var(--primary)"></span>
                <div><div class="wl-t">Tag Local UPI / P2P</div><div class="wl-s">Click any row to edit &amp; apply rule to all</div></div>
                <span class="wl-v">1-click</span>
              </div>`}
            </div>
          </section>

          <section class="card card-lift stagger" style="--i:10">
            <div class="sh"><div class="sh-l"><h2>${isDay ? 'Day Activity (In & Out)' : isMonth ? `${mShort(S.month)} Activity` : 'Recent Activity'}</h2><div class="sh-sub">${isDay ? `All entries on ${fmtDay(S.day)}` : isMonth ? `Latest ${recent.length} of ${rows.length} entries` : 'Latest 6 (incl. manual)'}</div></div><button class="sh-link" onclick="go('transactions',{q:'',fCat:'ALL'})">All →</button></div>
            <div>
              ${recent.length === 0 ? `<div class="day-empty">
                <div class="day-empty-t">No entries on ${esc(pName(S.period))}</div>
                <div class="day-empty-s">Choose a different day, add an entry or import a statement.</div>
                ${isDay && latDay !== S.day ? `<button class="day-btn" onclick="setDay('${latDay}')">See ${esc(fmtDay(latDay))} →</button>` : ''}
              </div>` : recent.map(t => `<div class="act-row" onclick="go('transactions',{expId:'${t.id}',q:'',fCat:'ALL'})">
                <div class="avatar">${initials(t.mer)}</div>
                <div class="act-info"><div class="act-m">${esc(t.mer)}</div><div class="act-s">${t.d.slice(5)} · ${esc(t.ty === 'Loan EMI' ? 'Loan EMI' : t.ty === 'Investment or savings' ? 'Investment' : t.cat)} · ${esc(t.acc.replace('ICICI Bank ','ICICI '))}</div></div>
                <div class="act-amt ${t.dc==='Credit'?'pos':''}"><div>${t.dc==='Credit'?'+':''}${inr(t.a,2)}</div><div class="act-st">${esc(t.st)}</div></div>
              </div>`).join('')}
            </div>
          </section>
        </div>

        <div class="sync-bar stagger" style="--i:11">
          <span><strong>Local Data Bridge</strong> · Budgets, loan payoffs &amp; manual edits live in this browser</span>
          <div class="sync-actions">
            <button class="day-btn" onclick="exportMCBackup()">Export Backup JSON</button>
            <button class="day-btn" onclick="triggerMCImport()">Import JSON</button>
            <button class="day-btn" onclick="exportMCCSV()">Export CSV</button>
          </div>
        </div>
      </div>`;
    }

    // ---- 2. TRENDS ----
    function renderTrends() {
      const monthView=S.period==='DAY'||S.period==='MONTH'
      const fy=S.period.startsWith('FY')
      const anchor=monthView?pRange(S.period)[0]:S.period==='ALL'?todayIST().slice(0,7):classicPeriod(S.period)[fy?0:1]
      const yr=Number(anchor.slice(0,4))
      const code=fy?'FY:':'YEAR:'
      const current=code+yr, previous=code+(yr-1)
      const y2=classicLabel(current), y1=classicLabel(previous)
      const thisYear=pRows(current), lastYear=pRows(previous)
      const s25=sumRows(lastYear,S.inclP2P),s26=sumRows(thisYear,S.inclP2P)
      const allSer=mSeries(TXNS,S.inclP2P)
      const pSer=mSeries(monthView?thisYear:pRows(),S.inclP2P).reverse()
      const trendsLedgerLbl=monthView?y2+' Year':pName(S.period)
      const [start,end]=classicPeriod(current)
      const now=todayIST().slice(0,7)
      const latestMonth=thisYear.reduce((m,t)=>t.m>m?t.m:m,now)
      const months2=now>=start&&now<=end?(Number(latestMonth.slice(5,7))-Number(start.slice(5,7))+12)%12+1:12
      const avgOut25=s25.out/12,avgOut26=s26.out/months2
      const avgInc25=s25.incAll/12,avgInc26=s26.incAll/months2
      const sumRowsArr = [
        ['Regular Salary (employer)', inr(s25.sal), inr(s26.sal), inr(s25.sal/12), inr(s26.sal/months2), ''],
        ['Total Money In', inr(s25.incAll), inr(s26.incAll), inr(avgInc25), inr(avgInc26), 'pos'],
        ['Loan EMIs Paid', inr(s25.emi), inr(s26.emi), inr(s25.emi/12), inr(s26.emi/months2), 'warn'],
        ['Total Money Out', inr(s25.out), inr(s26.out), inr(avgOut25), inr(avgOut26), ''],
        ['Investments & Gold', inr(s25.inv), inr(s26.inv), inr(s25.inv/12), inr(s26.inv/months2), ''],
        ['Loans Disbursed (excl.)', inr(s25.loansIn), inr(s26.loansIn), '—', '—', 'muted'],
      ];
      return `<div class="stack">
        ${healthScoreHTML()}
        ${netWorthProjHTML()}
        ${yearHeatmapHTML(allSer,yearText(yr))}
        <section class="card card-lift stagger" style="--i:0">
          <div class="sh"><div class="sh-l"><h2>${y1} vs ${y2} Summary</h2><div class="sh-sub">Year totals and monthly averages</div></div>${bdg('Estimate')}</div>
          <div class="desk-only tw"><table>
            <thead><tr><th>Metric</th><th class="num">${y1} (12m)</th><th class="num">${y2} (${months2}m)</th><th class="num">Avg/mo ${y1}</th><th class="num">Avg/mo ${y2}</th></tr></thead>
            <tbody>${sumRowsArr.map(([k,a,b,c,d,cls])=>`<tr><td class="fw6">${k}</td><td class="num ${cls}">${a}</td><td class="num ${cls} fw6">${b}</td><td class="num">${c}</td><td class="num ${cls}">${d}</td></tr>`).join('')}</tbody>
          </table></div>
          <div class="mob-only">${sumRowsArr.map(([k,a,b,c,d,cls])=>`<div class="m-card"><div class="fw6" style="font-size:13px">${k}</div><div class="m-grid2">
            <div><span class="m-k">${y1} Total</span><div class="m-v ${cls}">${a}</div></div>
            <div><span class="m-k">${y2} Total</span><div class="m-v ${cls}">${b}</div></div>
            <div><span class="m-k">Avg/mo ${y1}</span><div class="m-v muted">${c}</div></div>
            <div><span class="m-k">Avg/mo ${y2}</span><div class="m-v muted">${d}</div></div>
          </div></div>`).join('')}</div>
        </section>
        <section class="card card-lift stagger" style="--i:1">
          <div class="sh"><div class="sh-l"><h2>Loan EMI Growth</h2><div class="sh-sub">Monthly payments from your ledger</div></div></div>
          ${emiLineSVG(allSer)}
        </section>
        <section class="card card-lift stagger" style="--i:2">
          <div class="sh"><div class="sh-l"><h2>Month-by-Month Ledger (${trendsLedgerLbl})</h2></div></div>
          <div class="desk-only tw"><table>
            <thead><tr><th>Month</th><th class="num">Money In</th><th class="num">Money Out</th><th class="num">EMIs</th><th class="num">Net</th></tr></thead>
            <tbody>${pSer.map(x=>`<tr><td class="fw6">${mShort(x.m)}${x.m===todayIST().slice(0,7)?' *':''}</td><td class="num pos">${inr(x.inc)}</td><td class="num">${inr(x.out)}</td><td class="num muted">${inr(x.emi)}</td><td class="num fw6 ${x.net>=0?'pos':'neg'}">${inr(x.net)}</td></tr>`).join('')}</tbody>
          </table></div>
          <div class="mob-only">${pSer.map(x=>`<div class="m-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-size:13px">${mShort(x.m)}${x.m===todayIST().slice(0,7)?' *':''}</strong>
              <strong class="tab ${x.net>=0?'pos':'neg'}">${inr(x.net)}</strong>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:4px;font-size:11.5px" class="tab muted">
              <span>In: <b class="pos">${inr(x.inc)}</b></span>
              <span>Out: <b style="color:var(--foreground)">${inr(x.out)}</b></span>
              <span>EMI: <b>${inr(x.emi)}</b></span>
            </div>
          </div>`).join('')}</div>
        </section>
      
        ${mcStudiosHTML()}
      </div>`;
    }

    // ---- 3. BREAKDOWN ----
    function renderBreakdown() {
      const rows = pRows();
      const s = sumRows(rows, S.inclP2P);
      const cats = Object.entries(s.spMap).sort((a,b)=>b[1]-a[1]);
      const totCat = cats.reduce((a,[,v])=>a+v,0) || 1;
      const top6 = cats.slice(0,5); const rest = cats.slice(5).reduce((a,[,v])=>a+v,0);
      if (rest>0) top6.push(['Other', rest]);

      const pf = rows.filter(t => S.payMode==='OUT' ? (t.ty==='Expense'||t.ty==='Loan EMI')&&(S.inclP2P||!P2P_CATS.has(t.cat)) : t.dc==='Credit');
      const pm = {};
      pf.forEach(t => { const nm=t.mer||'Unknown'; if(!pm[nm]) pm[nm]={n:nm,s:0,c:0}; pm[nm].s+=t.a; pm[nm].c++; });
      const topP = Object.values(pm).sort((a,b)=>b.s-a.s).slice(0,15);
      const pMax = topP[0]?.s || 1;

      const _mSub = FIN18.mixSub || 'spending';
      return `<div class="stack">
        <div class="subtab-bar" role="tablist">
          <button class="subtab-btn ${_mSub==='spending'?'on':''}" onclick="setMixSub('spending')">Spending &amp; Leaks</button>
          <button class="subtab-btn ${_mSub==='p2p'?'on':''}" onclick="setMixSub('p2p')">P2P, Cash &amp; Subs</button>
        </div>
        ${_mSub === 'spending' ? `
        <div class="g2">
          <section class="card card-lift stagger" data-donut-scope style="--i:0">
            <div class="sh"><div class="sh-l"><h2>All ${cats.length} Spending Categories</h2><div class="sh-sub">Hover ring or click any category to filter</div></div></div>
            <div style="padding:8px 0">${donutSVG(top6, totCat, 168)}</div>
            <div class="cat-list">
              ${cats.map(([lbl,val],i) => `<div class="cat-row" data-cat-idx="${i}" onclick="go('transactions',{fCat:'${esc(lbl)}',q:''})">
                <div class="cat-top"><span class="cat-lbl"><span class="sw" style="background:${COLORS[i%COLORS.length]}"></span><span class="txt">${esc(lbl)}</span></span><span class="tab"><strong>${inr(val)}</strong> <span class="muted">${(val/totCat*100).toFixed(1)}%</span></span></div>
                <div class="track"><div class="fill" style="--ri:${i};width:${(val/totCat*100).toFixed(1)}%;background:${COLORS[i%COLORS.length]}"></div></div>
              </div>`).join('')}
            </div>
          </section>

          <section class="card card-lift stagger" style="--i:1">
            <div class="sh">
              <div class="sh-l"><h2>Top People &amp; Merchants</h2><div class="sh-sub">Click any payee to search &amp; edit</div></div>
              <div class="pills" style="padding:3px">
                <button class="${S.payMode==='OUT'?'active':''}" style="${S.payMode==='OUT'?'background:var(--card);box-shadow:0 1px 3px rgba(0,0,0,0.1)':''}" onclick="S.payMode='OUT';render()">Paid Out</button>
                <button class="${S.payMode==='IN'?'active':''}" style="${S.payMode==='IN'?'background:var(--card);box-shadow:0 1px 3px rgba(0,0,0,0.1)':''}" onclick="S.payMode='IN';render()">Received</button>
              </div>
            </div>
            <div class="cat-list" style="margin-top:0">
              ${topP.map((p,i) => `<div class="cat-row" onclick="go('transactions',{q:'${esc(p.n)}',fCat:'ALL'})">
                <div class="cat-top"><span class="cat-lbl"><span class="txt">${esc(p.n)}</span> <span class="muted" style="font-weight:500">· ${p.c}x</span></span><span class="tab fw6">${inr(p.s)}</span></div>
                <div class="track"><div class="fill" style="--ri:${i};width:${(p.s/pMax*100).toFixed(1)}%;background:${S.payMode==='OUT'?'var(--chart-2)':'var(--success)'}"></div></div>
              </div>`).join('')}
            </div>
          </section>
        </div>

        <section class="card card-lift stagger" style="--i:2">
<h2>Scheduled commitments</h2>
          ${(() => {
const recs=R.upcoming.map(([n,type,a,d,id])=>[esc(n||type),inr(a),esc(d),pulseData.paid.includes(id)?'Paid':'Scheduled','']);if(!recs.length)return '<p>No upcoming payments.</p>';

            return `<div class="desk-only tw"><table>
              <thead><tr><th>Commitment</th><th class="num">Amount</th><th>Schedule</th><th>Status</th></tr></thead>
              <tbody>${recs.map(([n,a,sc,st,cls])=>`<tr><td class="fw6">${n}</td><td class="num fw6 ${cls}">${a}</td><td>${sc}</td><td>${bdg(st)}</td></tr>`).join('')}</tbody>
            </table></div>
            <div class="mob-only">${recs.map(([n,a,sc,st,cls])=>`<div class="m-card">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                <div class="fw6" style="font-size:12.5px;min-width:0">${n}</div>
                <div class="fw6 tab ${cls}" style="font-size:12.5px;white-space:nowrap;flex-shrink:0">${a}</div>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px">
                <span class="muted" style="font-size:11.5px">${sc}</span>${bdg(st)}
              </div>
            </div>`).join('')}</div>`;
          })()}
        </section>
      
        ${moneyLeakHTML()}
        ` : `
          ${p2pLedgerHTML()}
          ${cashSplitHTML()}
          ${subAuditHTML()}
        `}
      </div>`;
    }
    // ---- 4. ACCOUNTS ----
    function renderAccounts() {
      const pct = R.limit.total_limit?R.limit.used_limit / R.limit.total_limit * 100:0;
      const rc = 2*Math.PI*39;
      const off = rc * (1 - pct/100);
      const _cSub = FIN18.cardsSub || 'accounts';
      return `<div class="stack">
        <div class="subtab-bar" role="tablist">
          <button class="subtab-btn ${_cSub==='accounts'?'on':''}" onclick="setCardsSub('accounts')">Accounts &amp; Radar</button>
          <button class="subtab-btn ${_cSub==='loans'?'on':''}" onclick="setCardsSub('loans')">Loans (Live)</button>
          <button class="subtab-btn ${_cSub==='vault'?'on':''}" onclick="setCardsSub('vault')">Vault &amp; NOCs</button>
        </div>
        ${_cSub === 'accounts' ? `
${pulseData.accounts.length?managedCards():'<button class="btn" onclick="openPulse(&quot;Accounts&quot;)">Set up accounts</button>'}

        ${netWorthCardHTML()}
        ${cashflowForecastHTML()}
        ${cardGuardHTML()}
        <section class="card card-lift stagger" style="--i:5;display:flex;flex-wrap:wrap;align-items:center;gap:24px">
          <svg width="104" height="104" viewBox="0 0 104 104" style="flex-shrink:0">
            <circle cx="52" cy="52" r="39" fill="none" stroke="rgba(148,163,184,0.2)" stroke-width="10"/>
            <circle class="ring-sweep" cx="52" cy="52" r="39" fill="none" stroke="var(--warning)" stroke-width="10" stroke-linecap="round"
              stroke-dasharray="${rc.toFixed(1)}" style="--circ:${rc.toFixed(1)};--off:${off.toFixed(1)}" transform="rotate(-90 52 52)"/>
            <text x="52" y="57" text-anchor="middle" font-size="16" font-weight="800" fill="var(--foreground)">${pct.toFixed(0)}%</text>
          </svg>
          <div style="flex:1;min-width:220px">
            <div style="display:flex;align-items:center;gap:8px"><h2 style="margin:0;font-size:16px;font-weight:800">Combined credit limit</h2>${bdg('Unverified')}</div>
            <div class="muted" style="font-size:12px;margin:4px 0 10px">Across credit cards · As of ${esc(R.limit.as_of_ist)} IST</div>
            <div style="display:flex;gap:24px;flex-wrap:wrap;font-size:13.5px" class="tab">
              <span>Used: <strong>${inr(R.limit.used_limit,2)}</strong></span>
              <span class="pos">Available: <strong>${inr(R.limit.available_limit,2)}</strong></span>
              <span>Limit: <strong>${inr(R.limit.total_limit)}</strong></span>
            </div>
          </div>
        </section>
        ${bankAfterBillsHTML()}
        <section id="upcoming-dues" class="card card-lift stagger" style="--i:5;scroll-margin-top:76px">
          ${(() => {
            const rawDues = getUpcomingDues();
            const dues = [...rawDues].sort((a, b) => Number(isDuePaid(a)) - Number(isDuePaid(b)) || a.days - b.days);
            const remTotal = dues.reduce((s, d) => s + (!isDuePaid(d) && typeof d.amt === 'number' ? d.amt : 0), 0);
            const paidTotal = dues.reduce((s, d) => s + (isDuePaid(d) && typeof d.amt === 'number' ? d.amt : 0), 0);
            const paidCnt = dues.filter(isDuePaid).length;
            const dueBadge = (d) => {
              if (isDuePaid(d)) return `<span class="badge ok">Paid ✓</span>`;
              if (d.days < 0) return `<span class="badge err">${Math.abs(d.days)}d overdue</span>`;
              if (d.days === 0) return `<span class="badge err">Due Today</span>`;
              if (d.days <= 5) return `<span class="badge warn">In ${d.days}d</span>`;
              return `<span class="badge ok">In ${d.days}d</span>`;
            };
            return `<div class="sh">
              <div class="sh-l">
                <h2>Upcoming Bills &amp; Dues (${dues.length - paidCnt} left)</h2>
                <div class="sh-sub">Remaining needed: <strong class="tab" style="color:var(--warning)">${inr(remTotal, 2)}</strong>${paidCnt > 0 ? ` · <span style="color:var(--success)">Paid ${inr(paidTotal, 0)} (${paidCnt}/${dues.length})</span>` : ' · Tap Mark Paid as you clear bills'}</div>
              </div>
              <button class="pl-chip ${isAutoLogDue()?'on':''}" onclick="toggleAutoLogDue()" title="Automatically add transaction to Ledger when you tap Mark Paid">${isAutoLogDue() ? '⚡ Auto-Log ON' : 'Auto-Log OFF'}</button>
            </div>
            <div class="desk-only tw"><table>
              <thead><tr><th>Due Date</th><th>Bill / Lender</th><th>Type</th><th class="num">Amount</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>${dues.map(d => {
                const paid = isDuePaid(d);
                const k = esc(dueKey(d)).replace(/'/g, "\'");
                return `<tr class="${paid ? 'due-paid-row' : ''}">
                  <td class="tab muted" style="white-space:nowrap">${esc(d.due)}</td>
                  <td><div class="fw6">${esc(d.name)}</div>${d.note ? `<div class="muted" style="font-size:11px;max-width:260px">${esc(d.note)}</div>` : ''}</td>
                  <td class="muted">${esc(d.type)}</td>
                  <td class="num fw6 tab ${paid ? 'due-strike' : ''}">${typeof d.amt === 'number' ? inr(d.amt, 2) : '<span class="muted">Unknown</span>'}</td>
                  <td>${dueBadge(d)}</td>
                  <td><button class="due-pay-btn ${paid ? 'paid' : ''}" onclick="toggleDuePaid('${k}')">${paid ? '✓ Paid' : 'Mark Paid'}</button></td>
                </tr>`;
              }).join('')}</tbody>
            </table></div>
            <div class="mob-only">${dues.map(d => {
              const paid = isDuePaid(d);
              const k = esc(dueKey(d)).replace(/'/g, "\'");
              return `<div class="m-card ${paid ? 'due-paid-row' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                  <div style="min-width:0">
                    <div class="fw6" style="font-size:13px">${esc(d.name)}</div>
                    <div class="muted" style="font-size:11px">${esc(d.type)} · Due ${esc(d.due)}</div>
                  </div>
                  <div style="text-align:right;flex-shrink:0">
                    <div class="fw6 tab ${paid ? 'due-strike' : ''}" style="font-size:13.5px">${typeof d.amt === 'number' ? inr(d.amt, 2) : 'Unknown'}</div>
                    <div style="margin-top:3px">${dueBadge(d)}</div>
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:7px">
                  <div class="muted" style="font-size:11px;line-height:1.3;flex:1">${esc(d.note || '')}</div>
                  <button class="due-pay-btn ${paid ? 'paid' : ''}" onclick="toggleDuePaid('${k}')">${paid ? '✓ Paid' : 'Mark Paid'}</button>
                </div>
              </div>`;
            }).join('')}</div>`;
          })()}
        </section>
        ${autopayWatchHTML()}
        <section class="card card-lift stagger" style="--i:6">
          <div class="sh"><div class="sh-l"><h2>All Accounts &amp; Verification Status</h2></div></div>
          <div class="desk-only tw"><table>
            <thead><tr><th>Account / Lender</th><th>Type</th><th class="num">Balance / Due</th><th>Status</th><th>Notes</th></tr></thead>
            <tbody>${R.accounts.map(a=>`<tr><td class="fw6">${esc(a.account)}</td><td class="muted">${esc(a.type)}</td><td class="num fw6">${a.balance_or_due!==''?inr(a.balance_or_due,2):'Unknown'}</td><td>${bdg(a.status)}</td><td class="muted" style="font-size:12px;max-width:280px">${esc(a.notes)}</td></tr>`).join('')}</tbody>
          </table></div>
          <div class="mob-only">${R.accounts.map(a=>`<div class="m-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
              <div style="min-width:0"><div class="fw6" style="font-size:13px">${esc(a.account)}</div><div class="muted" style="font-size:11px">${esc(a.type)}</div></div>
              <div style="text-align:right;flex-shrink:0"><div class="fw6 tab">${a.balance_or_due!==''?inr(a.balance_or_due,2):'Unknown'}</div>${bdg(a.status)}</div>
            </div>
            <div class="muted" style="font-size:11.5px;margin-top:5px;line-height:1.35">${esc(a.notes)}</div>
          </div>`).join('')}</div>
        </section>
        ` : _cSub === 'loans' ? `
          ${loansHubHTML()}
        ` : `
          ${snowballTrackerHTML()}
          ${protectionVaultHTML()}
          ${nocVaultHTML()}
          <div style="display:flex;justify-content:flex-start;margin-top:4px">
            <button onclick="setCardsSub('loans')" class="fin-chip" style="padding:6px 12px;font-size:11.5px;cursor:pointer">← Back to Live Loans</button>
          </div>
        `}
      </div>`;
    }
    // ---- 5. TRANSACTIONS ----
    function renderTx() {
      const q = S.q.trim().toLowerCase();
      const base = pRows();
      const accs = [...new Set(TXNS.map(t=>t.acc))].sort();
      const tys = [...new Set(TXNS.map(t=>t.ty))].sort();
      const cats = [...new Set(TXNS.map(t=>t.cat))].sort();
      const filt = base.filter(t => {
        if (S.fAcc!=='ALL' && t.acc!==S.fAcc) return false;
        if (S.fSt!=='ALL' && t.st!==S.fSt) return false;
        if (S.fTy!=='ALL' && t.ty!==S.fTy) return false;
        if (S.fCat!=='ALL' && t.cat!==S.fCat) return false;
        if (S.qChip === 'CREDITS') {
          if (t.dc !== 'Credit') return false;
        } else if (S.qChip === 'WEEK') {
          const d7 = new Date(todayIST() + 'T00:00:00Z');
          d7.setUTCDate(d7.getUTCDate() - 6);
          if (t.d > todayIST() || t.d < d7.toISOString().slice(0, 10)) return false;
        } else if (S.qChip === 'FOOD') {
          const c = (t.cat + ' ' + t.sub).toLowerCase();
          if (!c.includes('food') && !c.includes('groc') && !c.includes('dining')) return false;
        } else if (S.qChip === 'EMI') {
          if (t.ty !== 'Loan EMI') return false;
        } else if (S.qChip === 'BIG') {
          if (t.a <= (pulseData.assumptions?.large??1000)) return false;
        } else if (S.qChip === 'MANUAL') {
          if (!(t._linked?t.manualOrigin:t._manual)) return false;
        } else if (S.qChip === 'UNCAT') {
          if (t.cat !== 'Uncategorized' && t.st !== 'Needs review') return false;
        }
        if (q && !(t.mer+' '+t.desc+' '+t.cat+' '+t.sub+' '+t.ref+' '+t.id+' '+t.a).toLowerCase().includes(q)) return false;
        return true;
      }).sort((a,b)=>b.d.localeCompare(a.d)||b.id.localeCompare(a.id));
      const shown = filt.slice(0, S.lim);
      const ovCount = Object.keys(txOverrides).length + Object.keys(merchantRules).length;

      return `<div class="stack">
        <section class="card stagger" style="--i:0">
          <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin-bottom:13px;padding-bottom:13px;border-bottom:1px solid var(--border)">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
              <span class="badge b-man">${manualTxns.length} manual</span>
              <span class="badge b-neu">${ovCount} edited/rules</span>
              <span class="badge b-ok" title="Saved on this device">100% Local & Private</span>
              ${(manualTxns.length>0||ovCount>0)?`<button class="btn btn-primary" onclick="copySyncPack()" style="padding:5px 11px;font-size:11.5px">⚡ Copy full backup</button>`:''}
              ${(S.fCat!=='ALL'||S.q||S.qChip!=='ALL')?`<button class="btn" onclick="S.fCat='ALL';S.q='';S.qChip='ALL';render()">Clear filter ✕</button>`:''}
            </div>
            <div class="tx-actions">
              <button class="btn" onclick="openPulse('Ledger','import')" title="Import Bank CSV, Excel (.xlsx/.xls), or PDF statement — 100% local in browser">+ Import Statement</button>

              <button class="btn" onclick="exportCSV()"><span class="p-d">Export </span>CSV</button>
              <button class="btn" onclick="exportJSON()"><span class="p-d">Backup </span><span class="p-m">Save </span>JSON</button>
              <button class="btn" onclick="fullRestore()"><span class="p-d">Import </span><span class="p-m">Load </span>JSON</button>
            </div>
          </div>

          <div class="tx-qchips">
            ${[
              ['ALL', 'All'],
              ['CREDITS', 'Money In'],
              ['WEEK', 'Last 7 days'],
              ['FOOD', 'Food'],
              ['EMI', 'EMIs'],
              ['BIG', '> '+inr(pulseData.assumptions?.large??1000,0)],
              ['MANUAL', 'Manual'],
              ['UNCAT', 'Uncategorized']
            ].map(([k, lbl]) => `<button class="tx-qchip ${S.qChip===k?'on':''}" onclick="S.qChip='${k}';S.lim=50;render()">${lbl}</button>`).join('')}
          </div>
          <div class="tx-filters">
            <input id="txq" class="search" placeholder="Search merchant, amount, UTR, note…" value="${esc(S.q)}"/>
            <select id="txcat" class="sel"><option value="ALL">All Categories</option>${cats.map(c=>`<option value="${esc(c)}" ${S.fCat===c?'selected':''}>${esc(c)}</option>`).join('')}</select>
            <select id="txacc" class="sel"><option value="ALL">All Accounts</option>${accs.map(a=>`<option ${S.fAcc===a?'selected':''}>${esc(a)}</option>`).join('')}</select>
            <select id="txty" class="sel"><option value="ALL">All Types</option>${tys.map(a=>`<option ${S.fTy===a?'selected':''}>${esc(a)}</option>`).join('')}</select>
            <select id="txst" class="sel"><option value="ALL">All Statuses</option>${['Verified','Unverified','Needs review','Manual','Edited'].map(a=>`<option ${S.fSt===a?'selected':''}>${a}</option>`).join('')}</select>
            <span class="muted tab tx-cnt" style="font-size:12px;font-weight:600;margin-left:auto">${filt.length} matches</span>
          </div>

          <div class="tx-d tw"><table>
            <thead><tr><th>Date</th><th>Merchant / Person</th><th>Category</th><th>Account</th><th class="num">Amount</th><th>Status</th></tr></thead>
            <tbody>${shown.map(t=>`<tr class="hov" onclick="S.expId=S.expId==='${t.id}'?null:'${t.id}';render()">
              <td class="tab muted" style="white-space:nowrap">${t.d}</td>
              <td><div class="fw6">${esc(t.mer)}</div><div class="muted" style="font-size:11px">${esc(t.ty)}</div></td>
              <td>${esc(t.cat)}</td><td class="muted" style="white-space:nowrap">${esc(t.acc)}</td>
              <td class="num fw6 ${t.dc==='Credit'?'pos':''}">${t.dc==='Credit'?'+':''}${inr(t.a,2)}</td>
              <td>${bdg(t.st)}</td>
            </tr>` + (S.expId===t.id?`<tr class="tx-expand"><td colspan="6" style="background:rgba(15,118,110,0.055);font-size:12px;padding:13px 16px">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px">
                <div><strong>${t.id}</strong> · ${esc(t.sub||'—')} · ${esc(t.met||'—')} · Ref: ${esc(t.ref||'—')}<div class="muted" style="margin-top:4px">${esc(t.desc||'No description')}</div></div>
                <button class="btn" onclick="event.stopPropagation();openEdit('${t.id}')">✎ Edit / Re-categorize</button>
              </div>
            </td></tr>`:'')).join('')}</tbody>
          </table></div>

          <div class="tx-m">
            ${shown.map(t=>`<div class="txm-row" onclick="S.expId=S.expId==='${t.id}'?null:'${t.id}';render()">
              <div style="display:flex;justify-content:space-between;gap:10px">
                <div style="min-width:0"><div class="fw6">${esc(t.mer)}</div><div class="muted" style="font-size:11px">${t.d} · ${esc(t.cat)}</div></div>
                <div style="text-align:right;display:flex;align-items:center;gap:6px;flex-shrink:0">
                  <div><div class="fw6 tab ${t.dc==='Credit'?'pos':''}">${t.dc==='Credit'?'+':''}${inr(t.a,2)}</div>${bdg(t.st)}</div>
                  ${t._manual ? `<button class="txm-edit-ico" onclick="event.stopPropagation();openEdit('${t.id}')" title="Edit manual entry">✎</button>` : ''}
                </div>
              </div>
              ${S.expId===t.id?`<div class="muted tx-expand" style="font-size:11.5px;margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:8px">
                <span>${esc(t.acc)} · ${esc(t.sub||'—')}<br>${esc(t.desc||'')}</span>
                <div style="display:flex;gap:6px;flex-shrink:0">
                  ${t.st!=='Verified'?`<button class="btn btn-primary" onclick="event.stopPropagation();quickVerifyTxn('${t.id}')" style="padding:6px 10px;font-size:11.5px">✓ Verify</button>`:''}
                  <button class="btn" onclick="event.stopPropagation();openEdit('${t.id}')" style="padding:6px 10px;font-size:11.5px">Edit</button>
                </div>
              </div>`:''}
            </div>`).join('')}
          </div>
          ${filt.length>S.lim?`<div style="text-align:center;margin-top:14px"><button class="btn" onclick="S.lim+=60;render()">Show more (${filt.length-S.lim} left)</button></div>`:''}
        </section>
      
        ${autoTagRulesHTML()}
      </div>`;
    }

    // ---- Modal Logic ----
    let modalCtx = { mode: 'add', id: null, ty: 'Expense', origMer: '' };

    function populateCatSelect(ty, selected) {
      const sel = document.getElementById('m-cat');
      const list = [...(CATS_BY_TYPE[ty] || CATS_BY_TYPE['Expense'])];
      customCats.forEach(c => { if (!list.includes(c)) list.push(c); });
      if (selected && !list.includes(selected)) list.unshift(selected);
      sel.innerHTML = list.map(c => `<option value="${esc(c)}" ${c===selected?'selected':''}>${esc(c)}</option>`).join('') + '<option value="__CUSTOM__">+ Custom category…</option>';
      document.getElementById('m-custom-cat-wrap').style.display = 'none';
      document.getElementById('m-sub-wrap').style.display = 'flex';
    }

    function openAdd() { if(window.pulseLocked?.())return openPulse();
      modalCtx = { mode: 'add', id: null, ty: 'Expense', origMer: '' };
      document.getElementById('modal-title').textContent = 'Add Manual Entry';
      document.getElementById('m-amt').value = '';
      document.getElementById('m-amt').disabled = false;
      document.getElementById('m-date').value = (S.period === 'DAY' ? S.day : todayIST());
      document.getElementById('m-date').disabled = false;
      document.getElementById('m-sub').value = '';
      document.getElementById('m-mer').value = '';
      setAccountOptions(managed()?null:'Cash');
      document.getElementById('m-desc').value = '';
      const sw = document.getElementById('sms-paste-wrap'); if (sw) sw.style.display = 'block';
      const sm = document.getElementById('m-sms'); if (sm) sm.value = '';
      document.getElementById('m-err').style.display = 'none';
      document.getElementById('m-bulk-wrap').style.display = 'none';
      document.getElementById('m-del').style.display = 'none';
      document.getElementById('m-revert').style.display = 'none';
      document.querySelectorAll('#m-type-grid button').forEach(b => b.classList.toggle('active', b.dataset.ty === 'Expense'));
      populateCatSelect('Expense', 'Restaurants & Delivery');
      document.getElementById('modal-bg').classList.add('open');
      setTimeout(() => document.getElementById('m-amt').focus(), 100);
    }

    function quickVerifyTxn(id) { if(pulseData.rows.some(t=>t.id===id))return pulseVerify(id);
      const mIdx = manualTxns.findIndex(x => x.id === id);
      if (mIdx >= 0) {
        manualTxns[mIdx].st = 'Verified';
        lsSet(LS_MANUAL, manualTxns);
      } else {
        txOverrides[id] = Object.assign({}, txOverrides[id] || {}, { st: 'Verified' });
        lsSet(LS_EDITS, txOverrides);
      }
      rebuildTxns();
      render();
      toast('Marked as Verified ✓');
    }

    function quickFillEntry(ty, amt, cat, mer) {
      if (modalCtx) modalCtx.ty = ty;
      document.querySelectorAll('#m-type-grid button').forEach(b => b.classList.toggle('on', b.dataset.ty === ty));
      if (typeof populateCatSelect === 'function') populateCatSelect(ty, cat);
      const aEl = document.getElementById('m-amt'); if (aEl) aEl.value = amt;
      const dEl = document.getElementById('m-date'); if (dEl && !dEl.value) dEl.value = todayIST();
      const merEl = document.getElementById('m-mer'); if (merEl) merEl.value = mer;
      const subEl = document.getElementById('m-sub'); if (subEl) subEl.value = mer;
      toast(`Filled ${mer} (${inr(amt,0)}) — tap Save!`);
    }

    function copySyncPack(){copyFull()}
function openEdit(id) {
 if(pulseData.rows.some(t=>t.id===id&&t.special))return openPulse('Ledger','edit',id)
      const sw = document.getElementById('sms-paste-wrap'); if (sw) sw.style.display = 'none';
      const t = TXNS.find(x => x.id === id);
      if (!t) return;
      modalCtx = { mode: t._manual ? 'edit-manual' : 'edit-base', id, ty: t.ty, origMer: t.mer };
      document.getElementById('modal-title').textContent = t._manual ? 'Edit Manual Entry' : 'Re-categorize Transaction';
      document.getElementById('m-amt').value = t.a;
      document.getElementById('m-amt').disabled = !t._manual;
      document.getElementById('m-date').value = t.d;
      document.getElementById('m-date').disabled = !t._manual;
      document.getElementById('m-sub').value = t.sub || '';
      document.getElementById('m-mer').value = t.mer || '';
      setAccountOptions(t.acc || 'Other');
      document.getElementById('m-desc').value = t.desc || '';
      document.getElementById('m-err').style.display = 'none';
      document.querySelectorAll('#m-type-grid button').forEach(b => b.classList.toggle('active', b.dataset.ty === t.ty));
      populateCatSelect(t.ty, t.cat);

      const sameCnt = BASE_TXNS.filter(b => b.mer.toLowerCase() === (t.mer||'').toLowerCase()).length;
      const bulkWrap = document.getElementById('m-bulk-wrap');
      if (!t._manual && sameCnt > 1) {
        bulkWrap.style.display = 'flex';
        document.getElementById('m-bulk').checked = true;
        document.getElementById('m-bulk-lbl').textContent = `Apply this category to all ${sameCnt} transactions from "${t.mer}"`;
      } else {
        bulkWrap.style.display = 'none';
      }
      document.getElementById('m-del').style.display = t._manual ? 'inline-flex' : 'none';
      document.getElementById('m-revert').style.display = (!t._manual && (txOverrides[id] || merchantRules[t.mer.toLowerCase()])) ? 'inline-flex' : 'none';
      document.getElementById('modal-bg').classList.add('open');
    }

    function closeModal() {
      document.getElementById('modal-bg').classList.remove('open');
      setTimeout(() => {
        document.getElementById('m-amt').disabled = false;
        document.getElementById('m-date').disabled = false;
      }, 220);
    }

    function saveModal() {
      const errEl = document.getElementById('m-err');
      const amt = parseFloat(document.getElementById('m-amt').value);
      const dt = document.getElementById('m-date').value;
      const mer = document.getElementById('m-mer').value.trim();
      const sub = document.getElementById('m-sub').value.trim();
      const acc = document.getElementById('m-acc').value;
      const desc = document.getElementById('m-desc').value.trim();
      let cat = document.getElementById('m-cat').value;
      if (cat === '__CUSTOM__') {
        cat = document.getElementById('m-custom-cat').value.trim();
        if (!cat) { errEl.textContent = 'Enter a custom category name.'; errEl.style.display='block'; return; }
        if (!customCats.includes(cat)) { customCats.push(cat); lsSet(LS_CUSTOM_CATS, customCats); }
      }
      if (!amt || amt <= 0) { errEl.textContent = 'Enter a valid amount greater than ₹0.'; errEl.style.display='block'; return; }
      if (!dt) { errEl.textContent = 'Please select a date.'; errEl.style.display='block'; return; }
      if (!mer) { errEl.textContent = 'Please enter a merchant or person name.'; errEl.style.display='block'; return; }

      const ty = modalCtx.ty;
      const dc = (ty === 'Income' || ty === 'Refund or reversal') ? 'Credit' : 'Debit';

      if(modalCtx.mode==='add'||pulseData.rows.some(t=>t.id===modalCtx.id))return writePulse({ty,a:amt,d:dt,cat,sub,mer,desc,acc},modalCtx.id)
 if (modalCtx.mode === 'add') {
        const entry = {
          id: 'MAN-' + Date.now().toString(36).toUpperCase(),
          d: dt, a: Math.round(amt*100)/100, dc, ty, cat, sub: sub || cat,
          mer, desc: desc || 'Manual entry', acc, met: acc==='Cash'?'Cash':'Manual', ref: '', st: 'Manual'
        };
        manualTxns.unshift(entry);
        lsSet(LS_MANUAL, manualTxns);
        toast(`Added ${inr(entry.a)} under ${cat}`);
      } else if (modalCtx.mode === 'edit-manual') {
        const idx = manualTxns.findIndex(x => x.id === modalCtx.id);
        if (idx >= 0) {
          manualTxns[idx] = { ...manualTxns[idx], d: dt, a: Math.round(amt*100)/100, dc, ty, cat, sub, mer, acc, desc };
          lsSet(LS_MANUAL, manualTxns);
        }
        toast('Manual entry updated');
      } else {
        const bulk = document.getElementById('m-bulk').checked && document.getElementById('m-bulk-wrap').style.display !== 'none';
        if (bulk) {
          merchantRules[modalCtx.origMer.toLowerCase()] = { ty, cat, sub };
          lsSet(LS_RULES, merchantRules);
          toast(`Rule saved: all "${modalCtx.origMer}" → ${cat}`);
        } else {
          txOverrides[modalCtx.id] = { ty, cat, sub, mer, desc, dc };
          lsSet(LS_EDITS, txOverrides);
          toast(`Updated → ${cat}`);
        }
      }
      rebuildTxns();
      closeModal();
      render();
    }

    document.getElementById('add-btn').onclick = openAdd;
    document.getElementById('modal-close').onclick = closeModal;
    document.getElementById('m-cancel').onclick = closeModal;
    document.getElementById('modal-bg').onclick = e => { if (e.target.id === 'modal-bg') closeModal(); };
    document.getElementById('m-save').onclick = saveModal;
    document.getElementById('m-cat').onchange = e => {
      document.getElementById('m-custom-cat-wrap').style.display = e.target.value === '__CUSTOM__' ? 'flex' : 'none';
      document.getElementById('m-sub-wrap').style.display = e.target.value === '__CUSTOM__' ? 'none' : 'flex';
    };
    document.querySelectorAll('#m-type-grid button').forEach(b => b.onclick = () => {
      modalCtx.ty = b.dataset.ty;
      document.querySelectorAll('#m-type-grid button').forEach(x => x.classList.toggle('active', x === b));
      populateCatSelect(modalCtx.ty);
    });
    document.getElementById('m-del').onclick = () => {
 if(pulseData.rows.some(t=>t.id===modalCtx.id))return deletePulse(modalCtx.id)
      manualTxns = manualTxns.filter(x => x.id !== modalCtx.id);
      lsSet(LS_MANUAL, manualTxns);
      rebuildTxns(); closeModal(); render(); toast('Manual entry deleted');
    };
    document.getElementById('m-revert').onclick = () => {
      delete txOverrides[modalCtx.id];
      delete merchantRules[modalCtx.origMer.toLowerCase()];
      lsSet(LS_EDITS, txOverrides); lsSet(LS_RULES, merchantRules);
      rebuildTxns(); closeModal(); render(); toast('Reverted to original category');
    };

    // ---- Export / Import Backup ----
    function dl(name, content, type) {
      try {
        const blob = new Blob([content], { type });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      } catch { toast('Export unavailable in sandbox preview'); }
    }
    function exportJSON(){fullBackup()}
function exportCSV() {
      const hdr = ['ID','Date','Amount','Debit/Credit','Type','Category','Subcategory','Merchant','Account','Status','Notes'];
      const escCsv = v => '"' + String(v??'').replace(/"/g,'""') + '"';
      const lines = [hdr.join(',')].concat(TXNS.map(t => [t.id,t.d,t.a,t.dc,t.ty,t.cat,t.sub,t.mer,t.acc,t.st,t.desc].map(escCsv).join(',')));
      dl('mc_pulse_ledger.csv', lines.join('\n'), 'text/csv');
      toast('CSV exported (' + TXNS.length + ' rows)');
    }
    
const LS_PLAN = 'mc_pulse_planner_v1';
    const DEFAULT_PLAN = {
salary:0,essentials:0,lifestylePct:10,cleared:[],

      risk: 'balanced',      // conservative | balanced | aggressive
      sipOverride: null,     // null => use Investable Surplus
      sipStepUp: 10,         // Annual step-up %
      sipReturn: 12,         // Expected CAGR %
      sipYears: 10,          // Horizon in years
      // Car Goal
carPrice:0,
      carYears: 3,
      carDownPct: 25,
      carRate: 9.2,
      carTenure: 5,
      // House Goal
housePrice:0,
      houseYears: 7,
      houseDownPct: 20,
      houseRate: 8.6,
      houseTenure: 20
    };
    let PLAN = Object.assign({}, DEFAULT_PLAN, lsGet(LS_PLAN, {}) || {});
    function savePlan() { lsSet(LS_PLAN, PLAN); }
        function previewSliderVal(el, fmt) {
      const lbl = el.closest('.pl-field')?.querySelector('.pl-field-val');
      const num = el.parentElement?.querySelector('.pl-num');
      const v = Number(el.value);
      if (num) num.value = v;
      if (!lbl) return;
      if (fmt === 'inr') lbl.textContent = inr(v, 0);
      else if (fmt === 'inrMo') lbl.textContent = inr(v, 0) + '/mo';
      else if (fmt === 'inrShort') lbl.textContent = inrShort(v);
      else if (fmt === 'pct') lbl.textContent = v + '%';
      else if (fmt === 'pctYr') lbl.textContent = v + '% / yr';
      else if (fmt === 'yrs') lbl.textContent = v + ' years';
    }
    function setPlanField(k, v) {
      if(['salary','essentials','carPrice','housePrice'].includes(k))v=Math.max(0,Number(v)||0);
      PLAN[k] = (v === null || v === '') ? null : (isNaN(Number(v)) ? v : Number(v));
      savePlan(); render();
    }
    function setPlanPreset(sal) { PLAN.salary = sal; PLAN.sipOverride = null; savePlan(); render(); }
    function togglePayoffSim(k) { PLAN[k] = !PLAN[k]; savePlan(); render(); }
    function resetPlanner() { PLAN = Object.assign({}, DEFAULT_PLAN); savePlan(); render(); toast('Planner reset to defaults'); }
    function setGoalPreset(type, price, yrs, downPct, rate, tenure) {
      if (type === 'car') {
        PLAN.carPrice = price; PLAN.carYears = yrs; PLAN.carDownPct = downPct; PLAN.carRate = rate; PLAN.carTenure = tenure;
      } else {
        PLAN.housePrice = price; PLAN.houseYears = yrs; PLAN.houseDownPct = downPct; PLAN.houseRate = rate; PLAN.houseTenure = tenure;
      }
      savePlan(); render();
    }

    function calcEMI(principal, annualRate, years) {
      if (principal <= 0 || years <= 0) return 0;
      const r = annualRate / 100 / 12;
      const n = Math.round(years * 12);
      if (r === 0) return principal / n;
      return principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    }
    // Monthly SIP needed to reach target FV in yrs at annualRate
    function calcSIPForTarget(target, annualRate, years) {
      if (target <= 0 || years <= 0) return 0;
      const r = annualRate / 100 / 12;
      const n = Math.round(years * 12);
      if (r === 0) return target / n;
      return target * r / (Math.pow(1 + r, n) - 1);
    }
    // Step-up SIP projection returning yearly points
    function simStepUpSIP(monthlyStart, stepUpPct, annualRate, years) {
      const r = annualRate / 100 / 12;
      let bal = 0, invested = 0, sip = Math.max(0, monthlyStart);
      const pts = [{ yr: 0, inv: 0, val: 0 }];
      for (let y = 1; y <= years; y++) {
        for (let m = 0; m < 12; m++) {
          bal = (bal + sip) * (1 + r);
          invested += sip;
        }
        pts.push({ yr: y, inv: Math.round(invested), val: Math.round(bal) });
        sip *= (1 + stepUpPct / 100);
      }
      return pts;
    }
    function inrShort(v) {
      const a = Math.abs(v);
      if (a >= 1e7) return '₹' + (v / 1e7).toFixed(2) + ' Cr';
      if (a >= 1e5) return '₹' + (v / 1e5).toFixed(2) + ' L';
      return inr(Math.round(v));
    }
    function sipChartSVG(pts) {
      if (!pts.length) return '';
      const W = 540, H = 200, padL = 52, padR = 14, padT = 14, padB = 26;
      const maxY = Math.max(1000, pts[pts.length - 1].val);
      const maxX = Math.max(1, pts.length - 1);
      const x = i => padL + (i / maxX) * (W - padL - padR);
      const y = v => H - padB - (v / maxY) * (H - padT - padB);
      const valLine = pts.map((p, i) => `${i===0?'M':'L'}${x(i).toFixed(1)},${y(p.val).toFixed(1)}`).join(' ');
      const valArea = `${valLine} L${x(maxX).toFixed(1)},${y(0).toFixed(1)} L${x(0).toFixed(1)},${y(0).toFixed(1)} Z`;
      const invLine = pts.map((p, i) => `${i===0?'M':'L'}${x(i).toFixed(1)},${y(p.inv).toFixed(1)}`).join(' ');
      const gridTicks = [0, 0.25, 0.5, 0.75, 1].map(f => {
        const yy = y(maxY * f).toFixed(1);
        return `<line x1="${padL}" y1="${yy}" x2="${W-padR}" y2="${yy}" stroke="var(--border)" stroke-dasharray="3 3" stroke-width="1"/>
          <text x="${padL-6}" y="${Number(yy)+3.5}" text-anchor="end" font-size="9.5" fill="var(--muted-foreground)" font-family="JetBrains Mono,monospace">${inrShort(maxY*f).replace('₹','')}</text>`;
      }).join('');
      const xTicks = pts.filter((_, i) => i === 0 || i === pts.length-1 || (pts.length <= 12 ? i%2===0 : i%5===0))
        .map(p => `<text x="${x(p.yr).toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="9.5" fill="var(--muted-foreground)" font-family="JetBrains Mono,monospace">Y${p.yr}</text>`).join('');
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="SIP wealth growth chart">
        <defs>
          <linearGradient id="sipGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.30"/>
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${gridTicks}
        <path d="${valArea}" fill="url(#sipGrad)"/>
        <path d="${valLine}" fill="none" stroke="var(--primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${invLine}" fill="none" stroke="var(--muted-foreground)" stroke-width="1.8" stroke-dasharray="4 3"/>
        ${xTicks}
        <g transform="translate(${padL+8},${padT+2})">
          <line x1="0" y1="4" x2="14" y2="4" stroke="var(--primary)" stroke-width="2.6"/>
          <text x="18" y="7" font-size="10" fill="var(--foreground)" font-weight="600">Total Corpus</text>
          <line x1="94" y1="4" x2="108" y2="4" stroke="var(--muted-foreground)" stroke-width="1.8" stroke-dasharray="4 3"/>
          <text x="112" y="7" font-size="10" fill="var(--muted-foreground)" font-weight="600">Invested</text>
        </g>
      </svg>`;
    }

function companySalaryCardHTML(curSal){return '<section class="card"><h2>Monthly take-home pay</h2>'+amountControl('Net salary',curSal,'setPlanPreset')+'</section>'}

    const LS_SAL_RULE = 'mc_pulse_sal_rule_v1';
    let SAL_RULE = originalDefaults(LS_SAL_RULE, {
      mode: 'invest40k',      // 'invest40k' | '503020' | '502030' | '402535'
salBasis:0,investTarget:0,

      needsShare: 55          // % of remaining spendable cash allocated to Needs vs Wants
    }, lsGet(LS_SAL_RULE, {}) || {});
    function saveSalRule() { lsSet(LS_SAL_RULE, SAL_RULE); }
    function setSalRuleField(k, v) { SAL_RULE[k] = v; saveSalRule(); render(); }

    function salaryRuleBreakupHTML(activeEMI) {
const sal=Number(SAL_RULE.salBasis)||Number(PLAN.salary)||0;
      const mode = SAL_RULE.mode || 'invest40k';
const invLock=Math.max(0,Math.min(sal,Number(SAL_RULE.investTarget)||0));

      // Compute bucket targets based on selected rule
      let tInv = 0, tEmi = Math.round(activeEMI || 0), tNeeds = 0, tWants = 0, ruleSub = '';
      if (mode === 'invest40k') {
        tInv = invLock;
        const afterInvEmi = Math.max(0, sal - tInv - tEmi);
        tNeeds = Math.round(afterInvEmi * 0.55);
        tWants = Math.max(0, afterInvEmi - tNeeds);
        ruleSub = `Locks ${inr(tInv,0)} into Investments first · deducts live EMIs (${inr(tEmi,0)}) · splits the rest into Needs &amp; Wants`;
      } else {
        const [pNeed, pWant, pInv] = mode === '503020' ? [50, 30, 20] : (mode === '502030' ? [50, 20, 30] : [40, 25, 35]);
        tInv = Math.round(sal * pInv / 100);
        const totalNeedPool = Math.round(sal * pNeed / 100);
        tNeeds = Math.max(0, totalNeedPool - tEmi);
        tWants = Math.max(0, sal - tInv - tEmi - tNeeds);
        ruleSub = `${pNeed}/${pWant}/${pInv} rule: ${pNeed}% Needs+EMIs · ${pWant}% Wants · ${pInv}% Investments`;
      }

      // Compute LIVE actuals for current month (latest month in TXNS, e.g. 2026-12)
      const curMo = todayIST().slice(0, 7);
      const moTxns = TXNS.filter(t => t.d && t.d.startsWith(curMo) && t.dc === 'Debit');
      const NEEDS_CATS = new Set(['Groceries','Mobile & Internet','Electricity & Utilities','Transport & Fuel','Medical & Healthcare','Insurance','Family Support','Education','Home & Personal Care']);
      let actInv = 0, actEmi = 0, actNeeds = 0, actWants = 0;
      moTxns.forEach(t => {
        if (t.ty === 'Investment or savings' || t.cat === 'Investments' || t.cat === 'PF / Retirement' || t.cat === 'Gold & Jewelry') {
          actInv += (Number(t.a) || 0);
        } else if (t.ty === 'Loan EMI' || t.cat === 'Loan & EMI') {
          actEmi += (Number(t.a) || 0);
        } else if (t.ty === 'Expense') {
          if (NEEDS_CATS.has(t.cat)) actNeeds += (Number(t.a) || 0);
          else actWants += (Number(t.a) || 0);
        }
      });

      const totalSpendableCap = tNeeds + tWants;
      const totalSpentExclEmiInv = actNeeds + actWants;
      const dailySafe = Math.round(totalSpendableCap / 30);
      const wantsDaily = Math.round(tWants / 30);

      const buckets = [
        {
          lbl: 'Investments (Pay Yourself First)',
          tag: `${((sal?tInv/sal:0)*100).toFixed(0)}% of salary`,
          cap: tInv,
          spent: actInv,
          color: '#0d9488',
          verb: 'invested',
          leftLbl: actInv >= tInv ? 'Target hit!' : `${inr(tInv - actInv, 0)} left to invest`,
          isGoodOver: true,
          hint: 'SIPs, Index Funds, Gold/Emergency Fund'
        },
        {
          lbl: 'Fixed Loan EMIs (Auto-Debit)',
          tag: `${((sal?tEmi/sal:0)*100).toFixed(0)}% FOIR`,
          cap: tEmi,
          spent: actEmi,
          color: '#f59e0b',
          verb: 'paid',
          leftLbl: actEmi >= tEmi ? 'All EMIs paid' : `${inr(tEmi - actEmi, 0)} left this mo`,
          isGoodOver: false,
          hint: 'Live active loan EMIs'
        },
        {
          lbl: 'Needs & Essentials (Can Spend)',
          tag: `${((sal?tNeeds/sal:0)*100).toFixed(0)}% of salary`,
          cap: tNeeds,
          spent: actNeeds,
          color: '#0284c7',
          verb: 'spent',
          leftLbl: actNeeds <= tNeeds ? `${inr(tNeeds - actNeeds, 0)} left to spend` : `Over by ${inr(actNeeds - tNeeds, 0)}`,
          isGoodOver: false,
          hint: 'Groceries, bills, utilities, fuel, health, family'
        },
        {
          lbl: 'Wants & Guilt-Free Lifestyle',
          tag: `${((sal?tWants/sal:0)*100).toFixed(0)}% · ~${inr(wantsDaily,0)}/day`,
          cap: tWants,
          spent: actWants,
          color: '#8b5cf6',
          verb: 'spent',
          leftLbl: actWants <= tWants ? `${inr(tWants - actWants, 0)} left to spend` : `Over by ${inr(actWants - tWants, 0)}`,
          isGoodOver: false,
          hint: 'Shopping, dining, travel, UPI misc, subscriptions'
        }
      ];

      return `<section class="card card-lift stagger" style="--i:1">
        <div class="sh">
          <div class="sh-l">
            <h2>Salary Split &amp; Spend Tracker</h2>
            <div class="sh-sub">${ruleSub}</div>
          </div>
          <span class="tab" style="font-size:12px;font-weight:700;color:#0d9488">${inr(sal,0)}/mo</span>
        </div>

        <div style="font-size:11px;font-weight:700;color:var(--muted-foreground);text-transform:uppercase;letter-spacing:.04em;margin-bottom:5px">1. Choose Salary</div>
        <div class="fin-pill-row" style="margin-bottom:10px">
<label>Salary basis <input class="inp" type="number" min="0" value="${sal}" onchange="setSalRuleField('salBasis',Math.max(0,+this.value))"></label>

        </div>

        <div style="font-size:11px;font-weight:700;color:var(--muted-foreground);text-transform:uppercase;letter-spacing:.04em;margin-bottom:5px">2. Choose Split Rule</div>
        <div class="fin-pill-row" style="margin-bottom:${mode==='invest40k'?'8px':'12px'}">
          ${[['invest40k','Invest first'],['503020','50 / 30 / 20'],['502030','50 / 20 / 30'],['402535','40 / 25 / 35']].map(([k,lbl]) =>
            `<button class="fin-chip ${mode===k?'on':''}" onclick="setSalRuleField('mode','${k}')">${lbl}</button>`
          ).join('')}
        </div>

        ${mode === 'invest40k' ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:12px">
          <span style="font-size:11.5px;color:var(--muted-foreground);font-weight:600">Lock Investment:</span>
<input type="number" class="inp" min="0" value="${invLock}" aria-label="Investment target" onchange="setSalRuleField('investTarget',Math.max(0,+this.value))">

        </div>` : ''}

        <div style="display:flex;flex-direction:column;gap:10px">
          ${buckets.map(b => {
            const pct = b.cap > 0 ? Math.min(100, (b.spent / b.cap) * 100) : (b.spent > 0 ? 100 : 0);
            const over = b.spent > b.cap;
            const statusColor = b.isGoodOver
              ? (b.spent >= b.cap ? '#16a34a' : '#0d9488')
              : (over ? 'var(--error)' : (pct > 80 ? 'var(--warning)' : '#16a34a'));
            return `<div class="sal-box" style="cursor:pointer" onclick="go('transactions')">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
                <div>
                  <div style="font-size:13px;font-weight:700;color:var(--foreground)">${b.lbl}</div>
                  <div style="font-size:11px;color:var(--muted-foreground);margin-top:1px">${b.hint}</div>
                </div>
                <div style="text-align:right;flex-shrink:0">
                  <div class="tab" style="font-size:15px;font-weight:800;color:var(--foreground)">${inr(b.cap,0)}</div>
                  <div style="font-size:10.5px;color:var(--muted-foreground)">${b.tag}</div>
                </div>
              </div>
              <div class="budget-track" style="margin:8px 0 6px"><div class="emi-prog-fill" style="width:${pct.toFixed(1)}%;height:100%;background:${over && !b.isGoodOver ? 'var(--error)' : b.color}"></div></div>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px">
                <span class="muted">This month (${mShort(curMo)}): <strong class="tab" style="color:var(--foreground)">${inr(b.spent,0)}</strong> ${b.verb}</span>
                <strong class="tab" style="color:${statusColor}">${b.leftLbl}</strong>
              </div>
            </div>`;
          }).join('')}
        </div>

        <div class="sal-box" style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div style="font-size:12px;line-height:1.45">
            <strong style="color:#0d9488">Safe-to-Spend Summary:</strong>
            After locking <strong class="tab">${inr(tInv,0)}</strong> investments + <strong class="tab">${inr(tEmi,0)}</strong> EMIs, you can spend up to
            <strong class="tab">${inr(totalSpendableCap,0)}/mo</strong> (<strong class="tab">~${inr(dailySafe,0)}/day</strong>) on Needs + Wants.
            So far in ${mShort(curMo)}: <strong class="tab" style="color:${totalSpentExclEmiInv>totalSpendableCap?'var(--error)':'#0d9488'}">${inr(totalSpentExclEmiInv,0)}</strong> spent.
          </div>
        </div>
      </section>`;
    }
function toggleLender(i){const mer=getActiveEMILenders()[i]?.mer;if(!mer)return;const keys=new Set(PLAN.cleared||[]);if(keys.has(mer))keys.delete(mer);else keys.add(mer);PLAN.cleared=[...keys];savePlan();render()}
    function renderPlanner() {
      const lenders = getActiveEMILenders();
      const baseEMI = lenders.reduce((s, l) => s + l.latestAmt, 0);
const cleared=new Set(PLAN.cleared||[]);const activeEMI=lenders.filter(l=>!cleared.has(l.mer)).reduce((s,l)=>s+l.latestAmt,0);

const sal=Math.max(0,Number(PLAN.salary)||0);
      const ess = Math.max(0, Number(PLAN.essentials) || 0);
      const lifeAmt = Math.round(sal * (Number(PLAN.lifestylePct) || 0) / 100);
      const investable = sal - activeEMI - ess - lifeAmt;
      const posInv = Math.max(0, investable);
const foir=sal?activeEMI/sal*100:0;
      const foirCls = foir <= 35 ? 'good' : (foir <= 45 ? 'warn' : 'bad');
      const foirColor = foir <= 35 ? 'var(--success,#16a34a)' : (foir <= 45 ? 'var(--warning,#d97706)' : 'var(--error)');
      const emergencyTarget = ess * 6;

      const PROFILES = {
        conservative: [
          { name: 'Liquid / Short-Term Debt', sub: 'Emergency fund & low volatility', pct: 40, color: 'var(--chart-1)' },
          { name: 'Nifty 50 Index Fund', sub: 'Large-cap core equity', pct: 35, color: 'var(--primary)' },
          { name: 'PPF / EPF / FD', sub: 'Tax-efficient stability', pct: 15, color: 'var(--chart-3)' },
          { name: 'Gold ETF / SGB', sub: 'Inflation & hedge', pct: 10, color: 'var(--chart-4)' },
        ],
        balanced: [
          { name: 'Nifty 50 / Flexi-Cap Index', sub: 'Core long-term wealth engine', pct: 55, color: 'var(--primary)' },
          { name: 'Mid-Cap Index / Growth', sub: 'Higher upside (5+ yr horizon)', pct: 15, color: 'var(--chart-2)' },
          { name: 'Debt / Liquid / PPF', sub: 'Stability & emergency cushion', pct: 20, color: 'var(--chart-3)' },
          { name: 'Gold ETF / SGB', sub: 'Portfolio diversifier', pct: 10, color: 'var(--chart-4)' },
        ],
        aggressive: [
          { name: 'Nifty 50 / Flexi-Cap Index', sub: 'Core compounding equity', pct: 50, color: 'var(--primary)' },
          { name: 'Mid & Small-Cap Equity', sub: 'High growth (7+ yr horizon)', pct: 30, color: 'var(--chart-2)' },
          { name: 'Gold ETF / SGB', sub: 'Defensive hedge', pct: 10, color: 'var(--chart-4)' },
          { name: 'Liquid / Emergency Reserve', sub: 'Buffer for dips & bills', pct: 10, color: 'var(--chart-3)' },
        ]
      };
      const split = PROFILES[PLAN.risk] || PROFILES.balanced;

      // SIP calculator
      const sipAmt = PLAN.sipOverride != null ? PLAN.sipOverride : posInv;
      const pts = simStepUpSIP(sipAmt, PLAN.sipStepUp, PLAN.sipReturn, PLAN.sipYears);
      const lastPt = pts[pts.length - 1];
      const estGain = Math.max(0, lastPt.val - lastPt.inv);

      // Car Goal
      const carDown = PLAN.carPrice * PLAN.carDownPct / 100;
      const carLoan = Math.max(0, PLAN.carPrice - carDown);
      const carSIPRate = PLAN.carYears < 5 ? 9 : 11.5;
      const carDownSIP = calcSIPForTarget(carDown, carSIPRate, PLAN.carYears);
      const carEMI = calcEMI(carLoan, PLAN.carRate, PLAN.carTenure);
      const carTotInt = Math.max(0, carEMI * PLAN.carTenure * 12 - carLoan);
      const carFOIR = ((activeEMI + carEMI) / (sal||1)) * 100;
      const carStatus = carFOIR <= 40 ? ['good', 'Comfortable'] : (carFOIR <= 50 ? ['warn', 'Stretched'] : ['bad', 'Above 50% FOIR']);

      // House Goal
      const hDown = PLAN.housePrice * PLAN.houseDownPct / 100;
      const hLoan = Math.max(0, PLAN.housePrice - hDown);
      const hSIPRate = PLAN.houseYears < 5 ? 9 : 12;
      const hDownSIP = calcSIPForTarget(hDown, hSIPRate, PLAN.houseYears);
      const hEMI = calcEMI(hLoan, PLAN.houseRate, PLAN.houseTenure);
      const hTotInt = Math.max(0, hEMI * PLAN.houseTenure * 12 - hLoan);
      const hFOIR = ((activeEMI + hEMI) / (sal||1)) * 100;
      const hStatus = hFOIR <= 40 ? ['good', 'Comfortable'] : (hFOIR <= 50 ? ['warn', 'Stretched'] : ['bad', 'Above 50% FOIR']);

      const _pSubMap = { routine: 'payday', wealth: 'invest' };
      const _pSubRaw = FIN18.planSub || 'payday';
      const _pSub = _pSubMap[_pSubRaw] || (['payday','invest','carhome','goals','tools'].includes(_pSubRaw) ? _pSubRaw : 'payday');
      const _pSteps = [
        ['payday', 'Payday'],
        ['invest', 'Investments'],
        ['carhome', 'Car & House'],
        ['goals', 'Goals'],
        ['tools', 'Debt & Tax']
      ];
      const _pIdx = _pSteps.findIndex(s => s[0] === _pSub);
      const _pPrev = _pIdx > 0 ? _pSteps[_pIdx - 1] : null;
      const _pNext = _pIdx < _pSteps.length - 1 ? _pSteps[_pIdx + 1] : null;
      const _pBar = `<div class="subtab-bar" role="tablist" style="overflow-x:auto;flex-wrap:nowrap;-webkit-overflow-scrolling:touch">
        ${_pSteps.map(([k, lbl]) => `<button class="subtab-btn ${_pSub===k?'on':''}" style="white-space:nowrap;flex:0 0 auto" onclick="setPlanSub('${k}')">${lbl}</button>`).join('')}
      </div>`;
      const _pFooter = `<div class="card card-lift" style="padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px">
        ${_pPrev ? `<button onclick="setPlanSub('${_pPrev[0]}')" class="fin-chip" style="padding:7px 12px;font-size:12px;cursor:pointer">← ${_pPrev[1]}</button>` : `<span></span>`}
        <span style="font-size:11px;color:var(--muted-foreground);font-weight:600">Step ${_pIdx + 1} of ${_pSteps.length}</span>
        ${_pNext ? `<button onclick="setPlanSub('${_pNext[0]}')" class="fin-chip on" style="padding:7px 14px;font-size:12px;cursor:pointer">Next: ${_pNext[1]} →</button>` : `<button onclick="setPlanSub('payday')" class="fin-chip" style="padding:7px 12px;font-size:12px;cursor:pointer">↺ Back to Start</button>`}
      </div>`;

      if (_pSub === 'invest') {
        return `<div class="stack">${_pBar}
          ${wealthGuardHTML()}
          ${assetPortfolioHTML()}
          ${savingsGoalsHTML(posInv)}
          <!-- RIGHT: SIP & Step-Up Wealth Calculator -->
        <section class="card card-lift stagger" style="--i:2">
          <div class="sh">
            <div class="sh-l">
              <h2>SIP &amp; Step-Up Wealth Calculator</h2>
              <div class="sh-sub">See how consistent monthly investing compounds over time</div>
            </div>
            ${PLAN.sipOverride!=null?`<button class="sh-link" onclick="setPlanField('sipOverride',null)">Sync Surplus</button>`:''}
          </div>

          <div class="pl-field">
            <div class="pl-field-top"><label>Monthly SIP ${PLAN.sipOverride==null?'(synced to Investable)':''}</label><span class="pl-field-val">${inr(sipAmt,0)}/mo</span></div>
            <div class="pl-input-row">
              <input type="range" min="0" max="150000" step="1000" value="${Math.min(150000,sipAmt)}" oninput="previewSliderVal(this,'inrMo')" onchange="setPlanField('sipOverride', this.value)" />
              <input class="pl-num" type="number" min="0" step="500" value="${Math.round(sipAmt)}" onchange="setPlanField('sipOverride', this.value)" />
            </div>
          </div>

          <div class="pl-field">
            <div class="pl-field-top"><label>Annual Step-Up (salary hike boost)</label><span class="pl-field-val">${PLAN.sipStepUp}% / yr</span></div>
            <div class="pl-input-row">
              <input type="range" min="0" max="20" step="1" value="${PLAN.sipStepUp}" oninput="previewSliderVal(this,'pctYr')" onchange="setPlanField('sipStepUp', this.value)" />
              <input class="pl-num sm" type="number" min="0" max="30" step="1" value="${PLAN.sipStepUp}" onchange="setPlanField('sipStepUp', this.value)" />
            </div>
          </div>

          <div class="pl-field">
            <div class="pl-field-top"><label>Expected Return (p.a.)</label><span class="pl-field-val">${PLAN.sipReturn}%</span></div>
            <div class="pl-presets" style="margin:2px 0 6px">
              ${[[8,'Conservative 8%'],[11,'Balanced 11%'],[12,'Index 12%'],[14,'Growth 14%']].map(([r,l]) =>
                `<button class="pl-chip ${PLAN.sipReturn===r?'on':''}" onclick="setPlanField('sipReturn',${r})">${l}</button>`
              ).join('')}
            </div>
            <div class="pl-input-row">
              <input type="range" min="6" max="18" step="0.5" value="${PLAN.sipReturn}" oninput="previewSliderVal(this,'pct')" onchange="setPlanField('sipReturn', this.value)" />
              <input class="pl-num sm" type="number" min="4" max="22" step="0.5" value="${PLAN.sipReturn}" onchange="setPlanField('sipReturn', this.value)" />
            </div>
          </div>

          <div class="pl-field">
            <div class="pl-field-top"><label>Investment Horizon</label><span class="pl-field-val">${PLAN.sipYears} years</span></div>
            <div class="pl-input-row">
              <input type="range" min="1" max="25" step="1" value="${PLAN.sipYears}" oninput="previewSliderVal(this,'yrs')" onchange="setPlanField('sipYears', this.value)" />
              <input class="pl-num sm" type="number" min="1" max="35" step="1" value="${PLAN.sipYears}" onchange="setPlanField('sipYears', this.value)" />
            </div>
          </div>

          <div class="pl-kpi-row">
            <div class="pl-kpi"><div class="k-lbl">Total Invested</div><div class="k-val">${inrShort(lastPt.inv)}</div><div class="k-sub">Out of pocket</div></div>
            <div class="pl-kpi good"><div class="k-lbl">Est. Returns</div><div class="k-val">${inrShort(estGain)}</div><div class="k-sub">Compounding</div></div>
            <div class="pl-kpi good"><div class="k-lbl">Final Corpus</div><div class="k-val">${inrShort(lastPt.val)}</div><div class="k-sub">At year ${PLAN.sipYears}</div></div>
          </div>

          <div class="sip-svg-wrap">${sipChartSVG(pts)}</div>
          <div style="font-size:10.5px;color:var(--muted-foreground);margin-top:6px">
            Estimate only — mutual fund returns are market-linked and not guaranteed. Keep tax (LTCG/STCG) and inflation (~6%) in mind.
          </div>
        </section>
          ${_pFooter}
        </div>`;
      }
      if (_pSub === 'carhome') {
        return `<div class="stack">${_pBar}
          <!-- Car & House Goal Planners -->
      <div class="pl-grid-2">
        <section class="card card-lift stagger" style="--i:3">
          <div class="sh">
            <div class="sh-l"><h2>Car Goal Planner</h2><div class="sh-sub">Down payment SIP + loan EMI + affordability</div></div>
            ${sal&&PLAN.carPrice?`<span class="pl-status-pill ${carStatus[0]}">${carStatus[1]} · ${carFOIR.toFixed(0)}% FOIR</span>`:'<span class="pl-status-pill">Enter salary and price</span>'}
          </div>
          <details class="optional-prices"><summary>Try an example scenario</summary><div class="pl-presets"><button class="pl-chip ${PLAN.carPrice===800000?'on':''}" onclick="setGoalPreset('car',800000,2,25,9.0,5)">Hatchback ₹8L</button>
            <button class="pl-chip ${PLAN.carPrice===1200000?'on':''}" onclick="setGoalPreset('car',1200000,3,25,9.2,5)">Compact SUV ₹12L</button>
            <button class="pl-chip ${PLAN.carPrice===1800000?'on':''}" onclick="setGoalPreset('car',1800000,4,25,9.2,5)">Mid SUV ₹18L</button></div></details>
          <div class="pl-field">
            <div class="pl-field-top"><label>On-Road Car Price</label><span class="pl-field-val">${inrShort(PLAN.carPrice)}</span></div>
            <div class="pl-input-row">
              <input type="range" min="0" max="4000000" step="50000" value="${Math.min(4000000,PLAN.carPrice)}" oninput="previewSliderVal(this,'inrShort')" onchange="setPlanField('carPrice', this.value)" />
              <input class="pl-num" type="number" step="25000" value="${PLAN.carPrice}" onchange="setPlanField('carPrice', this.value)" />
            </div>
          </div>
          <div class="pl-grid" style="grid-template-columns:1fr 1fr;gap:10px">
            <div class="pl-field"><div class="pl-field-top"><label>Buy in (yrs)</label><span class="pl-field-val">${PLAN.carYears}y</span></div>
              <input type="number" class="pl-num" style="width:100%" min="1" max="10" step="1" value="${PLAN.carYears}" onchange="setPlanField('carYears',this.value)"/></div>
            <div class="pl-field"><div class="pl-field-top"><label>Down Pmt %</label><span class="pl-field-val">${PLAN.carDownPct}%</span></div>
              <input type="number" class="pl-num" style="width:100%" min="10" max="80" step="5" value="${PLAN.carDownPct}" onchange="setPlanField('carDownPct',this.value)"/></div>
            <div class="pl-field"><div class="pl-field-top"><label>Loan Rate %</label><span class="pl-field-val">${PLAN.carRate}%</span></div>
              <input type="number" class="pl-num" style="width:100%" min="6" max="15" step="0.1" value="${PLAN.carRate}" onchange="setPlanField('carRate',this.value)"/></div>
            <div class="pl-field"><div class="pl-field-top"><label>Loan Tenure</label><span class="pl-field-val">${PLAN.carTenure}y</span></div>
              <input type="number" class="pl-num" style="width:100%" min="1" max="7" step="1" value="${PLAN.carTenure}" onchange="setPlanField('carTenure',this.value)"/></div>
          </div>
          <div class="pl-goal-out">
            <div class="pl-kpi"><div class="k-lbl">Down Payment Needed</div><div class="k-val">${inrShort(carDown)}</div><div class="k-sub">${PLAN.carDownPct}% upfront</div></div>
            <div class="pl-kpi good"><div class="k-lbl">SIP for Down Payment</div><div class="k-val">${inr(Math.round(carDownSIP),0)}/mo</div><div class="k-sub">@ ${carSIPRate}% est. return</div></div>
            <div class="pl-kpi warn"><div class="k-lbl">Future Car EMI</div><div class="k-val">${inr(Math.round(carEMI),0)}/mo</div><div class="k-sub">Loan ${inrShort(carLoan)}</div></div>
            <div class="pl-kpi"><div class="k-lbl">Total Loan Interest</div><div class="k-val">${inrShort(carTotInt)}</div><div class="k-sub">Over ${PLAN.carTenure} yrs</div></div>
          </div>
        </section>

        <section class="card card-lift stagger" style="--i:4">
          <div class="sh">
            <div class="sh-l"><h2>House Goal Planner</h2><div class="sh-sub">Down payment SIP + home loan EMI + affordability</div></div>
            ${sal&&PLAN.housePrice?`<span class="pl-status-pill ${hStatus[0]}">${hStatus[1]} · ${hFOIR.toFixed(0)}% FOIR</span>`:'<span class="pl-status-pill">Enter salary and price</span>'}
          </div>
          <details class="optional-prices"><summary>Try an example scenario</summary><div class="pl-presets"><button class="pl-chip ${PLAN.housePrice===4500000?'on':''}" onclick="setGoalPreset('house',4500000,5,20,8.6,20)">1/2BHK ₹45L</button>
            <button class="pl-chip ${PLAN.housePrice===6500000?'on':''}" onclick="setGoalPreset('house',6500000,7,20,8.6,20)">2BHK ₹65L</button>
            <button class="pl-chip ${PLAN.housePrice===10000000?'on':''}" onclick="setGoalPreset('house',10000000,8,20,8.6,20)">3BHK ₹1 Cr</button></div></details>
          <div class="pl-field">
            <div class="pl-field-top"><label>Property Price (incl. Reg.)</label><span class="pl-field-val">${inrShort(PLAN.housePrice)}</span></div>
            <div class="pl-input-row">
              <input type="range" min="0" max="20000000" step="250000" value="${Math.min(20000000,PLAN.housePrice)}" oninput="previewSliderVal(this,'inrShort')" onchange="setPlanField('housePrice', this.value)" />
              <input class="pl-num" type="number" step="100000" value="${PLAN.housePrice}" onchange="setPlanField('housePrice', this.value)" />
            </div>
          </div>
          <div class="pl-grid" style="grid-template-columns:1fr 1fr;gap:10px">
            <div class="pl-field"><div class="pl-field-top"><label>Buy in (yrs)</label><span class="pl-field-val">${PLAN.houseYears}y</span></div>
              <input type="number" class="pl-num" style="width:100%" min="1" max="15" step="1" value="${PLAN.houseYears}" onchange="setPlanField('houseYears',this.value)"/></div>
            <div class="pl-field"><div class="pl-field-top"><label>Down Pmt %</label><span class="pl-field-val">${PLAN.houseDownPct}%</span></div>
              <input type="number" class="pl-num" style="width:100%" min="10" max="50" step="5" value="${PLAN.houseDownPct}" onchange="setPlanField('houseDownPct',this.value)"/></div>
            <div class="pl-field"><div class="pl-field-top"><label>Loan Rate %</label><span class="pl-field-val">${PLAN.houseRate}%</span></div>
              <input type="number" class="pl-num" style="width:100%" min="6" max="13" step="0.1" value="${PLAN.houseRate}" onchange="setPlanField('houseRate',this.value)"/></div>
            <div class="pl-field"><div class="pl-field-top"><label>Loan Tenure</label><span class="pl-field-val">${PLAN.houseTenure}y</span></div>
              <input type="number" class="pl-num" style="width:100%" min="5" max="30" step="1" value="${PLAN.houseTenure}" onchange="setPlanField('houseTenure',this.value)"/></div>
          </div>
          <div class="pl-goal-out">
            <div class="pl-kpi"><div class="k-lbl">Down Payment Needed</div><div class="k-val">${inrShort(hDown)}</div><div class="k-sub">${PLAN.houseDownPct}% upfront</div></div>
            <div class="pl-kpi good"><div class="k-lbl">SIP for Down Payment</div><div class="k-val">${inr(Math.round(hDownSIP),0)}/mo</div><div class="k-sub">@ ${hSIPRate}% est. return</div></div>
            <div class="pl-kpi warn"><div class="k-lbl">Future Home EMI</div><div class="k-val">${inr(Math.round(hEMI),0)}/mo</div><div class="k-sub">Loan ${inrShort(hLoan)}</div></div>
            <div class="pl-kpi"><div class="k-lbl">Total Loan Interest</div><div class="k-val">${inrShort(hTotInt)}</div><div class="k-sub">Over ${PLAN.houseTenure} yrs</div></div>
          </div>
        </section>
      </div>
          ${_pFooter}
        </div>`;
      }
      if (_pSub === 'goals') {
        return `<div class="stack">${_pBar}
          ${goalBucketsHTML()}
          ${milestonePlannerHTML()}
          ${_pFooter}
        </div>`;
      }
      if (_pSub === 'tools') {
        return `<div class="stack">${_pBar}
          ${prepaySimHTML()}
          ${taxOptimizerHTML()}
          ${salaryOfferHTML()}
          ${buyVsInvestHTML()}
          ${settingsVaultHTML()}
          ${_pFooter}
        </div>`;
      }
      return `<div class="stack">${_pBar}
        ${companySalaryCardHTML(sal)}
        ${salaryRuleBreakupHTML(activeEMI)}
        ${paydayRoutineHTML()}
        ${paydayChecklistHTML(sal, activeEMI)}
        <!-- LEFT: Salary & Cash-Flow Allocator -->
        <section class="card card-lift stagger" style="--i:1">
          <div class="sh">
            <div class="sh-l">
              <h2>Salary &amp; Cash-Flow Allocator</h2>
<div class="sh-sub">Use your monthly take-home pay</div>
            </div>
            <button class="sh-link" onclick="resetPlanner()">Reset</button>
          </div>

          <div class="pl-presets">

          </div>

          <div class="pl-field">
            <div class="pl-field-top"><label>Monthly Take-Home Salary</label><span class="pl-field-val">${inr(sal)}</span></div>
            <div class="pl-input-row">
              <input type="range" min="0" max="300000" step="1000" value="${Math.min(300000,sal)}" oninput="previewSliderVal(this,'inr')" onchange="setPlanField('salary', this.value)" />
              <input class="pl-num" type="number" min="0" step="500" value="${sal}" onchange="setPlanField('salary', this.value)" />
            </div>
          </div>

          <div class="pl-field">
            <div class="pl-field-top"><label>Monthly Essentials (Rent, Food, Bills)</label><span class="pl-field-val">${inr(ess)}</span></div>
            <div class="pl-input-row">
              <input type="range" min="0" max="100000" step="500" value="${Math.min(100000,ess)}" oninput="previewSliderVal(this,'inr')" onchange="setPlanField('essentials', this.value)" />
              <input class="pl-num" type="number" min="0" step="500" value="${ess}" onchange="setPlanField('essentials', this.value)" />
            </div>
          </div>

          <div class="pl-field">
            <div class="pl-field-top"><label>Lifestyle / Personal (% of salary)</label><span class="pl-field-val">${PLAN.lifestylePct}% (${inr(lifeAmt)})</span></div>
            <div class="pl-input-row">
              <input type="range" min="0" max="35" step="1" value="${PLAN.lifestylePct}" oninput="previewSliderVal(this,'pct')" onchange="setPlanField('lifestylePct', this.value)" />
              <input class="pl-num sm" type="number" min="0" max="50" step="1" value="${PLAN.lifestylePct}" onchange="setPlanField('lifestylePct', this.value)" />
            </div>
          </div>

          <div class="pl-toggles">
${lenders.map((l,i)=>'<button class="pl-toggle '+(cleared.has(l.mer)?'on':'')+'" onclick="toggleLender('+i+')">'+(cleared.has(l.mer)?'✓ ':'+ ')+esc(l.mer)+' · '+inr(l.latestAmt)+'</button>').join('')||'No active EMIs'}

          </div>

          <div class="pl-kpi-row">
            <div class="pl-kpi ${foirCls}"><div class="k-lbl">Active EMIs</div><div class="k-val">${inr(activeEMI,0)}</div><div class="k-sub">${sal?foir.toFixed(1)+"% of salary":"Set your salary"}</div></div>
            <div class="pl-kpi ${investable>=0?'good':'bad'}"><div class="k-lbl">Investable / mo</div><div class="k-val">${inr(investable,0)}</div><div class="k-sub">${!sal?'Set your salary':investable>0?'Available after allocations':investable<0?'Shortfall':'Fully allocated'}</div></div>
            <div class="pl-kpi"><div class="k-lbl">6-Mo Emergency</div><div class="k-val">${inrShort(emergencyTarget)}</div><div class="k-sub">Target buffer</div></div>
          </div>

          <div class="foir-wrap" ${sal?"":"hidden"}>
            <div class="foir-lbl"><span>EMI load · 40% reference</span><strong style="color:${foirColor};font-family:'JetBrains Mono',monospace">${foir.toFixed(1)}%</strong></div>
            <div class="foir-track"><div class="foir-fill" style="width:${Math.min(100,foir).toFixed(1)}%;background:${foirColor}"></div><div class="foir-safe-mark" title="40% reference"></div></div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px">
            <span style="font-size:12px;font-weight:700">Suggested Investment Split</span>
            <div style="display:flex;gap:5px">
              ${['conservative','balanced','aggressive'].map(r =>
                `<button class="pl-chip ${PLAN.risk===r?'on':''}" onclick="setPlanField('risk','${r}')">${r[0].toUpperCase()+r.slice(1)}</button>`
              ).join('')}
            </div>
          </div>
          <div class="alloc-list">
            ${split.map(it => {
              const a = Math.round(posInv * it.pct / 100);
              return `<div class="alloc-row">
                <span class="alloc-name">${it.name}</span>
                <span class="alloc-amt">${inr(a,0)}/mo</span>
                <span class="alloc-sub">${it.sub}</span>
                <span class="alloc-pct">${it.pct}%</span>
                <div class="alloc-bar"><div class="alloc-bar-fill" style="width:${it.pct}%;background:${it.color}"></div></div>

      </div>`;
            }).join('')}
          </div>
        </section>
        ${_pFooter}
      </div>`;
    }
    const TITLES = {
      home: [() => S.period === 'DAY' ? 'Daily Pulse' : S.period === 'MONTH' ? 'Monthly Pulse' : 'Money Overview', () => `${pName(S.period)} · INR (₹) · IST`],
      trends: ['Trends & Pace', () => `Year comparison · ${pName(S.period)}`],
      breakdown: ['Spending Mix', () => `${pName(S.period)} · ${S.inclP2P ? 'Incl. P2P' : 'Excl. P2P'}`],
      accounts: ['Cards & Accounts', () => 'Bank balance, credit limits & upcoming bills'],
      transactions: ['Full Ledger', () => `${pName(S.period)} · Click any row to edit or tag`],
      planner: ['Salary & Goal Planner', () => 'Allocate income, grow SIPs & plan Car or House'],
    };

    let firstPaint = true;
    function render() { if(window.pulseLocked?.())return;
      const _prevY=window.scrollY;
      tip.classList.remove('on');
      document.querySelectorAll('#tabs-desk button, #tabs-mob button').forEach(b => b.classList.toggle('active', b.dataset.t === S.tab));
      updatePeriods()
      const pb = document.getElementById('p2p-toggle');
      pb.classList.toggle('on', S.inclP2P);
      pb.setAttribute('aria-pressed', String(S.inclP2P));
      const setLabel=(id,value)=>{const el=document.getElementById(id);if(el.textContent!==value)el.textContent=value};
      setLabel('p2p-lbl',S.inclP2P?'Showing P2P':'Hiding P2P');
      setLabel('page-title',typeof TITLES[S.tab][0] === 'function' ? TITLES[S.tab][0]() : TITLES[S.tab][0]);
      setLabel('page-sub',TITLES[S.tab][1]());
      const showPills = (S.tab === 'home' || S.tab === 'breakdown' || S.tab === 'transactions');
      const showP2P = (S.tab === 'home' || S.tab === 'trends' || S.tab === 'breakdown' || S.tab === 'transactions');
      const p2pWrap = document.querySelector('.subbar-p2p');
      const pillsWrap = document.getElementById('subbar-pills');
      if (p2pWrap) p2pWrap.style.display = showP2P ? '' : 'none';
      if (pillsWrap) pillsWrap.style.display = showPills ? '' : 'none';

      const app = document.getElementById('app');
      const _sameTab = (window.__mcLastTab === S.tab);
      window.__mcLastTab = S.tab;
      
const _prevH = _sameTab && _prevY ? app.offsetHeight : 0;
      if (_prevH > 0) app.style.minHeight = _prevH + 'px';
const markup = S.tab==='home'?window.pulseMarkup(renderHome):({trends:renderTrends, breakdown:renderBreakdown, accounts:renderAccounts, transactions:renderTx, planner:renderPlanner})[S.tab]();
window.paintDashboard(app,markup,_sameTab&&S.tab==='home'&&['DAY','MONTH'].includes(S.period));
      if (_sameTab && _prevY > 0) {
        window.scrollTo(0, _prevY);
        requestAnimationFrame(() => {
          app.style.minHeight = '';
          window.scrollTo(0, _prevY);
        });
      } else {
        app.style.minHeight = '';
      }
      window.bindPulseTabs?.();bindTips(app);
      bindInteractiveCharts(app);
      bindMobileSwipe(app);
      
      if(!window.pulsePatched)requestAnimationFrame(() => syncSlidingPills(firstPaint));
      firstPaint = false;

      if (S.tab === 'transactions') {
        const qi = document.getElementById('txq');
        qi.oninput = e => { S.q=e.target.value; S.lim=50; render(); const n=document.getElementById('txq'); n.focus(); n.setSelectionRange(n.value.length,n.value.length); };
        document.getElementById('txcat').onchange = e => { S.fCat=e.target.value; S.lim=50; render(); };
        document.getElementById('txacc').onchange = e => { S.fAcc=e.target.value; S.lim=50; render(); };
        document.getElementById('txty').onchange = e => { S.fTy=e.target.value; S.lim=50; render(); };
        document.getElementById('txst').onchange = e => { S.fSt=e.target.value; S.lim=50; render(); };
      }
    }

    document.querySelectorAll('#tabs-desk button, #tabs-mob button').forEach(b => b.onclick = () => pulseRoute(b.dataset.t,()=>{ S.tab=b.dataset.t; render(); window.scrollTo({top:0,behavior:'instant'}); }));
    for(const b of periodBar.querySelectorAll('button'))b.onclick=()=>choosePeriod(b.dataset.p)
    document.getElementById('p2p-toggle').onclick = () => { S.inclP2P=!S.inclP2P; render(); };
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.getElementById('modal-bg').classList.contains('open')) closeModal();
      if (e.key === '/' && S.tab === 'transactions' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'SELECT') {
        e.preventDefault(); const qi = document.getElementById('txq'); if (qi) qi.focus();
      }
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => syncSlidingPills(true));
    }
    // First render runs after publish loads the ledger.
