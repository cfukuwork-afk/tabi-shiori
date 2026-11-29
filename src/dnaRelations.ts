// 旅タイプ同士の相性。4文字のうち「どこが違うか」で16通りの関係が決まる（順番は H/D・G/C・P/I・T/S）
//  - 周遊か滞在か（H/D）が違うと、行き先で揉めやすいので大きく下がる
//  - アクティブかのんびりか（G/C）が違うと、ペースの調整が要る
//  - みんなでかひとりか（T/S）の違いは小さい
//  - 計画派か気まま派か（P/I）は、ペースが同じなら違う方が良い（片方が計画、片方が寄り道）
import type { Lang } from './dnaTypes';

type L10 = Record<Lang, string>;
export type Rel = { hearts: number; name: L10; tip: L10 };

const T = (ja: string, en: string, ko: string, zhs: string, zht: string, es: string, fr: string, de: string, it: string, pt: string): L10 => ({ ja, en, ko, 'zh-Hans': zhs, 'zh-Hant': zht, es, fr, de, it, pt });

export const LEVELS: Record<number, L10> = {
  5: T('最高', 'Best match', '최고', '最佳', '最佳', 'Ideal', 'Idéal', 'Ideal', 'Ideale', 'Ideal'),
  4: T('とても良い', 'Great', '아주 좋음', '很好', '很好', 'Muy buena', 'Très bien', 'Sehr gut', 'Ottima', 'Muito boa'),
  3: T('良い', 'Good', '좋음', '不错', '不錯', 'Buena', 'Bien', 'Gut', 'Buona', 'Boa'),
  2: T('工夫しだい', 'Needs a plan', '노력하면 OK', '需要磨合', '需要磨合', 'Con plan', 'À organiser', 'Mit Absprache', 'Da organizzare', 'Com combinado'),
  1: T('正反対', 'Opposites', '정반대', '截然相反', '截然相反', 'Opuestos', 'Opposés', 'Gegensätze', 'Opposti', 'Opostos'),
};

