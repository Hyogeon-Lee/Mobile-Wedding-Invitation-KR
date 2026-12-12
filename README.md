# Mobile Wedding Invitation (KR)

이효건·박민경의 모바일 청첩장. 링크 하나로 카카오톡·문자·이메일에 전달하고, 글과 사진은 코드 수정 없이 `config/`에서 바꾼다.

배포 주소: <a href="https://hyogeon-lee.github.io/Mobile-Wedding-Invitation-KR/" target="_blank" rel="noopener noreferrer">https://hyogeon-lee.github.io/Mobile-Wedding-Invitation-KR/</a>

## 디자인

상단에서 **신랑 취향**과 **신부 취향**을 오갈 수 있다. 두 디자인은 같은 `config/wedding.json`과 사진을 쓴다. 디자인을 바꿔도 보고 있던 사진, 배경 음악, 작성 중인 참석 응답과 방명록이 유지된다. 카카오톡 공유와 링크 복사에는 선택한 디자인이 반영된다.

- **신랑 취향**(`?theme=groom`)은 기존 주소로 접속했을 때의 기본 화면이다. 픽셀 봉투가 열리면 두 사람의 사진이 올라온다. 제목과 버튼에는 한글 픽셀 서체 [갈무리](./public/licenses/galmuri.txt)를 사용한다.
- **신부 취향**(`?theme=bride`)은 큰 웨딩 사진 위로 손글씨가 그려지는 이전 표지를 쓴다. 본문에는 연한 그린 배경과 선화를, 갤러리에는 한 장씩 크게 보이는 사진을 쓴다.

신랑 취향의 인사말과 마지막 문구는 `config/wedding.json`의 `greeting.groomBody`, `footer.groomMessage`에서 바꿀 수 있다. 항목을 생략하면 두 화면에 공통 문구를 쓴다.

### 신랑 테마 디자인 미리 보기

`npm run dev`로 실행한 뒤 [디자인 모음](http://localhost:5173/design.html)을 열면 물개와 다람쥐의 세 가지 포즈, 소품, 색상, 버튼을 직접 확인할 수 있다. 예시 버튼은 실제 응답을 보내지 않는다. 이 페이지는 배포용 빌드에서 제외한다.

- [Pixelarticons](./public/licenses/pixelarticons.txt)에서 쓰는 아이콘만 가져온다. 버튼은 `src/components/pixel-buttons.css`에서, 배경과 서체는 `src/pixel.css`에서 조정한다.
- 예식일 하트를 누르면 [canvas-confetti](./public/licenses/canvas-confetti.txt)를 불러와 색종이를 띄운다. 기기에서 동작 줄이기를 켜면 효과를 불러오지 않는다.

## 주요 기능

- 두 디자인 모두 표지 사진을 누르면 다음 사진으로 넘어간다.
- 표지의 D-day를 누르면 달력으로 이동한다. 음표를 누르면 오르골 음악이 재생되고 다시 누르면 멈춘다. 오른쪽 메뉴로 원하는 곳에 바로 갈 수 있다. 신랑 취향에서는 인사말 위에 예식 일시, 오시는 길, 참석 여부 바로가기도 표시한다.
- 신랑과 신부의 사진을 뒤집으면 물개와 다람쥐가 나타난다. 신랑 취향에서 둘은 표지에서 손을 흔들고, 달력에서 뛰어오르고, 마지막에 고개 숙여 인사한다. 누르면 하트가 떠오르고 예복을 갈아입는다.
- 갤러리 사진을 좌우로 밀어 넘기거나 눌러서 크게 볼 수 있다. '모아 보기'는 전체 사진을 원본 비율로 펼치고, '랜덤 네 컷'은 네 장을 골라 사진 띠로 보여 준다.
- [하객 사진 수신](./docs/PHOTO-UPLOAD.md)을 연결하면 예식 후 표지의 ‘사진 보내기’ 또는 `#photos`에서 비공개 Google Drive 폴더로 사진을 보낼 수 있다. 수신 주소를 설정하지 않으면 표시하지 않는다.
- 달력의 예식일을 누르면 하트가 떠오른다. '캘린더에 추가'로 일정을 저장할 수 있다. 날짜가 미정일 때는 이 두 동작을 제공하지 않는다.
- 참석 여부와 방명록의 입력창을 접었다가 다시 열어도 작성하던 내용이 남는다. 새로 고침하면 임시 입력은 사라진다.
- 기기의 동작 줄이기 설정을 켜면 표지 사진이 즉시 보이고 캐릭터는 정지 그림으로 표시된다. 스크롤과 사진 전환 효과도 줄어든다.

## 캐릭터 GIF

사이트는 `src/art/poses/`에 저장된 파일을 사용한다. 그림이나 동작을 수정한 뒤에는 개발용으로 `sharp` 0.35 이상을 설치한 환경에서 `node scripts/make-mascots.cjs`를 실행한다. 출력 폴더를 인자로 주면 두 캐릭터의 개별 GIF 6개와 커플 GIF 3개도 큰 크기로 내보낸다.

## 구성

표지 → 인사말 → 양가 혼주 → 갤러리 → 달력·D-day → 사진 → 오시는 길 → 마음 전하실 곳 → 참석 의사 → 사진 → 방명록 → 청첩장 전하기 → 마무리. 섹션마다 `config/wedding.json`의 `enabled`로 끄고 켠다.

## 스택

Vite 8, React 19, TypeScript, Tailwind CSS 4, motion/react, Lenis, react-photo-album, PhotoSwipe, lucide-react. 방명록·RSVP는 Google Apps Script + Google Sheets, 지도는 카카오맵, 배포는 GitHub Actions → GitHub Pages.

## 실행

```bash
npm install
npm run dev        # http://localhost:5173
npm run dev:photos # 사진 접수 화면 연습용. 실제로 전송하지 않음
npm run build && npm run preview
npm run typecheck && npm run lint && npm test
npm run og         # public/og-image.png (카카오톡 썸네일, Playwright 필요)
npm run qa:shots   # 기기별 스크린샷 (qa/, Playwright 필요)
```

## 내용과 설정

- 글: `config/wedding.json`. 사진: `config/images/`. 항목 설명과 사진 규격은 [config/README.md](config/README.md).
- 계좌번호: `.env.local`의 `VITE_ACCOUNTS` (`.env.example` 참고). 저장소에는 넣지 않는다.
- 카카오 키: `VITE_KAKAO_JS_KEY`. 방명록·RSVP: `google-apps-script/Code.gs`를 배포한 뒤 `VITE_APPS_SCRIPT_URL`. 비어 있으면 미리보기 모드로 동작한다.
- 하객 사진은 별도 Apps Script 웹 앱을 만들고 `VITE_PHOTO_UPLOAD_URL`에 공개 `/exec` 주소를 넣는다. 기존 방명록 스크립트와 구분한다.
- `main`에 푸시하면 GitHub Actions가 빌드한다. 위 환경 변수는 저장소 Secrets에 같은 이름으로 넣는다.

## 문서

- [개인 Google Drive 사진 수신 설정](docs/PHOTO-UPLOAD.md)
- [Vercel과 Supabase로 운영할 때의 설계 및 점검 사항](docs/VERCEL-SUPABASE.md)
- [config/README.md](config/README.md): 글·사진 바꾸는 법
- [docs/DECISIONS.md](docs/DECISIONS.md): 결정 기록
- [docs/PLAN.md](docs/PLAN.md): 초기 계획서
- [CHANGELOG.md](CHANGELOG.md)
