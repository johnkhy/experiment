# 데일리 학습 관리 앱 PRD

> **프로젝트명**: StudyFlow
> **버전**: 1.0
> **작성일**: 2026-02-24
> **스택**: React + TypeScript + Vite + Tailwind CSS + Recharts

---

## 프로젝트 개요

하루 계획을 수립하고 공부시간을 추적하여 학습 습관을 형성하는 웹 애플리케이션.
백엔드 없이 localStorage만 사용하며, 모바일-퍼스트 반응형으로 구현한다.

---

## 핵심 기능 (Core Features)

### 1. 데일리 플래너

**할 일 목록 관리**
- 오늘의 학습 계획 추가 / 수정 / 삭제
- 완료 체크박스로 진행상황 관리
- 우선순위 표시: High(빨강) / Medium(주황) / Low(회색)
- Enter 키로 빠른 추가

**카테고리 분류**
- 과목별/주제별 색상 태그
- 커스텀 카테고리 생성 (이름 + 색상 선택)
- 기본 카테고리: 수학, 영어, 과학, 국어, 기타

---

### 2. 타이머 기능

**공부시간 측정**
- 시작 / 일시정지 / 종료 타이머
- 특정 할 일에 타이머 연결 (할 일 클릭 후 타이머 시작)
- **백그라운드 정확도**: `Date.now()` 기반으로 경과 시간 계산
- 원형 프로그레스 바로 시각화
- Space 키로 시작/정지 토글

**포모도로 모드**
- 기본: 25분 집중 + 5분 휴식
- 커스터마이징: 집중/휴식 시간 분 단위 설정
- 세션 완료 시 브라우저 알림 (Notification API)
- 자동 다음 세션 시작 옵션

**데이터 손실 방지**
- 타이머 실행 중 localStorage에 상태 자동 저장 (1초마다)
- 페이지 재접속 시 타이머 상태 복원
- `beforeunload` 이벤트로 실행 중 이탈 경고

---

### 3. 학습 통계 대시보드

**일일 통계**
- 총 공부시간 (HH:MM:SS)
- 완료한 할 일 / 전체 할 일 개수
- 완료율 프로그레스 바
- 카테고리별 시간 분포 (Recharts PieChart)

**주간 트렌드**
- 최근 7일 일별 공부시간 (Recharts BarChart)
- 가장 많이 공부한 과목
- 연속 학습 일수 (Streak)

---

### 4. 데이터 지속성

- **저장소**: browser localStorage
- **키 구조**: `studyflow:daily:YYYY-MM-DD`, `studyflow:categories`, `studyflow:timer-state`
- **날짜별 데이터 보관**: 90일 이상 자동 정리
- **자정 경계 처리**: 자정을 넘어 타이머 실행 시 세션을 두 날짜로 분리
- **과거 기록 조회**: 캘린더 뷰로 날짜 선택 후 해당 날 데이터 조회

---

## 데이터 구조 (TypeScript 인터페이스)

```typescript
interface TodoItem {
  id: string;
  title: string;
  category: string;        // category id
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  studyTime: number;       // seconds, 누적
  createdAt: string;       // ISO string
}

interface TimerSession {
  id: string;
  todoId: string | null;   // null = 자유 타이머
  startTime: string;       // ISO string
  endTime?: string;
  duration: number;        // seconds
  date: string;            // YYYY-MM-DD
}

interface DailyData {
  date: string;            // YYYY-MM-DD
  todos: TodoItem[];
  sessions: TimerSession[];
  totalStudyTime: number;  // seconds
  completedCount: number;
}

interface Category {
  id: string;
  name: string;
  color: string;           // hex color
}

interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  mode: 'free' | 'pomodoro';
  startTimestamp: number | null;  // Date.now()
  pausedElapsed: number;          // seconds already elapsed before pause
  activeTodoId: string | null;
  pomodoroPhase: 'focus' | 'break';
  pomodoroFocusMin: number;
  pomodoroBreakMin: number;
}
```

---

## 컴포넌트 구조

