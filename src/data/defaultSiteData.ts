import type { SiteData } from '../types/cms';

export const BUILTIN_GALLERY_IMAGES = [
  {
    label: '센터 로비 전경 (히어로)',
    url: '/src/assets/images/hero_care_sanctuary_1796103158139.jpg',
  },
  {
    label: '주야간보호 인지·원예 프로그램',
    url: '/src/assets/images/service_daycare_program_1796103159091.jpg',
  },
  {
    label: '노인공동생활가정 아늑한 거실',
    url: '/src/assets/images/service_group_home_1796103159332.jpg',
  },
  {
    label: '프리미엄 복지용구 쇼룸',
    url: '/src/assets/images/service_welfare_equipment_1796103160380.jpg',
  },
  {
    label: '맞춤 물리·재활 운동실',
    url: '/src/assets/images/post_rehab_wellness_1796103159962.jpg',
  },
];

export const THEME_PRESETS = [
  {
    id: 'cream-orange',
    name: '시그니처 크림 & 오렌지',
    description: '따뜻한 크림 배경과 생동감 있는 주황 포인트 컬러',
    theme: {
      presetId: 'cream-orange',
      backgroundColor: '#FAF6F0',
      surfaceColor: '#F3ECE2',
      cardColor: '#FFFFFF',
      textColor: '#1E1916',
      mutedTextColor: '#675C53',
      accentColor: '#D9681F',
      accentHoverColor: '#B85212',
      borderColor: '#E5DBCE',
      headingFont: 'Gowun Dodum',
      bodyFont: 'Gowun Dodum',
      radiusScale: 'balanced' as const,
    },
  },
  {
    id: 'warm-ivory-amber',
    name: '클래식 아이보리 & 앰버',
    description: '차분한 상아빛 여백과 깊은 호박색 포인트',
    theme: {
      presetId: 'warm-ivory-amber',
      backgroundColor: '#FCF9F4',
      surfaceColor: '#F4EFE6',
      cardColor: '#FFFFFF',
      textColor: '#1B1A18',
      mutedTextColor: '#625D56',
      accentColor: '#C85A17',
      accentHoverColor: '#A3470F',
      borderColor: '#E6DFD3',
      headingFont: 'Gowun Batang',
      bodyFont: 'IBM Plex Sans KR',
      radiusScale: 'sharp' as const,
    },
  },
  {
    id: 'linen-coral',
    name: '린넨 샌드 & 코랄 오렌지',
    description: '부드러운 린넨 톤과 온화한 코랄 오렌지',
    theme: {
      presetId: 'linen-coral',
      backgroundColor: '#F8F4ED',
      surfaceColor: '#EFE8DC',
      cardColor: '#FFFDF9',
      textColor: '#231D18',
      mutedTextColor: '#6E6257',
      accentColor: '#E0642B',
      accentHoverColor: '#BF4E1B',
      borderColor: '#E1D6C7',
      headingFont: 'Hahmlet',
      bodyFont: 'Noto Sans KR',
      radiusScale: 'soft' as const,
    },
  },
];

