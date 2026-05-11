# 에겐테토 - 과자편

좋아하는 과자 선택을 통해 사용자의 "에겐 / 테토" 성향을 판별해주는 모바일 친화 정적 웹 테스트.

## 기술 스택
- Vanilla JS (ES Modules) + HTML/CSS, 빌드 도구 없음
- 해시 라우팅 (`#/intro`, `#/test`, `#/result`)
- GitHub Pages 정적 배포 (GitHub Actions)

## 디렉토리 구조
```
.
├── index.html                # 진입점, 메타 태그
├── css/
│   └── style.css             # 모바일 우선 반응형 스타일
├── js/
│   ├── main.js               # 라우터 부트스트랩
│   ├── router.js             # 해시 라우터
│   ├── data/
│   │   └── snacks.js         # snacks.json 로더 (fetch + 캐시)
│   ├── lib/
│   │   ├── capture.js        # html2canvas lazy 로드 + PNG 다운로드
│   │   ├── pairing.js        # 셔플 / 테토·에겐 페어링 / 라운드 구성
│   │   ├── score.js          # 점수 계산·파싱·우세 성향 코멘트
│   │   ├── share.js          # 결과 링크 생성 + Web Share / 클립보드 폴백
│   │   └── toast.js          # 토스트 메시지
│   └── pages/
│       ├── intro.js          # 입장 페이지 (이름 입력 + sessionStorage)
│       ├── test.js           # 테스트 페이지 (10라운드 선택, 카운트 sessionStorage 저장)
│       └── result.js         # 결과 페이지 (이름·가로 막대 그래프·우세 코멘트·이미지 저장·링크 공유·다시 하기)
├── data/
│   └── snacks.json           # 과자 데이터 (테토 10 + 에겐 10) placeholder
├── assets/
│   └── images/               # 과자 이미지 (사용자 직접 추가)
├── tests/                    # 브라우저 단위 테스트 (HTTP 서버에서 직접 열기)
│   ├── capture.test.html
│   ├── pairing.test.html
│   ├── score.test.html
│   └── share.test.html
└── .github/workflows/
    └── deploy.yml            # main push 시 GitHub Pages 자동 배포
```

## 로컬 개발
정적 파일이므로 단순 HTTP 서버로 실행하면 됩니다 (ES Module은 file:// 환경에서 동작 불가).

```sh
# Python 3
python3 -m http.server 8080

# 또는 Node.js
npx serve .
```

브라우저에서 `http://localhost:8080` 으로 접속.

## 배포
`main` 브랜치에 push 하면 GitHub Actions가 GitHub Pages로 자동 배포합니다.

레포 Settings → Pages → Build and deployment → Source 를 **GitHub Actions** 로 설정해 주세요.

배포 URL: `https://00rigin.github.io/egen-teto-gwaja/`

### 배포 후 검증 체크리스트
- [ ] `#/intro` 진입, 이름 입력 후 `테스트 시작` 동작
- [ ] 10라운드 카드 선택 → `#/result` 자동 이동
- [ ] 결과 페이지 막대 그래프 / 코멘트 / 액션 3종 노출
- [ ] `이미지로 저장` PNG 다운로드 (iOS Safari는 새 탭으로 미리보기 후 길게 눌러 저장)
- [ ] `결과 링크 공유` Web Share API 시트 또는 클립보드 복사 + 토스트
- [ ] 공유 받은 URL을 시크릿 창에서 열어 동일 결과 렌더링 확인
- [ ] 320px / 375px / 768px / 1280px 가로폭에서 레이아웃 깨짐 없음
- [ ] iOS Safari 15+, Android Chrome 최신 2개 메이저 버전에서 전체 플로우 통과

## 브라우저 지원
- iOS Safari 15 이상
- Android Chrome 최신 2개 메이저 버전
- 데스크톱 최신 Chrome / Edge / Firefox / Safari

## 접근성
- WCAG 2.1 **AA** 색상 대비 (점수 막대 라벨 포함)
- 모든 인터랙티브 요소에 `:focus-visible` 윤곽선 노출
- `aria-live` 영역으로 진행 상태/에러 안내
- `prefers-reduced-motion` 사용자에 대해 모션 비활성

## 이미지 자산
- `assets/images/` 에 `teto_01.webp` ~ `teto_10.webp`, `egen_01.webp` ~ `egen_10.webp` 를 배치
- WebP 또는 압축 JPEG, 정사각형(권장 512×512 이상) — `data/snacks.json` 의 `image` 경로와 매칭
- 자산이 없으면 카드에 과자 이름이 텍스트로 폴백 표시됨
