// コンパス・今夜の星座・「その他」報告の文言（10言語）。ないときは英語
import { lang } from './i18n';

type X = {
  compass: string; turnL: (n: number) => string; turnR: (n: number) => string; facing: string; behind: string; noSensor: string; calib: string;
  height: (deg: number) => string; tonight: string; tonightNote: string; none: string; tapPoint: string; when: (t: string) => string;
  sky: Record<string, string>; otherWhat: string; notePh: string; kinds: Record<string, string>; sent: string;
};

const SKY_EN = { winterTriangle: 'Winter Triangle', summerTriangle: 'Summer Triangle', springTriangle: 'Spring Triangle', pegasus: 'Great Square of Pegasus', orion: 'Orion', bigDipper: 'Big Dipper', cassiopeia: 'Cassiopeia', southernCross: 'Southern Cross', pleiades: 'Pleiades', scorpius: 'Scorpius', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn' };
const KIND_EN = { fog: 'Fog', cloudsea: 'Sea of clouds', doublerainbow: 'Double rainbow', moonbow: 'Moonbow', fireball: 'Fireball (very bright meteor)', lightning: 'Lightning', noctilucent: 'Noctilucent clouds', satellite: 'ISS / satellites', comet: 'Comet', sunpillar: 'Sun pillar', greenflash: 'Green flash', something: 'Something else' };

const D: Record<string, X> = {
  ja: {
    compass: 'どっちを向く？', turnL: (n) => `左へ ${n}°`, turnR: (n) => `右へ ${n}°`, facing: 'この方向です', behind: '後ろを向いてください', noSensor: 'この端末では方角が分かりません。方位の文字を目安にしてください', calib: 'iPhone を8の字に動かすと方角が正確になります',
    height: (d) => `高さ ${d}°（にぎりこぶし約${Math.max(1, Math.round(d / 10))}個分）`, tonight: '今夜見える星座・惑星', tonightNote: '時刻はいちばん高く見えるころ。タップすると向く方角を表示します', none: '今夜は見やすい星座・惑星がありません（空が明るい時間など）', tapPoint: 'タップで方角を表示', when: (x) => `${x}ごろ`,
    sky: { winterTriangle: '冬の大三角', summerTriangle: '夏の大三角', springTriangle: '春の大三角', pegasus: 'ペガスス座の四辺形（秋の四辺形）', orion: 'オリオン座', bigDipper: '北斗七星', cassiopeia: 'カシオペヤ座', southernCross: '南十字星', pleiades: 'すばる（プレアデス星団）', scorpius: 'さそり座', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星' },
    otherWhat: '何を見ましたか？', notePh: 'ひとこと（任意・公開されません）', sent: '報告しました。ありがとうございます',
    kinds: { fog: '霧', cloudsea: '雲海', doublerainbow: '二重の虹', moonbow: '月の虹（ムーンボウ）', fireball: '火球（とても明るい流れ星）', lightning: '雷', noctilucent: '夜光雲', satellite: 'ISS・人工衛星', comet: '彗星', sunpillar: '太陽柱', greenflash: 'グリーンフラッシュ', something: 'そのほか' },
  },
  en: {
    compass: 'Which way?', turnL: (n) => `Turn left ${n}°`, turnR: (n) => `Turn right ${n}°`, facing: "You're facing it", behind: "It's behind you", noSensor: "This device can't tell direction. Use the compass letters as a guide", calib: 'Move your iPhone in a figure 8 to improve accuracy',
    height: (d) => `${d}° high (about ${Math.max(1, Math.round(d / 10))} fist${Math.round(d / 10) > 1 ? 's' : ''} at arm's length)`, tonight: 'Constellations & planets tonight', tonightNote: 'Times are when each is highest. Tap to see which way to face', none: 'Nothing easy to spot tonight (the sky is too bright, or none are up)', tapPoint: 'Tap for direction', when: (x) => `around ${x}`,
    sky: SKY_EN, otherWhat: 'What did you see?', notePh: 'A short note (optional, never shown publicly)', sent: 'Reported. Thank you', kinds: KIND_EN,
  },
  ko: {
    compass: '어느 쪽을 볼까요?', turnL: (n) => `왼쪽으로 ${n}°`, turnR: (n) => `오른쪽으로 ${n}°`, facing: '이 방향입니다', behind: '뒤를 돌아보세요', noSensor: '이 기기에서는 방향을 알 수 없습니다. 방위 글자를 참고하세요', calib: 'iPhone을 8자로 움직이면 방향이 정확해집니다',
    height: (d) => `높이 ${d}° (주먹 약 ${Math.max(1, Math.round(d / 10))}개)`, tonight: '오늘 밤 보이는 별자리·행성', tonightNote: '시간은 가장 높이 뜨는 무렵입니다. 누르면 방향을 표시합니다', none: '오늘 밤은 보기 쉬운 별자리·행성이 없습니다', tapPoint: '눌러서 방향 보기', when: (x) => `${x}쯤`,
    sky: { winterTriangle: '겨울의 대삼각형', summerTriangle: '여름의 대삼각형', springTriangle: '봄의 대삼각형', pegasus: '페가수스 사각형', orion: '오리온자리', bigDipper: '북두칠성', cassiopeia: '카시오페이아자리', southernCross: '남십자성', pleiades: '플레이아데스 성단', scorpius: '전갈자리', venus: '금성', mars: '화성', jupiter: '목성', saturn: '토성' },
    otherWhat: '무엇을 보셨나요?', notePh: '한마디 (선택·공개되지 않음)', sent: '제보했습니다. 감사합니다',
    kinds: { fog: '안개', cloudsea: '운해', doublerainbow: '쌍무지개', moonbow: '달무지개', fireball: '화구 (아주 밝은 유성)', lightning: '번개', noctilucent: '야광운', satellite: 'ISS·인공위성', comet: '혜성', sunpillar: '태양 기둥', greenflash: '그린 플래시', something: '기타' },
  },
  'zh-Hans': {
    compass: '朝哪个方向？', turnL: (n) => `向左 ${n}°`, turnR: (n) => `向右 ${n}°`, facing: '就是这个方向', behind: '请转向身后', noSensor: '此设备无法判断方向，请参考方位文字', calib: '将 iPhone 画“8”字移动可提高准确度',
    height: (d) => `高度 ${d}°（约 ${Math.max(1, Math.round(d / 10))} 个拳头）`, tonight: '今晚可见的星座和行星', tonightNote: '时间为最高的时候。点按可显示方向', none: '今晚没有容易看到的星座或行星', tapPoint: '点按显示方向', when: (x) => `${x}左右`,
    sky: { winterTriangle: '冬季大三角', summerTriangle: '夏季大三角', springTriangle: '春季大三角', pegasus: '飞马座大四边形', orion: '猎户座', bigDipper: '北斗七星', cassiopeia: '仙后座', southernCross: '南十字座', pleiades: '昴星团', scorpius: '天蝎座', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星' },
    otherWhat: '你看到了什么？', notePh: '简短备注（可选，不会公开）', sent: '已报告，谢谢',
    kinds: { fog: '雾', cloudsea: '云海', doublerainbow: '双彩虹', moonbow: '月虹', fireball: '火流星（非常亮的流星）', lightning: '闪电', noctilucent: '夜光云', satellite: '空间站·人造卫星', comet: '彗星', sunpillar: '日柱', greenflash: '绿闪', something: '其他' },
  },
  'zh-Hant': {
    compass: '朝哪個方向？', turnL: (n) => `向左 ${n}°`, turnR: (n) => `向右 ${n}°`, facing: '就是這個方向', behind: '請轉向身後', noSensor: '此裝置無法判斷方向，請參考方位文字', calib: '將 iPhone 畫「8」字移動可提高準確度',
    height: (d) => `高度 ${d}°（約 ${Math.max(1, Math.round(d / 10))} 個拳頭）`, tonight: '今晚可見的星座和行星', tonightNote: '時間為最高的時候。點一下可顯示方向', none: '今晚沒有容易看到的星座或行星', tapPoint: '點一下顯示方向', when: (x) => `${x}左右`,
    sky: { winterTriangle: '冬季大三角', summerTriangle: '夏季大三角', springTriangle: '春季大三角', pegasus: '飛馬座大四邊形', orion: '獵戶座', bigDipper: '北斗七星', cassiopeia: '仙后座', southernCross: '南十字座', pleiades: '昴宿星團', scorpius: '天蠍座', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星' },
    otherWhat: '你看到了什麼？', notePh: '簡短備註（可選，不會公開）', sent: '已回報，謝謝',
    kinds: { fog: '霧', cloudsea: '雲海', doublerainbow: '雙彩虹', moonbow: '月虹', fireball: '火流星（非常亮的流星）', lightning: '閃電', noctilucent: '夜光雲', satellite: '太空站·人造衛星', comet: '彗星', sunpillar: '日柱', greenflash: '綠閃', something: '其他' },
  },
  es: {
    compass: '¿Hacia dónde mirar?', turnL: (n) => `Gira ${n}° a la izquierda`, turnR: (n) => `Gira ${n}° a la derecha`, facing: 'Estás mirando hacia allí', behind: 'Está detrás de ti', noSensor: 'Este dispositivo no detecta la dirección. Usa las letras de la brújula como guía', calib: 'Mueve el iPhone en forma de 8 para mejorar la precisión',
    height: (d) => `${d}° de altura (unos ${Math.max(1, Math.round(d / 10))} puños con el brazo estirado)`, tonight: 'Constelaciones y planetas esta noche', tonightNote: 'La hora es cuando están más altos. Toca para ver hacia dónde mirar', none: 'Esta noche no hay nada fácil de ver', tapPoint: 'Toca para ver la dirección', when: (x) => `hacia las ${x}`,
    sky: { winterTriangle: 'Triángulo de invierno', summerTriangle: 'Triángulo de verano', springTriangle: 'Triángulo de primavera', pegasus: 'Gran Cuadrado de Pegaso', orion: 'Orión', bigDipper: 'Osa Mayor (el Carro)', cassiopeia: 'Casiopea', southernCross: 'Cruz del Sur', pleiades: 'Pléyades', scorpius: 'Escorpio', venus: 'Venus', mars: 'Marte', jupiter: 'Júpiter', saturn: 'Saturno' },
    otherWhat: '¿Qué viste?', notePh: 'Una nota breve (opcional, nunca se publica)', sent: 'Enviado. Gracias',
    kinds: { fog: 'Niebla', cloudsea: 'Mar de nubes', doublerainbow: 'Arcoíris doble', moonbow: 'Arcoíris lunar', fireball: 'Bólido (meteoro muy brillante)', lightning: 'Rayos', noctilucent: 'Nubes noctilucentes', satellite: 'ISS / satélites', comet: 'Cometa', sunpillar: 'Pilar solar', greenflash: 'Rayo verde', something: 'Otra cosa' },
  },
  fr: {
    compass: 'Dans quelle direction ?', turnL: (n) => `Tournez de ${n}° à gauche`, turnR: (n) => `Tournez de ${n}° à droite`, facing: "C'est dans cette direction", behind: "C'est derrière vous", noSensor: "Cet appareil ne détecte pas la direction. Repérez-vous aux points cardinaux", calib: "Bougez l'iPhone en forme de 8 pour plus de précision",
    height: (d) => `${d}° de hauteur (environ ${Math.max(1, Math.round(d / 10))} poing${Math.round(d / 10) > 1 ? 's' : ''} à bout de bras)`, tonight: 'Constellations et planètes ce soir', tonightNote: "L'heure indiquée est celle où ils sont au plus haut. Touchez pour voir la direction", none: 'Rien de facile à voir ce soir', tapPoint: 'Touchez pour la direction', when: (x) => `vers ${x}`,
    sky: { winterTriangle: "Triangle d'hiver", summerTriangle: "Triangle d'été", springTriangle: 'Triangle de printemps', pegasus: 'Grand carré de Pégase', orion: 'Orion', bigDipper: 'Grande Ourse (la Casserole)', cassiopeia: 'Cassiopée', southernCross: 'Croix du Sud', pleiades: 'Pléiades', scorpius: 'Scorpion', venus: 'Vénus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturne' },
    otherWhat: "Qu'avez-vous vu ?", notePh: 'Un petit mot (facultatif, jamais publié)', sent: 'Signalé. Merci',
    kinds: { fog: 'Brouillard', cloudsea: 'Mer de nuages', doublerainbow: 'Double arc-en-ciel', moonbow: 'Arc-en-ciel lunaire', fireball: 'Bolide (météore très brillant)', lightning: 'Éclairs', noctilucent: 'Nuages noctulescents', satellite: 'ISS / satellites', comet: 'Comète', sunpillar: 'Pilier solaire', greenflash: 'Rayon vert', something: 'Autre chose' },
  },
  de: {
    compass: 'Wohin schauen?', turnL: (n) => `${n}° nach links drehen`, turnR: (n) => `${n}° nach rechts drehen`, facing: 'Genau in diese Richtung', behind: 'Es ist hinter dir', noSensor: 'Dieses Gerät erkennt die Richtung nicht. Orientiere dich an den Himmelsrichtungen', calib: 'Bewege das iPhone in Form einer 8, um die Genauigkeit zu verbessern',
    height: (d) => `${d}° hoch (etwa ${Math.max(1, Math.round(d / 10))} Faust${Math.round(d / 10) > 1 ? 'breiten' : 'breite'} bei ausgestrecktem Arm)`, tonight: 'Sternbilder und Planeten heute Nacht', tonightNote: 'Die Zeit ist, wann sie am höchsten stehen. Tippen für die Richtung', none: 'Heute Nacht ist nichts gut zu sehen', tapPoint: 'Tippen für die Richtung', when: (x) => `gegen ${x}`,
    sky: { winterTriangle: 'Winterdreieck', summerTriangle: 'Sommerdreieck', springTriangle: 'Frühlingsdreieck', pegasus: 'Herbstviereck (Pegasus)', orion: 'Orion', bigDipper: 'Großer Wagen', cassiopeia: 'Kassiopeia', southernCross: 'Kreuz des Südens', pleiades: 'Plejaden (Siebengestirn)', scorpius: 'Skorpion', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn' },
    otherWhat: 'Was hast du gesehen?', notePh: 'Kurze Notiz (optional, wird nie veröffentlicht)', sent: 'Gemeldet. Danke',
    kinds: { fog: 'Nebel', cloudsea: 'Wolkenmeer', doublerainbow: 'Doppelter Regenbogen', moonbow: 'Mondregenbogen', fireball: 'Feuerkugel (sehr helle Sternschnuppe)', lightning: 'Blitze', noctilucent: 'Leuchtende Nachtwolken', satellite: 'ISS / Satelliten', comet: 'Komet', sunpillar: 'Lichtsäule', greenflash: 'Grüner Blitz', something: 'Etwas anderes' },
  },
  it: {
    compass: 'Da che parte guardare?', turnL: (n) => `Gira a sinistra di ${n}°`, turnR: (n) => `Gira a destra di ${n}°`, facing: 'È in questa direzione', behind: 'È dietro di te', noSensor: 'Questo dispositivo non rileva la direzione. Usa i punti cardinali come guida', calib: "Muovi l'iPhone a forma di 8 per una maggiore precisione",
    height: (d) => `${d}° di altezza (circa ${Math.max(1, Math.round(d / 10))} pugn${Math.round(d / 10) > 1 ? 'i' : 'o'} a braccio teso)`, tonight: 'Costellazioni e pianeti stanotte', tonightNote: "L'ora è quando sono più alti. Tocca per vedere la direzione", none: 'Stanotte non c’è niente di facile da vedere', tapPoint: 'Tocca per la direzione', when: (x) => `verso le ${x}`,
    sky: { winterTriangle: "Triangolo invernale", summerTriangle: 'Triangolo estivo', springTriangle: 'Triangolo primaverile', pegasus: 'Grande Quadrato di Pegaso', orion: 'Orione', bigDipper: 'Grande Carro', cassiopeia: 'Cassiopea', southernCross: 'Croce del Sud', pleiades: 'Pleiadi', scorpius: 'Scorpione', venus: 'Venere', mars: 'Marte', jupiter: 'Giove', saturn: 'Saturno' },
    otherWhat: 'Cosa hai visto?', notePh: 'Una breve nota (facoltativa, mai pubblicata)', sent: 'Segnalato. Grazie',
    kinds: { fog: 'Nebbia', cloudsea: 'Mare di nubi', doublerainbow: 'Doppio arcobaleno', moonbow: 'Arcobaleno lunare', fireball: 'Bolide (meteora molto luminosa)', lightning: 'Fulmini', noctilucent: 'Nubi nottilucenti', satellite: 'ISS / satelliti', comet: 'Cometa', sunpillar: 'Pilastro solare', greenflash: 'Raggio verde', something: 'Altro' },
  },
  pt: {
    compass: 'Para onde olhar?', turnL: (n) => `Vire ${n}° à esquerda`, turnR: (n) => `Vire ${n}° à direita`, facing: 'É nessa direção', behind: 'Está atrás de você', noSensor: 'Este aparelho não detecta a direção. Use os pontos cardeais como guia', calib: 'Mova o iPhone em forma de 8 para melhorar a precisão',
    height: (d) => `${d}° de altura (cerca de ${Math.max(1, Math.round(d / 10))} punho${Math.round(d / 10) > 1 ? 's' : ''} com o braço esticado)`, tonight: 'Constelações e planetas hoje à noite', tonightNote: 'O horário é quando estão mais altos. Toque para ver a direção', none: 'Hoje à noite não há nada fácil de ver', tapPoint: 'Toque para ver a direção', when: (x) => `por volta das ${x}`,
    sky: { winterTriangle: 'Triângulo de inverno', summerTriangle: 'Triângulo de verão', springTriangle: 'Triângulo de primavera', pegasus: 'Grande Quadrado de Pégaso', orion: 'Órion (Três Marias)', bigDipper: 'Ursa Maior', cassiopeia: 'Cassiopeia', southernCross: 'Cruzeiro do Sul', pleiades: 'Plêiades', scorpius: 'Escorpião', venus: 'Vênus', mars: 'Marte', jupiter: 'Júpiter', saturn: 'Saturno' },
    otherWhat: 'O que você viu?', notePh: 'Uma nota curta (opcional, nunca publicada)', sent: 'Enviado. Obrigado',
    kinds: { fog: 'Neblina', cloudsea: 'Mar de nuvens', doublerainbow: 'Arco-íris duplo', moonbow: 'Arco-íris lunar', fireball: 'Bólido (meteoro muito brilhante)', lightning: 'Raios', noctilucent: 'Nuvens noctilucentes', satellite: 'ISS / satélites', comet: 'Cometa', sunpillar: 'Pilar solar', greenflash: 'Raio verde', something: 'Outra coisa' },
  },
};
/** 今の言語の文言（ないときは英語） */
export const x = (): X => D[lang] || D.en;
export const OTHER_KINDS = ['fog', 'cloudsea', 'doublerainbow', 'moonbow', 'fireball', 'lightning', 'noctilucent', 'satellite', 'comet', 'sunpillar', 'greenflash', 'something'];
