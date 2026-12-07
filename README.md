# Mobile Wedding Invitation (KR)

이효건·박민경의 모바일 청첩장. 링크 하나로 카카오톡·문자·이메일에 전달하고, 글과 사진은 코드 수정 없이 `config/`에서 바꾼다.

배포 주소: <a href="https://hyogeon-lee.github.io/Mobile-Wedding-Invitation-KR/" target="_blank" rel="noopener noreferrer">https://hyogeon-lee.github.io/Mobile-Wedding-Invitation-KR/</a>

## 디자인

이 브랜치(`ref-apple`)는 Apple Human Interface Guidelines 방식을 직접 구현한 디자인이다. Apple 폰트·SF Symbols·UI kit 파일은 쓰지 않는다.

- 오프닝: 어둡지 않은 표지 사진 위에 "We're getting married" 손글씨가 획 순서대로 그려지고(약 3.5초) 1초에 걸쳐 표지로 바뀐다. 손글씨 획 데이터 출처는 `public/licenses/opening-lettering.txt`.
- 색: 흰 바탕 `#ffffff`과 회색 섹션 `#f5f5f7`을 번갈아 깔고, 카드는 그 반대 색의 둥근 타일. 글자 `#1d1d1f`, 보조 글자 `#636366`, 링크·라벨 `#0062c4`, 채운 버튼 `#0071e3`.
- 서체: `main`과 같다. 본문 Pretendard, 제목·이름·인사말 Noto Serif KR(400), D-day 숫자·영문 장식 Cormorant Garamond. 크기는 HIG iOS 기본값 34/28/22/20/17/16/15/13pt를 rem으로 옮긴 `text-large-title`…`text-footnote`.
- 구성 요소: 영문 라벨 + 굵은 왼쪽 정렬 제목, 그룹형 목록과 들여쓴 구분선, 캡슐 버튼(채움·회색·텍스트), iOS형 세그먼트·스테퍼·스위치, 말풍선 방명록, 색 아이콘 타일이 붙은 교통 안내.
- 탭 바: 표지를 지나면 하단에 반투명 재질의 캡슐 탭 바(사진·일정·오시는 길·계좌·참석)가 떠 있고, 현재 섹션을 표시한다. 입력칸에 포커스가 있으면 숨는다. `src/components/TabBar.tsx`.
- 사진: 표지·인사말·사이 사진·마무리 사진은 둥근 타일. 갤러리는 원본 비율 정렬 행을 둥근 틀에 넣고, 처음 12장 뒤는 둥근 카드 가로 스크롤.
- 모션: 섹션 내용은 보일 때 0.65초 동안 16px 떠오르고(`Reveal`), Lenis 스무스 스크롤, PhotoSwipe 라이트박스. 모션 감소 설정에서는 즉시 표시한다.
- 접근성: 본문 15px 이상, 대비 4.5:1 이상, 터치 영역 44px, 큰 글자 모드 토글, 모든 사진에 설명.

## 구성

표지 → 인사말 → 양가 혼주 → 갤러리 → 달력·D-day → 사진 → 오시는 길 → 마음 전하실 곳 → 참석 의사 → 사진 → 방명록 → 청첩장 전하기 → 마무리. 섹션마다 `config/wedding.json`의 `enabled`로 끄고 켠다.

## 스택

Vite 8, React 19, TypeScript, Tailwind CSS 4, motion/react, Lenis, react-photo-album, PhotoSwipe, lucide-react. 방명록·RSVP는 Google Apps Script + Google Sheets, 지도는 카카오맵, 배포는 GitHub Actions → GitHub Pages.

## 실행

```bash
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview
npm run typecheck && npm run lint && npm test
npm run og         # public/og-image.png (카카오톡 썸네일, Playwright 필요)
npm run qa:shots   # 기기별 스크린샷 (qa/, Playwright 필요)
```

## 내용과 설정

- 글: `config/wedding.json`. 사진: `config/images/`. 항목 설명과 사진 규격은 [config/README.md](config/README.md).
- 계좌번호: `.env.local`의 `VITE_ACCOUNTS` (`.env.example` 참고). 저장소에는 넣지 않는다.
- 카카오 키: `VITE_KAKAO_JS_KEY`. 방명록·RSVP: `google-apps-script/Code.gs`를 배포한 뒤 `VITE_APPS_SCRIPT_URL`. 비어 있으면 미리보기 모드로 동작한다.
- 배포: `main`에 푸시하면 GitHub Actions가 빌드한다. 위 세 값은 저장소 Secrets에 같은 이름으로 넣는다.

## 문서

- [config/README.md](config/README.md): 글·사진 바꾸는 법
- [docs/DECISIONS.md](docs/DECISIONS.md): 결정 기록
- [docs/PLAN.md](docs/PLAN.md): 초기 계획서
- [CHANGELOG.md](CHANGELOG.md)