```
src/
├── main.tsx
├── App.tsx                         # 루트, Context Provider
├── types/
│   └── index.ts                    # 전체 TypeScript 인터페이스
├── context/
│   ├── AppContext.tsx               # 전역 상태 (todos, categories, date)
│   └── TimerContext.tsx             # 타이머 전역 상태
├── hooks/
│   ├── useTimer.ts                  # 타이머 로직 (Date.now 기반)
│   ├── useLocalStorage.ts           # localStorage read/write 헬퍼
│   └── useDailyData.ts              # 날짜별 데이터 CRUD
├── components/
│   ├── layout/
│   │   └── Header.tsx               # 날짜, 전체 통계 요약, 탭 네비게이션
│   ├── planner/
│   │   ├── DailyPlanner.tsx         # 플래너 섹션 컨테이너
│   │   ├── TodoInput.tsx            # 할 일 추가 폼
│   │   ├── TodoList.tsx             # 할 일 목록
│   │   ├── TodoItem.tsx             # 단일 할 일 (체크, 타이머, 삭제, 편집)
│   │   └── CategoryManager.tsx      # 카테고리 CRUD
│   ├── timer/
│   │   ├── StudyTimer.tsx           # 타이머 섹션 컨테이너
│   │   ├── TimerDisplay.tsx         # 원형 프로그레스 + 시간 표시
│   │   ├── TimerControls.tsx        # 시작/정지/리셋 버튼
│   │   ├── PomodoroSettings.tsx     # 포모도로 시간 설정
│   │   └── ActiveTodoDisplay.tsx    # 현재 연결된 할 일 표시
│   ├── stats/
│   │   ├── StatsDashboard.tsx       # 통계 섹션 컨테이너
│   │   ├── DailySummary.tsx         # 오늘 요약 카드들
│   │   ├── CategoryChart.tsx        # Recharts PieChart
│   │   └── WeeklyChart.tsx          # Recharts BarChart (7일)
│   └── history/
│       └── HistoryCalendar.tsx      # 날짜별 과거 기록 조회
└── utils/
    ├── dateUtils.ts                 # 날짜 포맷, 자정 처리
    ├── storageUtils.ts              # localStorage 헬퍼, 90일 정리
    └── timeUtils.ts                 # 초 → HH:MM:SS 변환 등
```

---

## 디자인 시스템

### 색상
```
Primary (집중):  #3B82F6  (blue-500)
Success (완료):  #10B981  (emerald-500)
Warning (진행):  #F59E0B  (amber-500)
Danger (긴급):   #EF4444  (red-500)
Neutral:         #6B7280  (gray-500)
Background:      #F9FAFB  (gray-50)
Surface:         #FFFFFF
```

### 타이포그래피
- 한글: Pretendard (CDN)
- 영문/숫자: Inter
- 타이머 숫자: `font-variant-numeric: tabular-nums`, monospace

### 반응형 브레이크포인트
| 범위 | 레이아웃 |
|------|----------|
| < 640px (Mobile) | 1컬럼, 탭 네비게이션으로 섹션 전환 |
| 640-1024px (Tablet) | 2컬럼 (플래너 + 타이머) |
| > 1024px (Desktop) | 3컬럼 대시보드 |

---

## 구현 단계 (Phase)

### Phase 1 - MVP (현재 구현 범위)
- [x] 프로젝트 셋업 (Vite + React + TypeScript + Tailwind)
- [ ] 타입 정의 및 Context 설계
- [ ] localStorage 유틸리티
- [ ] 할 일 CRUD (TodoInput, TodoList, TodoItem)
- [ ] 타이머 핵심 로직 (Date.now 기반, 백그라운드 대응)
- [ ] 타이머 UI (원형 프로그레스 바)
- [ ] 일일 통계 (DailySummary)
- [ ] 카테고리 관리 (CategoryManager)
- [ ] Header + 반응형 레이아웃

### Phase 2 - Enhancement
- [ ] 포모도로 모드 + 알림
- [ ] 주간/월간 통계 차트 (Recharts)
- [ ] 과거 기록 캘린더 뷰
- [ ] 데이터 내보내기 (JSON)

### Phase 3 - Advanced
- [ ] 목표 설정 (주간 목표 시간)
- [ ] 다크모드
- [ ] PWA 변환 (오프라인 지원)

---

## 주의사항 (Critical)

1. **타이머 정확성**: `setInterval`은 백그라운드에서 부정확 → `Date.now()` 기준으로 경과 계산
2. **데이터 손실**: `beforeunload` + 1초마다 localStorage 자동 저장
3. **자정 경계**: 자정 넘는 타이머 세션은 두 날짜로 분리 기록
4. **localStorage 용량**: 90일 이상 데이터 자동 정리
5. **성능**: 차트 데이터 `useMemo`, 컴포넌트 `React.memo` / `useCallback` 적용

---

## 기술적 제약

- **지원 브라우저**: Chrome/Edge 90+, Firefox 88+, Safari 14+
- **Web API**: localStorage, Notification API, Page Visibility API
- **외부 의존성**: Recharts (차트), Lucide React (아이콘)