// キーは「違う軸」を 1、同じ軸を 0 にした4桁（H/D・G/C・P/I・T/S の順）
export const RELS: Record<string, Rel> = {
  '0010': { hearts: 5,
    name: T('役割分担', 'Perfect split', '역할 분담', '完美分工', '完美分工', 'Reparto ideal', 'Duo complice', 'Perfekte Aufteilung', 'Divisione perfetta', 'Divisão perfeita'),
    tip: T('同じペースで、計画は片方・寄り道はもう片方。いちばん楽しい組み合わせ。', 'Same pace; one plans, one improvises. The most fun pairing.', '같은 속도로, 한 명은 계획하고 한 명은 즉흥. 가장 즐거운 조합.', '节奏一致，一个负责计划，一个负责惊喜。最开心的组合。', '節奏一致，一個負責計畫，一個負責驚喜。最開心的組合。', 'Mismo ritmo: uno planea y el otro improvisa. La pareja más divertida.', 'Même rythme : l’un planifie, l’autre improvise. Le duo le plus fun.', 'Gleiches Tempo: einer plant, einer improvisiert. Das lustigste Duo.', 'Stesso ritmo: uno pianifica, l’altro improvvisa. La coppia più divertente.', 'Mesmo ritmo: um planeja, o outro improvisa. A dupla mais divertida.') },
  '0000': { hearts: 4,
    name: T('そっくり', 'Mirror', '판박이', '一模一样', '一模一樣', 'Gemelos', 'Jumeaux', 'Zwillinge', 'Gemelli', 'Gêmeos'),
    tip: T('好みもペースも同じで決めるのが早い。二人とも苦手なところだけ気をつけて。', 'Same tastes, same pace, quick decisions. Just watch your shared blind spots.', '취향도 속도도 같아 결정이 빨라요. 둘 다 약한 부분만 조심.', '喜好和节奏都一样，决定很快。只要留意两人共同的短板。', '喜好和節奏都一樣，決定很快。只要留意兩人共同的短板。', 'Mismos gustos y ritmo: decidís rápido. Cuidado con los puntos débiles comunes.', 'Mêmes goûts, même rythme : décisions rapides. Attention aux faiblesses communes.', 'Gleiche Vorlieben, gleiches Tempo. Nur auf gemeinsame Schwächen achten.', 'Stessi gusti e ritmo: decidete in fretta. Attenzione ai punti deboli comuni.', 'Mesmos gostos e ritmo: decidem rápido. Cuidado com os pontos fracos em comum.') },
  '0001': { hearts: 4,
    name: T('ほどよい距離', 'Easy space', '적당한 거리', '恰到好处', '恰到好處', 'Espacio justo', 'Bonne distance', 'Guter Abstand', 'Giusta distanza', 'Espaço certo'),
    tip: T('一緒に動けて、別行動もしやすい。ひとりの時間を予定に入れると完璧。', 'Travel together, split up easily. Add some solo time and it’s perfect.', '함께 다니기도, 따로 다니기도 쉬워요. 혼자 시간을 넣으면 완벽.', '能一起行动，也容易各自活动。安排一点独处时间就完美了。', '能一起行動，也容易各自活動。安排一點獨處時間就完美了。', 'Viajáis juntos y os separáis sin problema. Añade tiempo a solas y perfecto.', 'Ensemble ou séparés sans souci. Prévoyez un peu de temps seul.', 'Zusammen reisen, leicht getrennte Wege gehen. Etwas Zeit allein einplanen.', 'Insieme o separati senza problemi. Aggiungete un po’ di tempo da soli.', 'Juntos ou separados sem problema. Inclua um tempo sozinho.') },
  '0011': { hearts: 4,
    name: T('補い合い', 'Complements', '서로 보완', '互补', '互補', 'Complementarios', 'Complémentaires', 'Ergänzung', 'Complementari', 'Complementares'),
    tip: T('段取りと人付き合い、それぞれ得意な方が担当できる。', 'Each covers what the other is good at — plans and people.', '계획과 사람 챙기기, 각자 잘하는 쪽을 맡으면 돼요.', '计划和社交，各自负责擅长的部分。', '計畫和社交，各自負責擅長的部分。', 'Cada uno cubre lo que mejor sabe: planes y gente.', 'Chacun gère son fort : le plan ou les gens.', 'Jeder übernimmt, was er kann: Plan oder Leute.', 'Ognuno copre il suo forte: piani o persone.', 'Cada um cuida do seu forte: planos ou pessoas.') },
  '0100': { hearts: 3,
    name: T('ペース調整', 'Pace check', '속도 조절', '调整节奏', '調整節奏', 'Ajustar ritmo', 'Rythme à caler', 'Tempo abstimmen', 'Ritmo da trovare', 'Ajustar o ritmo'),
    tip: T('行き先は合うのに、朝の早さと詰め込み方が違う。午前と午後で決める人を分けよう。', 'Same places, different pace. Let one plan mornings and the other afternoons.', '가고 싶은 곳은 같은데 속도가 달라요. 오전과 오후로 나눠 정해요.', '想去的地方一样，节奏不同。上午和下午分别由一人决定。', '想去的地方一樣，節奏不同。上午和下午分別由一人決定。', 'Mismos destinos, distinto ritmo. Uno decide las mañanas y otro las tardes.', 'Mêmes lieux, rythme différent. L’un choisit le matin, l’autre l’après-midi.', 'Gleiche Ziele, anderes Tempo. Einer plant vormittags, einer nachmittags.', 'Stesse mete, ritmo diverso. Uno sceglie la mattina, l’altro il pomeriggio.', 'Mesmos destinos, ritmo diferente. Um decide a manhã, o outro a tarde.') },
  '0110': { hearts: 3,
    name: T('刺激し合い', 'Spark', '서로 자극', '互相激发', '互相激發', 'Chispa', 'Étincelle', 'Funkenflug', 'Scintilla', 'Faísca'),
    tip: T('ペースも計画の仕方も違うけど、新しい楽しみ方を教え合える。', 'Different pace and planning — you’ll teach each other new ways to travel.', '속도도 계획 방식도 다르지만 새로운 즐거움을 알려줄 수 있어요.', '节奏和计划方式都不同，却能互相带来新玩法。', '節奏和計畫方式都不同，卻能互相帶來新玩法。', 'Distinto ritmo y forma de planear: os enseñaréis nuevas maneras de viajar.', 'Rythme et organisation différents : vous vous ferez découvrir d’autres façons de voyager.', 'Anderes Tempo, andere Planung — ihr zeigt euch neue Arten zu reisen.', 'Ritmo e pianificazione diversi: vi insegnerete nuovi modi di viaggiare.', 'Ritmo e planejamento diferentes: vão ensinar novas formas de viajar um ao outro.') },
  '0101': { hearts: 3,
    name: T('マイペース同士', 'Free spirits', '마이페이스끼리', '各有节奏', '各有節奏', 'Espíritus libres', 'Esprits libres', 'Freigeister', 'Spiriti liberi', 'Espíritos livres'),
    tip: T('行きたい場所は合う。動く速さと人数の好みは先にすり合わせを。', 'Same destinations; agree on pace and company first.', '가고 싶은 곳은 같아요. 속도와 인원 취향은 미리 맞춰요.', '目的地一致，节奏和人数偏好要先商量好。', '目的地一致，節奏和人數偏好要先商量好。', 'Mismos destinos; acordad antes ritmo y compañía.', 'Mêmes destinations ; accordez-vous d’abord sur le rythme et la compagnie.', 'Gleiche Ziele; Tempo und Gesellschaft vorher klären.', 'Stesse mete; mettetevi d’accordo prima su ritmo e compagnia.', 'Mesmos destinos; combinem antes o ritmo e a companhia.') },
  '0111': { hearts: 3,
    name: T('凸凹コンビ', 'Odd couple', '울퉁불퉁 콤비', '互补搭档', '互補搭檔', 'Pareja dispar', 'Duo improbable', 'Ungleiches Paar', 'Coppia strana', 'Dupla improvável'),
    tip: T('行き先以外はほぼ逆。だからこそ一人では見つけない旅になる。', 'Opposite in all but where to go — trips neither of you would find alone.', '가는 곳 말고는 거의 반대. 그래서 혼자선 못 찾는 여행이 돼요.', '除了目的地几乎相反，正因如此能发现独自找不到的旅程。', '除了目的地幾乎相反，正因如此能發現獨自找不到的旅程。', 'Opuestos salvo en el destino: viajes que nadie encontraría solo.', 'Opposés sauf sur la destination : des voyages introuvables seul.', 'Bis aufs Ziel gegensätzlich — Reisen, die keiner allein fände.', 'Opposti tranne che per la meta: viaggi che nessuno troverebbe da solo.', 'Opostos, exceto no destino: viagens que ninguém acharia sozinho.') },
  '1000': { hearts: 2,
    name: T('行き先論争', 'Route debate', '행선지 논쟁', '路线之争', '路線之爭', 'Debate de ruta', 'Débat d’itinéraire', 'Routenstreit', 'Dibattito sul percorso', 'Debate de rota'),
    tip: T('似ているけど「あちこち回る」か「一か所じっくり」かで揉めやすい。拠点を決めて日帰りで解決。', 'Alike, but hopping vs staying causes friction. Pick a base and do day trips.', '비슷하지만 여러 곳 vs 한 곳에서 부딪혀요. 거점을 정하고 당일치기로 해결.', '很像，但「多地游」和「深度游」容易起争执。定个据点、当天往返就好。', '很像，但「多地遊」和「深度遊」容易起爭執。定個據點、當天往返就好。', 'Parecidos, pero recorrer o quedarse genera roces. Elegid una base y haced excursiones.', 'Semblables, mais bouger ou rester crée des frictions. Choisissez une base et faites des excursions.', 'Ähnlich, aber Rundreise oder Bleiben sorgt für Reibung. Eine Basis wählen, Tagesausflüge machen.', 'Simili, ma girare o restare crea attriti. Scegliete una base e fate gite in giornata.', 'Parecidos, mas rodar ou ficar gera atrito. Escolham uma base e façam bate-voltas.') },
  '1010': { hearts: 2,
    name: T('ゆずり合い', 'Give and take', '양보하기', '互相让步', '互相讓步', 'Dar y recibir', 'Donnant-donnant', 'Geben und Nehmen', 'Dare e ricevere', 'Toma lá, dá cá'),
    tip: T('移動の量も計画の仕方も違う。日ごとに決める人を交代するとうまくいく。', 'Different range and planning. Take turns choosing each day.', '이동량도 계획 방식도 달라요. 날마다 정하는 사람을 바꿔요.', '移动量和计划方式都不同，每天轮流做决定就顺利。', '移動量和計畫方式都不同，每天輪流做決定就順利。', 'Distinto recorrido y forma de planear. Turnaos para decidir cada día.', 'Itinéraire et organisation différents. Décidez chacun votre tour.', 'Andere Reichweite und Planung. Abwechselnd den Tag bestimmen.', 'Percorso e pianificazione diversi. Decidete a turno ogni giorno.', 'Percurso e planejamento diferentes. Revezem quem decide cada dia.') },
  '1001': { hearts: 2,
    name: T('別行動上手', 'Split and meet', '따로 또 같이', '分头行动', '分頭行動', 'Separarse y quedar', 'Chacun sa route', 'Getrennt und zusammen', 'Separati e poi insieme', 'Separar e reencontrar'),
    tip: T('回りたい量も人数の好みも違う。昼は別行動、夜に合流がおすすめ。', 'Different range and company. Split by day, meet for dinner.', '이동량도 인원 취향도 달라요. 낮엔 따로, 저녁에 합류 추천.', '想去的范围和人数偏好都不同。白天分开，晚上会合。', '想去的範圍和人數偏好都不同。白天分開，晚上會合。', 'Distinto recorrido y compañía. Separaos de día y cenad juntos.', 'Itinéraire et compagnie différents. Séparés le jour, réunis au dîner.', 'Andere Reichweite und Gesellschaft. Tagsüber getrennt, abends zusammen.', 'Percorso e compagnia diversi. Separati di giorno, insieme a cena.', 'Percurso e companhia diferentes. Separados de dia, juntos no jantar.') },
  '1011': { hearts: 2,
    name: T('学び合い', 'Learn together', '서로 배우기', '互相学习', '互相學習', 'Aprender juntos', 'Apprendre ensemble', 'Voneinander lernen', 'Imparare insieme', 'Aprender juntos'),
    tip: T('違いは多いけれどペースは同じ。相手の旅のやり方を試すと世界が広がる。', 'Many differences, same pace. Try each other’s style and your world gets bigger.', '다른 점은 많지만 속도는 같아요. 상대 방식을 따라 해 보면 세계가 넓어져요.', '差异很多，节奏却一致。试试对方的方式，世界会变大。', '差異很多，節奏卻一致。試試對方的方式，世界會變大。', 'Muchas diferencias, mismo ritmo. Probad el estilo del otro.', 'Beaucoup de différences, même rythme. Essayez le style de l’autre.', 'Viele Unterschiede, gleiches Tempo. Probiert den Stil des anderen.', 'Tante differenze, stesso ritmo. Provate lo stile dell’altro.', 'Muitas diferenças, mesmo ritmo. Experimentem o estilo do outro.') },
  '1100': { hearts: 1,
    name: T('正反対', 'Opposites', '정반대', '截然相反', '截然相反', 'Opuestos', 'Opposés', 'Gegensätze', 'Opposti', 'Opostos'),
    tip: T('移動もペースも逆。ハマれば最高の刺激。最初に「やりたいこと3つ」を出し合おう。', 'Opposite route and pace. A great spark if you each list three must-dos first.', '이동도 속도도 반대. 잘 맞으면 최고의 자극. 먼저 하고 싶은 것 3개씩 내 봐요.', '路线和节奏都相反。合拍时最刺激，先各列出3件想做的事。', '路線和節奏都相反。合拍時最刺激，先各列出3件想做的事。', 'Ruta y ritmo opuestos. Gran chispa si cada uno elige tres imprescindibles.', 'Itinéraire et rythme opposés. Super si chacun liste trois incontournables.', 'Route und Tempo gegensätzlich. Jeder nennt zuerst drei Must-dos.', 'Percorso e ritmo opposti. Ottimo se ognuno sceglie tre cose da fare.', 'Rota e ritmo opostos. Ótimo se cada um listar três imperdíveis.') },
  '1110': { hearts: 1,
    name: T('チャレンジ', 'Challenge', '도전', '挑战', '挑戰', 'Reto', 'Défi', 'Herausforderung', 'Sfida', 'Desafio'),
    tip: T('計画の仕方まで逆。短い旅から始めると相性が見えてくる。', 'Opposite in planning too. Start with a short trip.', '계획 방식까지 반대. 짧은 여행부터 시작해 봐요.', '连计划方式都相反，从短途旅行开始吧。', '連計畫方式都相反，從短途旅行開始吧。', 'Opuestos hasta en planear. Empezad con un viaje corto.', 'Opposés jusque dans l’organisation. Commencez par un court voyage.', 'Sogar beim Planen gegensätzlich. Mit einer kurzen Reise anfangen.', 'Opposti anche nel pianificare. Iniziate con un viaggio breve.', 'Opostos até no planejamento. Comecem com uma viagem curta.') },
  '1101': { hearts: 1,
    name: T('遠い存在', 'Far apart', '먼 사이', '相距甚远', '相距甚遠', 'Muy distintos', 'Très éloignés', 'Weit entfernt', 'Molto lontani', 'Bem distantes'),
    tip: T('共通点は計画の仕方くらい。行程表をしっかり共有すれば大丈夫。', 'Little in common but how you plan — share a clear itinerary and you’re fine.', '공통점은 계획 방식 정도. 일정표만 잘 공유하면 괜찮아요.', '共同点只有计划方式，把行程表分享清楚就没问题。', '共同點只有計畫方式，把行程表分享清楚就沒問題。', 'Solo coincidís al planear: compartid un itinerario claro.', 'Seul point commun : l’organisation. Partagez un itinéraire clair.', 'Gemeinsam nur die Planung — ein klarer Reiseplan hilft.', 'In comune solo il modo di pianificare: condividete un itinerario chiaro.', 'Em comum só o planejamento: compartilhem um roteiro claro.') },
  '1111': { hearts: 1,
    name: T('鏡の裏側', 'Flip side', '거울의 뒷면', '镜子的背面', '鏡子的背面', 'La otra cara', 'L’autre face', 'Die Kehrseite', 'L’altra faccia', 'O outro lado'),
    tip: T('全部が逆。お互いの旅がいちばん新鮮に見える相手。', 'Opposite in everything — each other’s way of travel feels the freshest.', '모든 게 반대. 서로의 여행이 가장 신선하게 보이는 상대.', '全部相反，对方的旅行方式最让你觉得新鲜。', '全部相反，對方的旅行方式最讓你覺得新鮮。', 'Todo al revés: la forma de viajar del otro es la más fresca.', 'Tout est inversé : la façon de voyager de l’autre semble la plus neuve.', 'Alles umgekehrt — die Reiseart des anderen wirkt am frischesten.', 'Tutto all’opposto: il modo di viaggiare dell’altro è il più nuovo.', 'Tudo ao contrário: o jeito do outro viajar parece o mais novo.') },
};

export const relKey = (a: string, b: string) => [0, 1, 2, 3].map((i) => (a[i] === b[i] ? '0' : '1')).join('');
export const relOf = (a: string, b: string): Rel => RELS[relKey(a, b)];
