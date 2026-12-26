import type { ReactNode } from 'react'

/**
 * Cute memory pictures for the Level-1 radicals (original SVG art in the Bloomingo palette).
 * They are memory aids only — they do NOT claim to show the historical origin of a character.
 * Meanings always come from data/hanzi_foundations.json; `picture` and `hint` are mnemonic text.
 */
const C = { ink: '#34313a', pink: '#f0b4cc', rose: '#c2588a', mint: '#a9dccb', green: '#4d9b78', butter: '#ffe7a8', gold: '#f3c25b', sky: '#a7d3f2', blue: '#2a6a96', lilac: '#d9cdf3', brown: '#c99a73', white: '#ffffff' }
const face = (x: number, y: number, s = 1) => (
  <g>
    <circle cx={x - 6 * s} cy={y} r={2.2 * s} fill={C.ink} />
    <circle cx={x + 6 * s} cy={y} r={2.2 * s} fill={C.ink} />
    <path d={`M${x - 4 * s} ${y + 5 * s} q${4 * s} ${4 * s} ${8 * s} 0`} stroke={C.ink} strokeWidth={1.8} fill="none" strokeLinecap="round" />
    <circle cx={x - 11 * s} cy={y + 4 * s} r={2.6 * s} fill={C.pink} />
    <circle cx={x + 11 * s} cy={y + 4 * s} r={2.6 * s} fill={C.pink} />
  </g>
)

export interface RadicalArt {
  picture: string
  hint: string
  art: ReactNode
}

