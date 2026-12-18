export type TaskState = 0 | 1 | 2 | 3 // 0: 시작 전, 1: 진행 중, 2: 완료, 3: 해당 없음

export interface OnboardingTask {
  id: number
  title: string
  deptIndex: number
  keywords: string
  steps: [string, string, string]
  iconKey: 'portal' | 'idcard' | 'cert' | 'parking' | 'entry' | 'pc'
  accentBg: string
  accentFg: string
  verifiedDept?: boolean
}

export interface ContactTeam {
  name: string
  deptCode: string
  rows: Array<{ label: string; number: string; isExtension?: boolean }>
}

export const DEPARTMENTS = [
  '전체 부서',
  '정보화데이터담당관',
  '조직인사담당관',
  '운영지원과 행정복지팀',
  '운영지원과 비상기획보안팀',
  '소속 부서 서무',
] as const

export const STATE_LABELS: Record<TaskState, string> = {
  0: '시작 전',
  1: '진행 중',
  2: '완료',
  3: '해당 없음',
}

export const TASKS: OnboardingTask[] = [
  {
    id: 0,
    title: '포털 계정 신청',
    deptIndex: 1,
    keywords: '업무포털 로그인 아이디',
    steps: [
      '기존 계정 유무와 신규 발급 또는 소속 변경 여부를 확인해요.',
      '서무에게 계정 신청 양식과 제출 경로를 받아 지정된 방법으로 요청해요.',
      '승인 후 로그인해서 소속과 기본 메뉴를 확인해요.',
    ],
    iconKey: 'portal',
    accentBg: '#EFF6FF',
    accentFg: '#1D4ED8',
  },
  {
    id: 1,
    title: '공무원증 신청',
    deptIndex: 2,
    keywords: '신분증 사진',
    steps: [
      '신규 발급, 재발급, 기존 신분증 사용 중 어디에 해당하는지 확인해요. 군인은 별도 신분증 적용 여부를 물어보세요.',
      '인사 담당자에게 신청 양식과 사진 규격을 확인하고 지정된 경로로 제출해요.',
      '수령 후 별도의 청사 출입 등록이 필요한지 확인해요.',
    ],
    iconKey: 'idcard',
    accentBg: '#F3EEFF',
    accentFg: '#6D28D9',
  },
  {
    id: 2,
    title: 'MPKI, GPKI 신청',
    deptIndex: 1,
    keywords: '인증서 전자서명 군 행정',
    steps: [
      'MPKI는 군 업무에서, GPKI는 행정 업무에서 본인 확인과 전자서명에 쓰여요. 사용하는 체계에 어떤 인증서가 필요한지 확인해요.',
      '기존 인증서의 사용 가능 여부를 확인한 뒤 필요한 종류만 등록 담당자에게 발급 또는 변경 요청해요.',
      '안내받은 공식 경로에서 발급받고 업무 체계에 로그인해 보세요.',
    ],
    iconKey: 'cert',
    accentBg: '#ECFDF5',
    accentFg: '#047857',
  },
  {
    id: 3,
    title: '주차등록',
    deptIndex: 3,
    keywords: '차량 자동차 주차등록',
    steps: [
      '근무 청사의 직원 차량 등록 대상과 이용 조건을 확인해요.',
      '청사 주차 담당자에게 차량등록증 등 필요한 증빙과 제출 방법을 확인해 신청해요.',
      '등록 결과와 이용 가능한 주차 구역을 확인해요.',
    ],
    iconKey: 'parking',
    accentBg: '#EFF6FF',
    accentFg: '#0369A1',
  },
  {
    id: 4,
    title: '청사 출입 등록(임시)',
    deptIndex: 4,
    keywords: '임시출입증 청사',
    steps: [
      '방문 전에 서무에게 임시 출입 신청 창구와 준비할 신분증을 확인해요.',
      '근무 청사 안내에 따라 임시 출입을 신청하고 출입 가능 기간을 확인해요.',
      '상시 출입으로 전환하는 방법과 임시증 반납 장소를 확인해요.',
    ],
    iconKey: 'entry',
    accentBg: '#FFF7ED',
    accentFg: '#C2410C',
    verifiedDept: true,
  },
  {
    id: 5,
    title: '업무용 PC 관련',
    deptIndex: 5,
    keywords: '컴퓨터 장비 전산',
    steps: [
      '배정 좌석과 장비 지급 여부를 확인해요.',
      '부서 장비 담당자에게 필요한 장비와 초기 설정 지원을 요청해요.',
      '배정된 장비의 정상 작동 여부를 확인해요.',
    ],
    iconKey: 'pc',
    accentBg: '#ECFEFF',
    accentFg: '#0E7490',
  },
]

export const CONTACT_TEAMS: ContactTeam[] = [
  {
    name: '조직인사담당관 · 공무원인사팀',
    deptCode: 'Z0001881690401',
    rows: [
      { label: '인사기록 · 호봉', number: '6047' },
      { label: '공무원 인사', number: '4690' },
      { label: '복무', number: '6046' },
    ],
  },
  {
    name: '조직인사담당관 · 군인사팀',
    deptCode: 'Z0001901690401',
    rows: [
      { label: '육군 인사', number: '6072' },
      { label: '해군 인사', number: '6077' },
      { label: '공군 인사', number: '6074' },
      { label: '군인 복무', number: '6076' },
    ],
  },
  {
    name: '운영지원과 · 행정복지팀',
    deptCode: 'Z0001821690207',
    rows: [
      { label: '시설 및 물품관리', number: '6693' },
      { label: '대전청사 행정복지', number: '1872' },
      { label: '맞춤형 복지', number: '6616' },
    ],
  },
  {
    name: '운영지원과 · 비상기획보안팀',
    deptCode: 'Z0001831690207',
    rows: [{ label: '출입 총괄', number: '내선 6089 / 6626', isExtension: true }],
  },
  {
    name: '운영지원과 · 재무팀',
    deptCode: 'Z0001811690207',
    rows: [
      { label: '공무원 급여', number: '6664' },
      { label: '군인 급여', number: '6668' },
      { label: '공무직 급여', number: '6688' },
    ],
  },
]

export const TASK_CONTACT_GROUPS: Record<number, number[]> = {
  1: [0],
  3: [2],
  4: [3],
  5: [2],
}

export const DAPA_URLS = {
  empSearch: 'https://www.dapa.go.kr/dapa/emp/empSearch/empSearchView.do?menuSeq=3138',
  orgChart: 'https://www.dapa.go.kr/dapa/page/selectPage.do?menuSeq=3137&pageSeq=3519',
  financeTeam:
    'https://www.dapa.go.kr/dapa/emp/empSearch/empSearchView.do?menuSeq=3138&userDeptCode=Z0001811690207',
}

export const TALK_API_BASE = 'https://dapa-talk-tips.wjddusgh4847.chatgpt.site'

export const TALK_CATEGORIES = ['복지/혜택', '업무 노하우', '인사 관련', '기타'] as const
