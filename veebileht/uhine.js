/* Kõigil lehtedel: pilte ei saa paremklõpsu, pika vajutuse ega lohistamisega salvestada. Kuvatõmmist see ei takista, selle vastu on vesimärk. */
'use strict';
for (const s of ['contextmenu', 'dragstart']) document.addEventListener(s, e => { if (e.target.closest && e.target.closest('img,video,canvas,.foto,.ava,.vaataja,.lugu-ava')) e.preventDefault(); });
/* pildi lehel: nooleklahvidega eelmine ja järgmine */
addEventListener('keydown', e => { if (document.body.className !== 'pildileht' || e.target.closest('input,textarea') || e.altKey || e.metaKey || e.ctrlKey) return; const a = document.querySelector({ ArrowLeft: '[rel=prev]', ArrowRight: '[rel=next]' }[e.key] || 'x-x'); if (a) a.click(); });