export const RADICAL_ART: Record<string, RadicalArt> = {
  人: {
    picture: 'một người đang đứng',
    hint: 'Hãy tưởng tượng nét phẩy và nét mác như hai chân của một người đang đứng.',
    art: (
      <g>
        <circle cx="60" cy="30" r="16" fill={C.butter} stroke={C.ink} strokeWidth="2" />
        {face(60, 30, 0.8)}
        <path d="M60 46 L60 76 M60 56 L42 66 M60 56 L78 66 M60 76 L46 102 M60 76 L74 102" stroke={C.rose} strokeWidth="7" strokeLinecap="round" fill="none" />
      </g>
    ),
  },
  口: {
    picture: 'một chiếc miệng đang mở',
    hint: 'Khung vuông của 口 giống một chiếc miệng đang mở.',
    art: (
      <g>
        <path d="M22 50 Q60 26 98 50 Q60 104 22 50 Z" fill={C.rose} stroke={C.ink} strokeWidth="2" />
        <path d="M30 52 Q60 44 90 52 Q60 88 30 52 Z" fill="#7a2f52" />
        <path d="M44 66 Q60 80 76 66 Q60 74 44 66 Z" fill={C.pink} />
        <path d="M34 51 L86 51" stroke={C.white} strokeWidth="5" strokeLinecap="round" />
      </g>
    ),
  },
  女: {
    picture: 'một cô gái',
    hint: 'Liên tưởng tới một cô gái để nhớ nghĩa “con gái, nữ giới”.',
    art: (
      <g>
        <circle cx="60" cy="34" r="17" fill={C.butter} stroke={C.ink} strokeWidth="2" />
        <path d="M43 30 Q60 6 77 30 Q72 18 60 18 Q48 18 43 30 Z" fill={C.brown} />
        <circle cx="80" cy="24" r="6" fill={C.brown} />
        {face(60, 36, 0.8)}
        <path d="M60 51 L40 96 L80 96 Z" fill={C.pink} stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
      </g>
    ),
  },
  子: {
    picture: 'một em bé được quấn khăn',
    hint: 'Liên tưởng tới em bé để nhớ nghĩa “đứa con”.',
    art: (
      <g>
        <path d="M36 54 Q60 40 84 54 L76 100 Q60 108 44 100 Z" fill={C.sky} stroke={C.ink} strokeWidth="2" />
        <circle cx="60" cy="40" r="18" fill={C.butter} stroke={C.ink} strokeWidth="2" />
        {face(60, 42, 0.8)}
        <path d="M54 24 Q60 16 64 24" stroke={C.brown} strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  宀: {
    picture: 'một mái nhà',
    hint: 'Nét chấm và nét móc phía trên giống mái nhà che lên phần bên dưới của chữ.',
    art: (
      <g>
        <path d="M14 58 L60 22 L106 58" fill={C.rose} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
        <rect x="28" y="56" width="64" height="44" rx="4" fill={C.butter} stroke={C.ink} strokeWidth="2" />
        <rect x="52" y="74" width="16" height="26" rx="3" fill={C.brown} />
        <rect x="34" y="66" width="12" height="12" rx="2" fill={C.sky} />
        <rect x="74" y="66" width="12" height="12" rx="2" fill={C.sky} />
      </g>
    ),
  },
  日: {
    picture: 'mặt trời',
    hint: 'Khung chữ nhật có một nét ngang ở giữa — hãy liên tưởng tới ông mặt trời.',
    art: (
      <g>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4
          return <line key={i} x1={60 + Math.cos(a) * 34} y1={60 + Math.sin(a) * 34} x2={60 + Math.cos(a) * 48} y2={60 + Math.sin(a) * 48} stroke={C.gold} strokeWidth="6" strokeLinecap="round" />
        })}
        <circle cx="60" cy="60" r="26" fill={C.butter} stroke={C.gold} strokeWidth="4" />
        {face(60, 60)}
      </g>
    ),
  },
  月: {
    picture: 'vầng trăng khuyết',
    hint: 'Liên tưởng tới vầng trăng khuyết để nhớ nghĩa “mặt trăng”.',
    art: (
      <g>
        <circle cx="26" cy="26" r="3" fill={C.gold} />
        <circle cx="96" cy="96" r="3" fill={C.gold} />
        <circle cx="98" cy="30" r="2.5" fill={C.gold} />
        <path d="M70 18 A42 42 0 1 0 92 86 A34 34 0 1 1 70 18 Z" fill={C.butter} stroke={C.gold} strokeWidth="3" />
        <circle cx="46" cy="58" r="2.2" fill={C.ink} />
        <path d="M44 68 q5 4 9 0" stroke={C.ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <circle cx="40" cy="64" r="2.6" fill={C.pink} />
      </g>
    ),
  },
  木: {
    picture: 'một cái cây',
    hint: 'Nét sổ như thân cây, nét ngang như cành, nét phẩy và mác tỏa xuống như rễ.',
    art: (
      <g>
        <rect x="54" y="62" width="12" height="38" rx="4" fill={C.brown} />
        <path d="M60 98 L44 108 M60 98 L76 108" stroke={C.brown} strokeWidth="5" strokeLinecap="round" />
        <circle cx="60" cy="44" r="28" fill={C.mint} stroke={C.green} strokeWidth="3" />
        <circle cx="48" cy="40" r="4" fill={C.pink} />
        <circle cx="70" cy="50" r="4" fill={C.pink} />
      </g>
    ),
  },
  水: {
    picture: 'dòng nước và giọt nước',
    hint: 'Nét sổ móc ở giữa như dòng chảy chính, các nét hai bên như tia nước bắn ra.',
    art: (
      <g>
        <path d="M60 14 Q82 44 82 60 A22 22 0 0 1 38 60 Q38 44 60 14 Z" fill={C.sky} stroke={C.blue} strokeWidth="3" />
        {face(60, 60, 0.7)}
        <path d="M14 96 Q26 86 38 96 T62 96 T86 96 T110 96" stroke={C.blue} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M24 108 Q36 100 48 108 T72 108 T96 108" stroke={C.sky} strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  火: {
    picture: 'một ngọn lửa',
    hint: 'Hai nét chấm hai bên như tia lửa bắn ra từ ngọn lửa.',
    art: (
      <g>
        <path d="M60 12 Q86 42 84 70 Q82 100 60 104 Q38 100 36 70 Q36 52 48 40 Q50 56 58 58 Q50 36 60 12 Z" fill="#f7a072" stroke={C.rose} strokeWidth="3" strokeLinejoin="round" />
        <path d="M60 52 Q74 70 70 86 Q66 98 60 98 Q52 98 50 86 Q48 72 60 52 Z" fill={C.butter} />
        {face(60, 82, 0.6)}
        <circle cx="26" cy="48" r="4" fill={C.gold} />
        <circle cx="94" cy="44" r="4" fill={C.gold} />
      </g>
    ),
  },
  土: {
    picture: 'một ụ đất có mầm cây',
    hint: 'Nét ngang dài phía dưới như mặt đất, nét sổ như mầm cây nhô lên.',
    art: (
      <g>
        <path d="M10 100 Q60 58 110 100 Z" fill={C.brown} stroke={C.ink} strokeWidth="2" />
        <path d="M60 78 L60 44" stroke={C.green} strokeWidth="5" strokeLinecap="round" />
        <path d="M60 52 Q44 40 40 50 Q50 58 60 52 Z M60 46 Q76 32 82 42 Q72 52 60 46 Z" fill={C.mint} stroke={C.green} strokeWidth="2" />
        <circle cx="40" cy="92" r="2.5" fill="#8a5f42" />
        <circle cx="78" cy="90" r="2.5" fill="#8a5f42" />
      </g>
    ),
  },
  心: {
    picture: 'một trái tim',
    hint: 'Liên tưởng tới trái tim; ba nét chấm như những nhịp đập.',
    art: (
      <g>
        <path d="M60 100 Q18 72 22 46 Q26 24 46 26 Q56 28 60 40 Q64 28 74 26 Q94 24 98 46 Q102 72 60 100 Z" fill={C.pink} stroke={C.rose} strokeWidth="3" />
        {face(60, 56, 0.8)}
        <path d="M100 20 l4 -6 M108 28 l7 -3 M104 36 l7 2" stroke={C.rose} strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  手: {
    picture: 'một bàn tay xòe',
    hint: 'Liên tưởng tới bàn tay xòe; các nét ngang như những ngón tay.',
    art: (
      <g fill={C.butter} stroke={C.ink} strokeWidth="2" strokeLinejoin="round">
        <rect x="34" y="56" width="52" height="46" rx="20" />
        <rect x="36" y="24" width="12" height="44" rx="6" />
        <rect x="50" y="16" width="12" height="50" rx="6" />
        <rect x="64" y="20" width="12" height="46" rx="6" />
        <rect x="78" y="30" width="11" height="38" rx="5.5" />
        <rect x="18" y="58" width="30" height="12" rx="6" transform="rotate(-35 33 64)" />
      </g>
    ),
  },
  言: {
    picture: 'một bong bóng lời nói',
    hint: 'Các nét ngang như những lời nói phát ra; phía dưới là chữ 口 (miệng).',
    art: (
      <g>
        <path d="M18 28 Q18 14 32 14 L88 14 Q102 14 102 28 L102 66 Q102 80 88 80 L52 80 L34 100 L38 80 L32 80 Q18 80 18 66 Z" fill={C.lilac} stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
        <path d="M36 34 L84 34 M40 48 L80 48 M44 62 L76 62" stroke={C.rose} strokeWidth="5" strokeLinecap="round" />
      </g>
    ),
  },
  辶: {
    picture: 'những bước chân trên con đường',
    hint: 'Nét cuối kéo dài như con đường, gợi nhớ nghĩa “đi lại, di chuyển”.',
    art: (
      <g>
        <path d="M8 98 Q60 70 112 98" stroke={C.brown} strokeWidth="10" fill="none" strokeLinecap="round" />
        {[
          [30, 60, -20],
          [52, 44, 10],
          [74, 58, -20],
          [94, 40, 10],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`rotate(${r} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx="7" ry="11" fill={C.pink} stroke={C.rose} strokeWidth="2" />
            <circle cx={x! - 4} cy={y! - 14} r="2.5" fill={C.rose} />
            <circle cx={x! + 3} cy={y! - 15} r="2.5" fill={C.rose} />
          </g>
        ))}
      </g>
    ),
  },
  糸: {
    picture: 'một cuộn chỉ tơ',
    hint: 'Liên tưởng tới cuộn chỉ tơ để nhớ nghĩa “sợi tơ nhỏ”.',
    art: (
      <g>
        <rect x="34" y="20" width="52" height="10" rx="4" fill={C.brown} />
        <rect x="34" y="88" width="52" height="10" rx="4" fill={C.brown} />
        <rect x="40" y="30" width="40" height="58" fill={C.pink} stroke={C.rose} strokeWidth="2" />
        {[40, 50, 60, 70, 80].map((y) => (
          <path key={y} d={`M40 ${y} L80 ${y - 6}`} stroke={C.rose} strokeWidth="2" />
        ))}
        <path d="M80 70 Q100 80 92 100 Q88 110 104 112" stroke={C.rose} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  金: {
    picture: 'những thỏi kim loại quý lấp lánh',
    hint: 'Liên tưởng tới thỏi vàng, đồng xu để nhớ nghĩa “kim loại”.',
    art: (
      <g>
        <path d="M24 88 L36 66 L84 66 L96 88 Z" fill={C.gold} stroke="#b8862b" strokeWidth="3" strokeLinejoin="round" />
        <path d="M40 66 L50 48 L80 48 L88 66 Z" fill={C.butter} stroke="#b8862b" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="30" cy="100" r="9" fill={C.butter} stroke="#b8862b" strokeWidth="3" />
        <path d="M86 26 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 Z" fill={C.butter} />
      </g>
    ),
  },
  食: {
    picture: 'một bát cơm nóng',
    hint: 'Liên tưởng tới bát cơm nóng hổi để nhớ nghĩa “ăn”.',
    art: (
      <g>
        <path d="M44 34 q6 -8 0 -16 M60 32 q6 -8 0 -16 M76 34 q6 -8 0 -16" stroke={C.sky} strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="60" cy="56" rx="38" ry="12" fill={C.white} stroke={C.ink} strokeWidth="2" />
        <path d="M22 56 Q24 96 60 98 Q96 96 98 56 Z" fill={C.pink} stroke={C.ink} strokeWidth="2" />
        {face(60, 74, 0.8)}
        <path d="M84 20 L104 56 M92 18 L110 52" stroke={C.brown} strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  目: {
    picture: 'một con mắt',
    hint: 'Liên tưởng tới con mắt; khung chữ có các nét ngang bên trong như mi mắt và con ngươi.',
    art: (
      <g>
        <path d="M10 60 Q60 14 110 60 Q60 106 10 60 Z" fill={C.white} stroke={C.ink} strokeWidth="3" />
        <circle cx="60" cy="60" r="20" fill={C.sky} stroke={C.blue} strokeWidth="3" />
        <circle cx="60" cy="60" r="9" fill={C.ink} />
        <circle cx="65" cy="54" r="4" fill={C.white} />
        <path d="M30 34 l-6 -8 M48 26 l-2 -10 M72 26 l2 -10 M90 34 l6 -8" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
}