export const DEFAULT_SITE_DATA: SiteData = {
  siteInfo: {
    centerName: 'JH 건강한 복지센터',
    tagline: '어르신의 품격 있는 일상을 지키는 파주 문산의 따뜻한 동행',
    representative: '김진한',
    phone: '031-952-8539',
    address: '경기 파주시 문산읍 문산로 16',
    operatingHours: '주야간보호 08:30 – 18:00 · 공동생활가정 24시간 상시 돌봄',
    certificationText: '국민건강보험공단 노인장기요양보험 지정기관',
    footerNotice: '어르신 한 분 한 분의 존엄과 안전한 일상을 최우선으로 돌봅니다.',
  },
  theme: {
    ...THEME_PRESETS[0].theme,
  },
  hero: {
    kicker: '경기 파주시 문산읍 문산로 16 · 노인장기요양 전문기관',
    headline: '어르신의 하루가 편안하고 존중받는 공간, JH 건강한 복지센터',
    subheadline:
      '주야간보호센터의 활기찬 인지·재활 프로그램부터 내 집처럼 아늑한 노인공동생활가정, 맞춤형 복지용구 대여·구매까지 어르신과 가족 모두에게 가장 든든한 돌봄을 제공합니다.',
    primaryCtaLabel: '무료 입소·등급 상담 신청',
    secondaryCtaLabel: '서비스 자세히 보기',
    heroImageUrl: '/src/assets/images/hero_care_sanctuary_1796103158139.jpg',
    metrics: [
      { id: 'm1', value: '3대 통합 케어', label: '주야간보호 · 공동생활 · 복지용구' },
      { id: 'm2', value: '매일 장보기 · 직접 조리', label: '직접 담근 된장·간장으로 차린 집밥' },
      { id: 'm3', value: '85% ~ 100%', label: '노인장기요양보험 국비 지원' },
      { id: 'm4', value: '문산·파주 전역', label: '안전 도어투도어 차량 송영' },
    ],
  },
  about: {
    sectionLabel: '센터 철학 및 대표자 인사',
    headline: '가족의 마음을 담아 어르신의 두 번째 보금자리를 만듭니다',
    message:
      '안녕하십니까, JH 건강한 복지센터 대표 김진한입니다. 어르신을 모시는 일은 단순한 보호를 넘어 삶의 존엄과 기쁨을 지키는 소중한 약속입니다. 특히 어르신 건강의 기본은 바른 먹거리라는 신념으로, 외부 위탁 급식이 아닌 매일 직접 장을 본 신선한 식재료와 센터에서 정성껏 직접 담근 된장·간장으로 100% 직접 조리한 따뜻한 집밥을 대접하고 있습니다.',
    quote: '“어르신의 오늘이 편안해야 가족의 내일도 안심할 수 있습니다.” — 대표 김진한',
    pillars: [
      {
        id: 'p1',
        title: '매일 장보는 신선 식재료 · 직접 담근 장으로 직접 조리',
        description:
          '매일 아침 신선한 제철 식재료를 직접 장 보고, 센터에서 직접 담가 숙성한 된장·간장 등 전통 장류만을 사용해 모든 식사를 주방에서 직접 조리해 드립니다.',
      },
      {
        id: 'p2',
        title: '개인별 맞춤형 케어 플랜',
        description:
          '입소 초기 건강 상태와 인지 기능, 식습관을 면밀히 평가하여 어르신마다 최적화된 돌봄 및 재활 계획을 수립합니다.',
      },
      {
        id: 'p3',
        title: '채광과 환기를 고려한 치유 공간',
        description:
          '미끄럼 방지 원목 바닥, 전 구역 안전 손잡이, 공기청정 순환 시스템을 갖춘 쾌적하고 온화한 크림톤 인테리어로 설계했습니다.',
      },
      {
        id: 'p4',
        title: '보호자와의 투명한 소통',
        description:
          '어르신의 식사량, 혈압·체온 등 건강 체크, 프로그램 참여 모습을 보호자님께 정기적으로 상세히 공유합니다.',
      },
    ],
  },
  services: [
    {
      id: 'svc-daycare',
      number: '01',
      title: '주야간보호센터',
      subtitle: '낮 시간 집중 돌봄 · 송영 서비스 · 직접 조리 건강 식단',
      description:
        '아침에 전용 차량으로 안전하게 모셔와 전문 요양·간호 인력의 건강 체크, 치매 예방 인지 미술·원예 활동, 매일 장 본 신선 재료와 직접 담근 장류로 직접 조리한 식사, 맞춤 물리재활 후 저녁에 댁까지 모셔다드리는 데이케어 서비스입니다.',
      highlights: [
        '매일 장 본 신선한 식재료 · 직접 담근 된장·간장으로 100% 직접 조리',
        '파주 문산읍 및 인근 지역 안전 송영 차량 운행',
        '매일 오전·오후 활력 징후 체크 및 투약 관리',
        '치매 예방 인지 자극 · 실버 체조 · 음악/원예 테라피',
      ],
      imageUrl: '/src/assets/images/service_daycare_program_1796103159091.jpg',
      badgeText: '장기요양 1~5등급 · 인지지원등급 이용 가능',
    },
    {
      id: 'svc-grouphome',
      number: '02',
      title: '노인공동생활가정',
      subtitle: '9인 이하 소규모 정원 · 24시간 가정식 밀착 돌봄',
      description:
        '대형 요양원의 획일적인 환경이 아닌, 9인 이하 소규모 어르신들이 내 집처럼 아늑하고 조용한 공간에서 전문 요양보호사의 24시간 세심한 보살핌과 직접 조리한 정성 집밥을 누리며 함께 살아가는 주거형 돌봄 공간입니다.',
      highlights: [
        '소규모 정원제로 어르신 한 분께 집중하는 높은 돌봄 밀도',
        '매일 신선하게 장 본 재료와 직접 담근 장으로 조리하는 가정식 세 끼',
        '24시간 상주 케어 및 야간 응급 대응 시스템 완비',
        '가족의 자유로운 면회와 정서적 안정을 돕는 거실 중심 구조',
      ],
      imageUrl: '/src/assets/images/service_group_home_1796103159332.jpg',
      badgeText: '장기요양 1~2등급 · 시설급여 3~5등급 입소 상담',
    },
    {
      id: 'svc-equipment',
      number: '03',
      title: '복지용구 사업소',
      subtitle: '공단 급여 적용 구매·대여 · 가정 내 안전 환경 컨설팅',
      description:
        '어르신의 신체 기능 유지와 낙상 예방을 위해 전동침대, 수동휠체어, 보행기, 욕창예방 매트리스, 목욕의자 등 국가 인증 복지용구를 국민건강보험공단 지원 혜택을 적용해 합리적으로 안내해 드립니다.',
      highlights: [
        '연 한도액 160만 원 내 최대 85~100% 공단 급여 지원',
        '전담 복지용구 상담사의 가정 방문 설치 및 사용법 안내',
        '전동침대·휠체어 등 대여 품목 정기 소독 및 사후 관리',
        '장기요양 인정서 기준 본인부담률(15% / 9% / 6% / 0%) 즉시 조회',
      ],
      imageUrl: '/src/assets/images/service_welfare_equipment_1796103160380.jpg',
      badgeText: '문산 지역 당일 상담 및 신속 배송 설치',
    },
  ],
  programs: [
    {
      id: 'pr1',
      time: '08:30 – 09:40',
      title: '등원 송영 및 아침 건강 체크',
      description: '전문 송영 차량으로 안전하게 등원 후 혈압, 체온, 산소포화도 확인 및 따뜻한 차 한 잔으로 하루를 시작합니다.',
    },
    {
      id: 'pr2',
      time: '10:00 – 11:30',
      title: '인지 활성화 · 실버 체조 프로그램',
      description: '치매 예방 워크북, 회상 치료, 원예·공예 활동과 관절 가동 범위를 넓히는 순한 신체 재활 운동을 진행합니다.',
    },
    {
      id: 'pr3',
      time: '12:00 – 13:30',
      title: '매일 장 본 직접 조리 점심 식사 및 휴식',
      description:
        '매일 신선하게 장 본 재료와 직접 담근 된장·간장으로 정성껏 직접 조리한 따뜻한 식사 후, 햇살 쉼터에서 편안한 휴식을 취합니다.',
    },
    {
      id: 'pr4',
      time: '14:00 – 16:00',
      title: '오후 특별 활동 및 물리·온열 케어',
      description: '노래 교실, 웃음 치료, 감각 자극 놀이와 함께 찜질·마사지 등 개인별 맞춤 컨디션 관리가 이루어집니다.',
    },
    {
      id: 'pr5',
      time: '16:10 – 18:00',
      title: '오후 영양 간식 및 안전한 귀가 송영',
      description: '제철 과일·건강 죽 등 간식을 드신 뒤, 오늘 하루의 활동 기록을 정리하여 보호자님 댁까지 안전하게 모셔다드립니다.',
    },
  ],
  equipments: [
    {
      id: 'eq1',
      name: '전동침대 (3모터 높이·등판·다리 조절)',
      benefitType: '대여',
      copayGuide: '일반 15% 기준 월 약 12,000원대',
      description: '낙상 방지 안전 난간과 리모컨 각도 조절 기능을 갖추어 와상·거동 불편 어르신의 생활 편의를 돕습니다.',
      specs: '식탁판 포함 · 무소음 모터 · 정기 살균 소독',
    },
    {
      id: 'eq2',
      name: '초경량 접이식 수동 휠체어',
      benefitType: '대여',
      copayGuide: '일반 15% 기준 월 약 7,000원대',
      description: '차량 트렁크에 손쉽게 실을 수 있는 알루미늄 프레임과 충격 흡수 타이어로 외출 시 편안한 승차감을 제공합니다.',
      specs: '무게 11kg 내외 · 보호자 브레이크 · 안전벨트 기본 장착',
    },
    {
      id: 'eq3',
      name: '실버카 · 다기능 성인용 보행기',
      benefitType: '구매',
      copayGuide: '본인부담 15% 기준 약 3만 원대부터',
      description: '보행 중 잠시 앉아 쉴 수 있는 의자와 수납 바구니, 원터치 주차 브레이크가 탑재되어 산책이 안전해집니다.',
      specs: '4단계 높이 조절 · 4륜 회전 캐스터 · 미끄럼 방지 패드',
    },
    {
      id: 'eq4',
      name: '미끄럼 방지 목욕의자 (등받이·팔걸이형)',
      benefitType: '구매',
      copayGuide: '본인부담 15% 기준 약 1만 원대부터',
      description: '물기가 많은 욕실에서 어르신이 안전하게 앉아 목욕하실 수 있도록 배수구와 흡착 고무발이 설계된 전용 의자입니다.',
      specs: '녹슬지 않는 알루미늄 · EVA 온감 패드 · 높이 5단 조절',
    },
    {
      id: 'eq5',
      name: '욕창예방 교대부양 에어 매트리스',
      benefitType: '구매·대여',
      copayGuide: '급여 대상자 본인부담 6~15% 적용',
      description: '공기압이 교대로 순환하여 침대 위 장시간 생활하시는 어르신의 피부 압박을 분산하고 혈액 순환을 돕습니다.',
      specs: '저소음 펌프 · 방수 통기성 커버 · 압력 단계 조절',
    },
    {
      id: 'eq6',
      name: '인체공학 T형/4점식 지팡이 & 안전손잡이',
      benefitType: '구매',
      copayGuide: '본인부담 15% 기준 약 4천 원~1만 원대',
      description: '실내 화장실·현관에 설치하는 안전손잡이와 미끄럼을 잡아주는 4발 지팡이로 가정 내 낙상 사고를 예방합니다.',
      specs: '야광 포인트 · 원목/소프트 그립 · 길이 미세 조절',
    },
  ],
  posts: [
    {
      id: 'post-meal-pride',
      title: '매일 새벽 장보고 직접 담근 된장·간장으로 차리는 100% 직접 조리 건강 밥상',
      category: '공지사항',
      summary:
        '외부 배달 급식이 아닌, 매일 아침 직접 고른 신선한 식재료와 센터에서 정성껏 담근 전통 장류로 어르신의 한 끼를 직접 조리합니다.',
      content:
        'JH 건강한 복지센터가 가장 자부심을 가지고 지키는 원칙은 바로 "어르신 식사는 내 부모님 밥상처럼 직접 짓는다"는 것입니다.\n\n대량 납품되는 반조리·위탁 급식을 사용하지 않고, 매일 아침 신선한 채소와 제철 식재료를 직접 장을 봐와 센터 주방에서 정성껏 직접 조리합니다.\n\n특히 국과 나물, 반찬의 기본이 되는 된장과 간장 등 장 종류 역시 센터에서 직접 담가 깊고 자극적이지 않은 구수한 집밥의 맛을 살렸습니다.\n\n저작·연하 기능과 기저질환에 맞춘 세심한 조리로 어르신들의 식사 만족도와 소화 건강을 함께 챙기고 있습니다.',
      imageUrl: '/src/assets/images/service_group_home_1796103159332.jpg',
      author: '김진한 대표',
      publishedAt: '2026-11-28',
      featured: true,
      status: 'published',
    },
    {
      id: 'post-1',
      title: 'JH 건강한 복지센터 공식 홈페이지 개편 및 무료 장기요양등급 상담 안내',
      category: '공지사항',
      summary:
        '파주시 문산읍 어르신과 보호자분들을 위해 주야간보호, 노인공동생활가정, 복지용구 안내와 온라인 상담 시스템을 새롭게 오픈했습니다.',
      content:
        '안녕하세요, JH 건강한 복지센터 대표 김진한입니다.\n\n어르신을 모시는 보호자분들이 센터의 하루 일과와 프로그램, 그리고 복잡하게 느껴질 수 있는 노인장기요양등급 신청 절차를 한눈에 확인하실 수 있도록 홈페이지를 새롭게 단장했습니다.\n\n장기요양등급이 아직 없으신 경우에도 공단 신청 절차부터 방문 조사 준비, 등급 판정 후 서비스 연계까지 무료로 친절히 안내해 드리고 있습니다.\n\n언제든 031-952-8539로 전화 주시거나 홈페이지 하단 상담 신청을 남겨주시면 빠르게 연락드리겠습니다.',
      imageUrl: '/src/assets/images/hero_care_sanctuary_1796103158139.jpg',
      author: '김진한 대표',
      publishedAt: '2026-11-24',
      featured: true,
      status: 'published',
    },
    {
      id: 'post-2',
      title: '가을맞이 인지 원예 테라피 – 생화로 채운 행복한 오후 시간',
      category: '프로그램 소식',
      summary:
        '어르신들이 직접 계절 꽃을 다듬고 꽂으며 소근육 운동과 정서적 안정을 경험한 인지 원예 프로그램 현장을 소개합니다.',
      content:
        '이번 주 오전 인지 프로그램에서는 싱그러운 국화와 수국, 유칼립투스를 활용한 꽃꽂이 원예 치료를 진행했습니다.\n\n꽃의 향기를 맡고 색감을 고르시는 과정에서 어르신들의 옛 추억 이야기가 자연스럽게 꽃을 피웠고, 가위를 사용하여 줄기를 다듬는 섬세한 동작으로 소근육 기능 유지에도 큰 도움이 되었습니다.\n\n완성된 꽃바구니는 어르신들이 직접 댁으로 모시고 가실 수 있도록 포장해 드려 보호자분들의 만족도도 매우 높았습니다.',
      imageUrl: '/src/assets/images/service_daycare_program_1796103159091.jpg',
      author: '복지팀 사회복지사',
      publishedAt: '2026-11-18',
      featured: true,
      status: 'published',
    },
    {
      id: 'post-3',
      title: '겨울철 실내 낙상 예방을 위한 하체 근력 스트레칭 3가지',
      category: '건강정보',
      summary:
        '기온이 내려가는 계절, 어르신의 관절이 굳기 쉬운 시기에 의자에 앉아서도 안전하게 따라 할 수 있는 하체 강화 운동법을 안내합니다.',
      content:
        '날씨가 쌀쌀해지면 근육과 인대가 경직되어 작은 문턱이나 미끄러운 욕실에서도 낙상 위험이 높아집니다.\n\n1. 의자에 바르게 앉아 무릎 펴고 5초 버티기 (좌우 각 10회)\n2. 벽이나 안전바를 잡고 까치발 들기 (종아리 근력 강화 10회)\n3. 앉은 상태에서 발목 천천히 돌리기 (혈액순환 촉진)\n\nJH 건강한 복지센터에서는 매일 오전 전담 인력의 관찰 하에 어르신 체력 수준에 맞는 안전한 순환 스트레칭을 함께 진행하고 있습니다.',
      imageUrl: '/src/assets/images/post_rehab_wellness_1796103159962.jpg',
      author: '건강관리팀',
      publishedAt: '2026-11-12',
      featured: false,
      status: 'published',
    },
    {
      id: 'post-4',
      title: '노인장기요양보험 복지용구 연 160만 원 한도 및 감경 혜택 총정리',
      category: '복지용구 안내',
      summary:
        '장기요양등급 보유 어르신이 전동침대, 휠체어, 지팡이 등을 구매·대여할 때 적용되는 본인부담률과 신청 서류를 알기 쉽게 정리했습니다.',
      content:
        '노인장기요양등급(1~5등급, 인지지원등급)을 받으신 어르신은 연간 160만 원 한도 내에서 지정 복지용구를 매우 적은 본인부담금으로 이용하실 수 있습니다.\n\n- 일반 대상자: 급여가의 15% 본인부담 (공단 85% 지원)\n- 감경 대상자(건강보험료 기준): 6% 또는 9% 본인부담\n- 기초생활수급자: 본인부담 0% (전액 공단 지원)\n\nJH 건강한 복지센터 복지용구 사업소에서는 어르신 댁 환경에 꼭 필요한 품목만 정직하게 추천해 드리며, 공단 전산 조회부터 배송·설치까지 원스톱으로 도와드립니다.',
      imageUrl: '/src/assets/images/service_welfare_equipment_1796103160380.jpg',
      author: '복지용구 상담실',
      publishedAt: '2026-11-05',
      featured: false,
      status: 'published',
    },
  ],
  seo: {
    metaTitle: 'JH 건강한 복지센터 – 파주 문산 주야간보호·노인공동생활가정·복지용구',
    metaDescription:
      '경기 파주시 문산읍 문산로 16 위치한 JH 건강한 복지센터입니다. 주야간보호센터, 9인 이하 노인공동생활가정, 공단 지정 복지용구 맞춤 상담을 제공합니다. 대표 김진한 · 031-952-8539',
    keywords: 'JH 건강한 복지센터, 파주 주야간보호센터, 문산 주간보호, 파주 노인공동생활가정, 파주 복지용구, 장기요양등급 상담',
    ogTitle: 'JH 건강한 복지센터 – 어르신의 품격 있는 일상을 지키는 따뜻한 동행',
    ogDescription:
      '파주 문산읍 주야간보호 · 노인공동생활가정 · 복지용구 통합 케어. 무료 입소 및 등급 상담 031-952-8539',
    ogImage: '/src/assets/images/hero_care_sanctuary_1796103158139.jpg',
    canonicalUrl: '',
    robotsIndex: true,
    organizationType: 'LocalBusiness',
  },
  social: {
    kakaoChannelUrl: 'https://pf.kakao.com/',
    naverBlogUrl: 'https://blog.naver.com/',
    instagramUrl: 'https://www.instagram.com/',
    youtubeUrl: 'https://www.youtube.com/',
    mapShareUrl: 'https://map.naver.com/p/search/경기%20파주시%20문산읍%20문산로%2016',
  },
  visibility: {
    about: true,
    services: true,
    programs: true,
    equipment: true,
    posts: true,
    consultation: true,
  },
  updatedAt: new Date().toISOString(),
};
