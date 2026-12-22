/* ============================================================================
   trait2.js ── 資質徹底解説シリーズ・第2骨（5画面版）の共通スクリプト
   2026-09-05 きょう（図解・デザイン担当）

   trait.js から変えたのは2つ。
   ・バルコニー／地下室のメーター（塗ったバー2本）を捨て、数字と一文だけにした
   ・右stickyの目次に「いま読んでいる章」を出した。交差判定ではなく
     「見出しの線を最後に越えた章」を採る（最終章を過ぎても消えないため）

   守っていること（第1骨から継続）
   ・JSが無くても全文が読める。断定しない。人を規定する文は作らない
   ・width のアニメは使わない（doc-check の走行中ガード）
   ========================================================================= */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ---- ① バルコニー／地下室 ------------------------------------------- */
  var wrap = document.querySelector('[data-bb]');
  if (wrap) {
    var boxes = wrap.querySelectorAll('input[type="checkbox"][data-side]');
    var numBal = wrap.querySelector('[data-num="bal"]');
    var numBas = wrap.querySelector('[data-num="bas"]');
    var say = wrap.querySelector('[data-say]');

    var total = { bal: 0, bas: 0 };
    Array.prototype.forEach.call(boxes, function (b) { total[b.dataset.side]++; });

    /* 出方の読み。主語は「ここ最近」であって、人ではない */
    function read(bal, bas) {
      if (bal + bas === 0) {
        return 'まだ印がついていません。ここ1〜2週間を思い出しながら、心当たりのある行に触れてみてください。';
      }
      if (!bas) return '日なた側に印がつきました。どんな場所で、誰といるときに、この力を使えましたか？';
      if (!bal) return '地下室側に印がつきました。少し疲れているのかも。下のヒントから、楽になれそうなものをひとつどうぞ。';
      return 'どちらにも印がつきました。力を出しやすかった日と、ちょっと疲れた日。何が違ったかな？';
    }

    function update() {
      var n = { bal: 0, bas: 0 };
      Array.prototype.forEach.call(boxes, function (b) { if (b.checked) n[b.dataset.side]++; });
      if (numBal) numBal.textContent = n.bal + ' / ' + total.bal;
      if (numBas) numBas.textContent = n.bas + ' / ' + total.bas;
      if (say) say.textContent = read(n.bal, n.bas);
    }

    Array.prototype.forEach.call(boxes, function (b) { b.addEventListener('change', update); });
    update();
  }

  /* ---- ② ワーク欄の下書きを、この端末にだけ残す ------------------------ */
  var work = document.querySelector('[data-work]');
  if (work) {
    var key = 'trait-work-' + (work.dataset.work || 'x') + '-';
    var fields = work.querySelectorAll('textarea[id]');
    var note = work.querySelector('[data-save-note]');

    var store = (function () {
      try {
        var t = '__t'; window.localStorage.setItem(t, '1'); window.localStorage.removeItem(t);
        return window.localStorage;
      } catch (e) { return null; }
    })();

    if (store) {
      Array.prototype.forEach.call(fields, function (f) {
        try { var v = store.getItem(key + f.id); if (v) f.value = v; } catch (e) { /* 諦める */ }
        f.addEventListener('input', function () {
          try {
            store.setItem(key + f.id, f.value);
            if (note) note.textContent = 'この端末に下書きを残しました（サーバーには送っていません）';
          } catch (e) { /* 容量切れ等。書けなくても入力は止めない */ }
        });
      });
      if (note) note.textContent = '書いた内容は、この端末のブラウザにだけ残ります';
    }

    // 印刷は⑤の書き込み欄だけ。5画面ぜんぶ刷ると紙が増える
    var printBtn = work.querySelector('[data-print]');
    if (printBtn) printBtn.addEventListener('click', function () {
      var body = document.body;
      var off = function () { body.classList.remove('print-work'); };
      body.classList.add('print-work');
      window.addEventListener('afterprint', off, { once: true });
      window.addEventListener('focus', off, { once: true });
      window.print();
    });

    var clearBtn = work.querySelector('[data-clear]');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      if (!window.confirm('書いた' + fields.length + 'つの欄を消します。よろしいですか。')) return;
      Array.prototype.forEach.call(fields, function (f) {
        f.value = '';
        if (store) { try { store.removeItem(key + f.id); } catch (e) { /* 諦める */ } }
      });
      if (note) note.textContent = '消しました';
    });
  }

  /* ---- ③ 目次に、いま読んでいる章を出す ------------------------------- */
  /* 交差しているかで決めると、最後の章を過ぎた瞬間（フッター手前）に
     どれも交差せず現在地が消える。「見出しの線を最後に越えた章」を採る。 */
  var links = document.querySelectorAll('.toc a[href^="#"]');
  if (links.length) {
    var items = [];
    Array.prototype.forEach.call(links, function (a) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el) { items.push({ a: a, el: el }); }
    });
    var ticking = false;

    function mark() {
      ticking = false;
      if (!items.length) return;
      var line = window.innerHeight * 0.3;   // 画面の上から3割を「いま読んでいる線」とする
      var here = items[0];
      items.forEach(function (it) {
        if (it.el.getBoundingClientRect().top <= line) { here = it; }
      });
      items.forEach(function (it) { it.a.classList.toggle('is-here', it === here); });
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(mark);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    mark();
  }
})();

