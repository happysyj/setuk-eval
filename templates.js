const SUBJECT_TEMPLATES = {
  common: {
    groupId: "common",
    label: "공통",
    criteria: [
      { id: "participation", title: "수업 참여도 및 태도", desc: "수업 시간에 집중하고 질문·발표 등에 적극적으로 참여했는가?" },
      { id: "understanding", title: "개념 이해 및 교과 역량", desc: "교과의 핵심 개념을 정확히 이해하고 문제나 과제에 적용했는가?" },
      { id: "inquiry", title: "탐구 및 문제 해결력", desc: "궁금한 점을 스스로 조사·탐구하고 논리적으로 해결하려 노력했는가?" },
      { id: "collaboration", title: "협력 및 의사소통", desc: "모둠 활동·토론·발표에서 친구들과 협력하고 생각을 잘 전달했는가?" },
      { id: "careerLink", title: "진로 연계 및 심화 확장", desc: "수업 내용을 자신의 관심 분야나 진로와 연결하여 확장 탐구했는가?" }
    ],
    placeholders: {
      mainActivity: "예: ○○ 주제의 모둠 발표 활동에서 자료 조사와 그래프 분석을 맡아 핵심 근거를 정리하고 발표함.",
      problemSolvingNote: "예: 데이터 해석에 오류가 있어 교과서 개념을 다시 확인하고, 선생님께 질문하여 분석 방법을 수정함.",
      deepDive: "예: 수업에서 배운 내용을 바탕으로 관련 도서 『○○』를 읽고, 희망 진로(△△)와 연결한 탐구 보고서를 작성함.",
      growth: "예: 근거를 들어 논리적으로 설명하는 능력이 향상되었으며, 다음 학기에는 실험 설계까지 주도적으로 도전해 보고 싶음."
    },
    draftTemplates: {
      participation: "수업에 성실히 참여하며 핵심 질문과 발표로 학습 분위기를 주도함.",
      understanding: "교과의 핵심 개념을 정확히 이해하고 다양한 과제에 유연하게 적용함.",
      inquiry: "호기심을 바탕으로 스스로 자료를 탐색하고 논리적으로 문제를 해결함.",
      collaboration: "모둠 활동에서 구성원과 원활히 소통하며 공동의 목표 달성에 기여함.",
      careerLink: "교과 내용을 자신의 진로 및 관심 분야와 연결하여 심화 탐구로 확장함."
    }
  },
  korean: {
    groupId: "korean",
    label: "국어",
    criteria: [
      { id: "reading", title: "독해 및 비판적 사고", desc: "글과 작품의 맥락·의도를 깊이 있게 이해하고 비판적으로 해석했는가?" },
      { id: "writing", title: "논리적 글쓰기 및 표현", desc: "근거와 구조를 갖추어 자신의 생각을 명료한 문장으로 표현했는가?" },
      { id: "speaking", title: "말하기·듣기 및 토론", desc: "상대의 의견을 경청하고 타당한 근거로 발표·토론에 참여했는가?" },
      { id: "literature", title: "문학적 감수성 및 공감", desc: "작품 속 인물과 시대에 공감하며 다양한 관점을 탐구했는가?" },
      { id: "careerLink", title: "매체 활용 및 진로 연계", desc: "독서·비평·매체 제작 활동을 관심 분야와 연결해 확장했는가?" }
    ],
    placeholders: {
      mainActivity: "예: 비문학 독서 비평 활동에서 ○○ 글을 요약하고 찬반 논거를 비교해 서평을 작성함.",
      problemSolvingNote: "예: 주장을 뒷받침할 근거가 부족해 관련 통계와 추가 도서를 찾아 논지 구조를 재구성함.",
      deepDive: "예: 현대 소설 『○○』의 사회상을 진로 분야와 연결해 비교 감상문을 작성하고 발표함.",
      growth: "예: 글의 논리적 흐름을 점검하는 습관이 생겼으며, 설득력 있는 표현력을 더 기르고 싶음."
    },
    draftTemplates: {
      reading: "지문과 작품의 핵심 맥락을 정확히 파악하고 비판적으로 해석하는 역량이 돋보임.",
      writing: "명확한 논지와 타당한 근거를 갖춘 완성도 높은 글을 작성함.",
      speaking: "토론과 발표에서 상대 의견을 경청하고 자신의 주장을 조리 있게 전달함.",
      literature: "문학 작품의 주제 의식을 깊이 공감하며 다각적인 시각으로 감상함.",
      careerLink: "독서 및 매체 탐구 활동을 관심 진로와 연계하여 확장적 사고를 보임."
    }
  },
  english: {
    groupId: "english",
    label: "영어",
    criteria: [
      { id: "comprehension", title: "독해 및 정보 파악", desc: "영어 지문의 핵심 내용과 세부 정보를 정확히 파악했는가?" },
      { id: "expression", title: "영작 및 어휘·문법 활용", desc: "배운 어휘와 구문을 활용해 자신의 생각을 자연스럽게 작성했는가?" },
      { id: "speaking", title: "말하기·듣기 의사소통", desc: "영어 발표·대화 활동에 자신감 있게 참여하며 의사소통했는가?" },
      { id: "collaboration", title: "협력 및 프로젝트 수행", desc: "모둠 영어 과제에서 역할을 성실히 수행하고 피드백을 주고받았는가?" },
      { id: "careerLink", title: "문화 이해 및 진로 연계", desc: "영어 자료·시사 기사를 진로 또는 세계 시민 의식과 연결했는가?" }
    ],
    placeholders: {
      mainActivity: "예: 환경 문제 관련 영문 기사를 읽고 핵심 내용을 요약한 뒤 영어 PPT 발표를 진행함.",
      problemSolvingNote: "예: 전문 어휘 해석이 어려워 문맥 단서와 영영 사전을 활용해 정확한 의미를 정리함.",
      deepDive: "예: 희망 진로와 관련된 해외 TED 강연 또는 영문 기사를 찾아 주요 표현을 정리하고 감상문을 작성함.",
      growth: "예: 영어로 의견을 구조화해 말하는 자신감이 늘었으며, 자연스러운 연결 표현을 더 익히고 싶음."
    },
    draftTemplates: {
      comprehension: "영문 지문의 중심 내용과 세부 정보를 정확히 독해하여 핵심을 파악함.",
      expression: "학습한 어휘와 구문을 적절히 활용하여 논리적인 영어 문장을 구성함.",
      speaking: "영어 말하기 및 발표 활동에 적극적으로 참여하며 원활한 의사소통 능력을 보임.",
      collaboration: "모둠 프로젝트에서 구성원과 협력하며 과제 완성도를 높이는 데 기여함.",
      careerLink: "영문 자료를 활용해 진로 및 글로벌 이슈를 주도적으로 탐구함."
    }
  },
  math: {
    groupId: "math",
    label: "수학",
    criteria: [
      { id: "understanding", title: "개념 및 원리 이해", desc: "공식을 단순 암기하지 않고 수학적 원리와 성질을 이해했는가?" },
      { id: "reasoning", title: "논리적 추론 및 증명", desc: "조건과 성질을 연결해 타당한 풀이 과정과 근거를 제시했는가?" },
      { id: "problemSolving", title: "문제 해결 전략", desc: "복합·응용 문제에서 적절한 전략을 세워 끝까지 해결하려 했는가?" },
      { id: "communication", title: "수학적 의사소통", desc: "풀이 과정을 기호·그래프·말로 명확하게 설명하고 공유했는가?" },
      { id: "careerLink", title: "실생활·진로 연계", desc: "수학 개념을 데이터 분석, 실생활, 진로 분야에 적용해 보았는가?" }
    ],
    placeholders: {
      mainActivity: "예: 함수 단원 탐구 활동에서 실생활 데이터를 함수식으로 모델링하고 그래프 특성을 분석함.",
      problemSolvingNote: "예: 조건 해석 실수로 오답이 반복되어 풀이 단계를 점검하고, 다른 접근법으로 검산함.",
      deepDive: "예: 확률·통계 개념을 활용해 ○○ 설문 결과를 분석하거나 진로 분야의 수리적 원리를 탐구함.",
      growth: "예: 식의 의미를 그래프로 연결해 이해하는 힘이 길러졌으며, 증명 과정을 더 치밀하게 써 보고 싶음."
    },
    draftTemplates: {
      understanding: "핵심 수학적 개념과 원리를 정확히 이해하고 이를 문제 상황에 적용함.",
      reasoning: "논리적인 추론 과정을 거쳐 타당한 근거로 풀이 과정을 전개함.",
      problemSolving: "복잡한 문제에서도 다양한 해결 전략을 탐색하며 끈기 있게 해결함.",
      communication: "수식과 그래프를 활용해 자신의 풀이 과정을 명확하게 설명하고 공유함.",
      careerLink: "수학적 개념을 실생활 및 관심 진로와 연결하여 확장 탐구함."
    }
  },
  social: {
    groupId: "social",
    label: "사회",
    criteria: [
      { id: "understanding", title: "사회 현상 및 개념 이해", desc: "역사·지리·정치·경제 등 핵심 개념과 맥락을 정확히 이해했는가?" },
      { id: "dataAnalysis", title: "자료 해석 및 통계 활용", desc: "지도·도표·사료·기사 등 다양한 자료를 근거로 분석했는가?" },
      { id: "criticalThinking", title: "비판적 사고 및 대안 제시", desc: "사회 문제를 다각적으로 바라보고 합리적 대안을 제시했는가?" },
      { id: "collaboration", title: "토론·소통 및 시민 의식", desc: "서로 다른 입장을 존중하며 토론과 공동 활동에 참여했는가?" },
      { id: "careerLink", title: "시사·진로 연계 탐구", desc: "사회 이슈를 자신의 진로 및 지역사회 문제와 연결했는가?" }
    ],
    placeholders: {
      mainActivity: "예: 지역 인구 변화 통계 자료를 분석하여 문제점을 도출하고 정책 제언 발표에 참여함.",
      problemSolvingNote: "예: 서로 다른 출처의 통계 기준이 달라 원자료의 정의를 비교해 일관된 기준으로 재정리함.",
      deepDive: "예: 최근 시사 이슈 ○○에 대해 관련 법·제도나 역사적 배경을 조사해 탐구 보고서를 작성함.",
      growth: "예: 한 가지 현상을 여러 이해관계자의 시각에서 바라보는 태도를 기르게 됨."
    },
    draftTemplates: {
      understanding: "사회 현상의 구조와 핵심 개념의 맥락을 정확하게 이해함.",
      dataAnalysis: "통계·사료·기사 등 다양한 자료를 비판적으로 분석하여 논거로 활용함.",
      criticalThinking: "사회 문제를 다각도로 고찰하고 합리적인 해결 방안을 모색함.",
      collaboration: "토론에서 타인의 입장을 존중하며 성숙한 민주시민 의식을 보임.",
      careerLink: "시사 이슈와 진로 분야를 연계한 심화 탐구로 사고의 폭을 넓힘."
    }
  },
  science: {
    groupId: "science",
    label: "과학",
    criteria: [
      { id: "understanding", title: "과학 개념 및 원리 이해", desc: "자연 현상과 과학 법칙·원리를 정확히 이해하고 설명했는가?" },
      { id: "experiment", title: "탐구 설계 및 실험 수행", desc: "가설을 세우고 변인을 통제해 안전하고 정확하게 실험했는가?" },
      { id: "dataAnalysis", title: "결과 분석 및 결론 도출", desc: "관찰·측정 데이터를 표/그래프로 해석하고 타당한 결론을 내렸는가?" },
      { id: "collaboration", title: "협력 및 과학적 소통", desc: "실험·토의에서 역할을 나누고 근거 중심으로 의견을 공유했는가?" },
      { id: "careerLink", title: "과학기술·진로 연계", desc: "과학 원리를 첨단 기술, 환경, 의학 등 관심 분야와 연결했는가?" }
    ],
    placeholders: {
      mainActivity: "예: ○○ 실험에서 변인 통제를 설계하고 측정값을 그래프로 정리해 원리를 검증함.",
      problemSolvingNote: "예: 예상과 다른 오차가 발생해 실험 조건을 점검하고 반복 측정하여 오차 원인을 분석함.",
      deepDive: "예: 수업 개념과 관련된 최신 과학 기사나 논문 요약을 찾아 진로 분야에의 활용 가능성을 탐구함.",
      growth: "예: 가설-실험-해석의 탐구 과정을 스스로 점검하는 역량이 향상됨."
    },
    draftTemplates: {
      understanding: "과학적 개념과 자연 현상의 원리를 체계적으로 이해하고 설명함.",
      experiment: "가설 설정과 변인 통제를 바탕으로 탐구 실험을 성실히 설계·수행함.",
      dataAnalysis: "실험 데이터를 객관적으로 해석하여 타당한 과학적 결론을 도출함.",
      collaboration: "모둠 실험에서 안전 수칙을 지키며 협력적으로 역할을 수행함.",
      careerLink: "과학 원리를 실생활 기술 및 진로 분야와 연결하여 심화 탐구함."
    }
  },
  arts: {
    groupId: "arts",
    label: "예체능 / 기타",
    criteria: [
      { id: "participation", title: "수업 참여 및 기본 기능", desc: "실습·연습·활동에 성실히 참여하고 기본 기능을 익혔는가?" },
      { id: "creativity", title: "창의적 표현 및 응용", desc: "자신만의 아이디어나 감각을 살려 창의적으로 표현·응용했는가?" },
      { id: "effort", title: "자기주도 연습 및 끈기", desc: "부족한 부분을 스스로 점검하며 꾸준히 개선하려 노력했는가?" },
      { id: "collaboration", title: "협동심 및 배려", desc: "동료와 호흡을 맞추고 규칙·안전을 지키며 서로 배려했는가?" },
      { id: "careerLink", title: "감상·비평 및 진로 연계", desc: "작품/경기/활동의 가치를 감상·분석하고 관심 분야와 연결했는가?" }
    ],
    placeholders: {
      mainActivity: "예: ○○ 프로젝트/실기 활동에서 아이디어를 구상하고 제작·연습 과정을 거쳐 결과물을 완성함.",
      problemSolvingNote: "예: 원하는 표현/동작이 잘 나오지 않아 영상 자료를 참고하고 동료 피드백을 반영해 수정함.",
      deepDive: "예: 관련 분야의 작가·작품·전시·경기 등을 조사하고 느낀 점을 활동에 적용해 봄.",
      growth: "예: 꾸준한 연습이 결과의 완성도를 높인다는 것을 체감하고 협업의 즐거움을 배움."
    },
    draftTemplates: {
      participation: "실습과 활동에 적극적으로 참여하며 기본 기능을 성실히 습득함.",
      creativity: "개성 있는 아이디어와 감각으로 창의적인 표현 역량을 발휘함.",
      effort: "자신의 부족한 점을 점검하고 꾸준히 보완하려는 끈기를 보임.",
      collaboration: "활동 중 동료와 협력하고 규칙을 준수하며 배려하는 태도를 보임.",
      careerLink: "감상과 분석을 통해 교과 활동을 자신의 관심 분야로 확장함."
    }
  }
};
