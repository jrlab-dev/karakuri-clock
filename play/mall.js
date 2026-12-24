// モールに かざる：飾った時計の設計を持って「まちとレール」の広場を開き、そこに大きな時計として建てる。
// 設計はアドレスの # の後ろにのせるので、サーバーには送られない。なかまの写真は渡さない。
const MALL = 'https://rail.jr-genius.jp/play/hiroba.html';
function mallURL(d, place) {
  const { id, cast, ...rest } = copyOf(d);
  return `${MALL}#${new URLSearchParams({ place, clock: JSON.stringify(rest) })}`;
}
function mallGuide() {
  if (!shown) return;
  const visit = (place, label) => el('button', { type: 'button', className: 'wide', textContent: label, onclick: () => { location.href = mallURL(shown, place); } });
  const withPals = Object.values(shown.cast || {}).some((id) => pals[id]);
  ask('モールに かざる', [el('p', { textContent: 'ひろばの まんなかに、おおきな とけいに なって たちます。どちらの モールに かざりますか？' }),
    visit('ship', 'うみの モール'), visit('mart', 'やまの えきの モール'),
    el('p', { textContent: `かざれるのは、ひとつの モールに ひとつです。まえに かざった とけいと いれかわります。${withPals ? 'なかまの しゃしんは もっていけないので、もとの どうぶつの すがたで かざります。' : ''}` })], [['やめる']]);
}
// 細い画面では、上の段に1本で置く。
document.head.append(el('style', { textContent: '#display-bar #display-mall { background: #2f6f73; color: #fff; border-color: #2f6f73; } @media (max-width: 600px) { #display-bar #display-mall { flex: 1 0 100%; } }' }));
$('display-run').before(el('button', { type: 'button', id: 'display-mall', textContent: 'モールに かざる', onclick: mallGuide }));