/* 選んだあるあると一言を端末内で画像にする */
(()=>{
 const host=document.querySelector('#keepsake');
 if(!host)return;
 const trait=document.querySelector('#ttl').textContent;
 const entries=[...document.querySelectorAll('#s1 .aru > li')];
 const selected=new Set();
 const face=new Image();
 host.innerHTML='<h3>わたしの資質カード</h3><p role="status"></p><label>自分にひとこと <input maxlength="48" placeholder="例：今日も好奇心のままに！"></label><canvas width="900" height="900" role="img"></canvas><button class="heart">カードを画像で保存</button>';
 const canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d'),note=host.querySelector('input');
 function draw(){
  const lines=[];
  function wrap(str,color,font){
   ctx.font=font;let line='';
   for(const c of str){if(ctx.measureText(line+c).width>748){lines.push({line,color,font});line=''}line+=c}
   lines.push({line,color,font,end:true});
  }
  const status=host.querySelector('[role=status]');
  status.textContent=selected.size?'「私も！」が '+selected.size+' つ集まったよ':'「私も！」を押すと、このカードが変わるよ。';
  const texts=selected.size?[...selected].map(i=>'♥  '+entries[i].querySelector('b').textContent.trim()):[document.querySelector('.meaning').textContent];
  texts.forEach(t=>wrap(t,'#503a39','500 36px sans-serif'));
  if(note.value.trim())wrap(note.value,'#a53658','bold 38px sans-serif');
  canvas.height=450+lines.length*56+lines.filter(r=>r.end).length*18;
  canvas.setAttribute('aria-label',[trait,...texts,note.value].join(' '));
  ctx.fillStyle='#ffdde4';ctx.fillRect(0,0,900,canvas.height);
  ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.roundRect(26,26,848,canvas.height-52,36);ctx.fill();
  if(face.naturalWidth){const h=Math.min(face.naturalHeight,face.naturalWidth*328/758);ctx.drawImage(face,0,(face.naturalHeight-h)*.3,face.naturalWidth,h,160,47,580,580*h/face.naturalWidth)}
  ctx.fillStyle='#a53658';ctx.textAlign='center';ctx.font='bold 48px sans-serif';ctx.fillText('わたしの'+trait,450,357,780);
  let y=422;ctx.textAlign='left';
  for(const r of lines){ctx.font=r.font;ctx.fillStyle=r.color;ctx.fillText(r.line,76,y);y+=r.end?74:56}
  ctx.fillStyle='#795a57';ctx.textAlign='center';ctx.font='28px sans-serif';ctx.fillText('おけもん式ストレングス入門',450,canvas.height-54);
 }
 face.onload=draw;face.src=document.querySelector('.trait-art--cover img').src;
 note.oninput=draw;
 entries.forEach((li,i)=>{
  const b=document.createElement('button');b.className='heart';b.textContent='♡ 私も！';b.setAttribute('aria-pressed','false');
  b.onclick=()=>{
   if(selected.has(i))selected.delete(i);else selected.add(i);
   b.setAttribute('aria-pressed',String(selected.has(i)));b.textContent=selected.has(i)?'♥ 私も！':'♡ 私も！';
   li.classList.toggle('favorite',selected.has(i));draw();
  };
  li.append(b);
 });
 host.querySelector('button').onclick=()=>{draw();const a=document.createElement('a');a.download='わたしの'+trait+'.png';a.href=canvas.toDataURL();a.click()};
 draw();
})();

;(() => {
 const comic=document.querySelector('.mina');
 if(!comic)return;
 const modal=document.createElement('dialog');
 modal.className='diary';
 modal.setAttribute('aria-label',comic.querySelector('figcaption').textContent);
 modal.innerHTML='<form method="dialog"><button>閉じる ×</button></form>';
 modal.append(comic.cloneNode(true));
 document.body.append(modal);
 const zoom=document.createElement('button');
 zoom.textContent='３コマを大きく読む';
 zoom.onclick=()=>{modal.showModal();modal.scrollTop=0};
 comic.append(zoom);
})();
