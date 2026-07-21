// ============================================================
//  찬송가 가사 데이터 (데모)
//
//  ※ 여기 담긴 곡들은 저작권이 소멸한 퍼블릭 도메인 찬송가의
//     "원문(영어)" 가사입니다. 데모용으로 넣어 두었습니다.
//  ※ 실제 앱에서 한국어 새찬송가 가사/악보를 쓰려면, 정식으로
//     확보한 내용으로 교체하거나 images/ 폴더의 이미지를 사용하세요.
//
//  형식:
//   번호: {
//     title: '한글 제목(=첫 줄, 짧은 문구)',
//     author: '작사자', year: 1700,
//     stanzas: [ ['1절 첫째 줄', '둘째 줄', ...], ['2절 ...'], ... ],
//     refrain: ['후렴 줄1', '후렴 줄2']   // (선택)
//   }
// ============================================================

window.HYMN_LYRICS = {
  // 1장 — Doxology (Old 100th)
  1: {
    title: '만복의 근원 하나님',
    author: 'Thomas Ken',
    year: 1674,
    stanzas: [
      [
        'Praise God, from whom all blessings flow;',
        'Praise Him, all creatures here below;',
        'Praise Him above, ye heavenly host;',
        'Praise Father, Son, and Holy Ghost. Amen.',
      ],
    ],
  },

  // 8장 — Holy, Holy, Holy
  8: {
    title: '거룩 거룩 거룩 전능하신 주님',
    author: 'Reginald Heber',
    year: 1826,
    stanzas: [
      [
        'Holy, holy, holy! Lord God Almighty!',
        'Early in the morning our song shall rise to Thee;',
        'Holy, holy, holy! merciful and mighty,',
        'God in three Persons, blessed Trinity!',
      ],
      [
        'Holy, holy, holy! all the saints adore Thee,',
        'Casting down their golden crowns around the glassy sea;',
        'Cherubim and seraphim falling down before Thee,',
        'Which wert, and art, and evermore shalt be.',
      ],
      [
        'Holy, holy, holy! Lord God Almighty!',
        'All Thy works shall praise Thy name, in earth and sky and sea;',
        'Holy, holy, holy! merciful and mighty,',
        'God in three Persons, blessed Trinity!',
      ],
    ],
  },

  // 23장 — O for a Thousand Tongues to Sing
  23: {
    title: '만입이 내게 있으면',
    author: 'Charles Wesley',
    year: 1739,
    stanzas: [
      [
        'O for a thousand tongues to sing',
        'My great Redeemer’s praise,',
        'The glories of my God and King,',
        'The triumphs of His grace!',
      ],
      [
        'My gracious Master and my God,',
        'Assist me to proclaim,',
        'To spread through all the earth abroad',
        'The honors of Thy name.',
      ],
      [
        'Jesus! the name that charms our fears,',
        'That bids our sorrows cease;',
        '’Tis music in the sinner’s ears,',
        '’Tis life, and health, and peace.',
      ],
    ],
  },

  // 305장 — Amazing Grace
  305: {
    title: '나 같은 죄인 살리신',
    author: 'John Newton',
    year: 1779,
    stanzas: [
      [
        'Amazing grace! how sweet the sound,',
        'That saved a wretch like me!',
        'I once was lost, but now am found,',
        'Was blind, but now I see.',
      ],
      [
        '’Twas grace that taught my heart to fear,',
        'And grace my fears relieved;',
        'How precious did that grace appear',
        'The hour I first believed!',
      ],
      [
        'Through many dangers, toils and snares,',
        'I have already come;',
        '’Tis grace hath brought me safe thus far,',
        'And grace will lead me home.',
      ],
    ],
  },
};
