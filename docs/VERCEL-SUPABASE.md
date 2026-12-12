# 청첩장 운영안 · Vercel, Supabase, Google Drive

이번 결혼식 한 건에서 **사진을 개인 Google Drive로 받는 것**이 목적이면 [사진용 Apps Script](./PHOTO-UPLOAD.md)를 먼저 사용한다. 기존 GitHub Pages에서도 작동한다. Vercel로 프런트를 옮겨도 업로드 주소를 그대로 쓸 수 있다. Supabase는 참석자 명단과 방명록을 관리자 화면에서 관리하거나, 대용량 원본과 실패한 전송을 추적해야 할 때부터 도입하는 편이 단순하다.

이 문서는 운영 설계 제안이다. 현재 구현은 React · GitHub Pages · Apps Script다. Vercel 프로젝트, Supabase 리소스, 관리자 화면, 백그라운드 전송 작업은 생성하지 않았다.

## 선택 기준

| 필요한 일 | 권장 경로 | 운영자가 확인할 곳 |
|---|---|---|
| 한 번의 예식, 용량을 줄인 하객 사진 | 청첩장 → Apps Script → 개인 Drive | Drive 폴더, Apps Script 실행 기록 |
| 참석 명단·식사 인원·방명록 관리 | Vercel의 청첩장·관리자 화면 → 서버 API → Supabase Postgres | 관리자 화면, DB 권한, 감사 기록 |
| 원본 사진, 대량 접수, 재시도 현황 | 브라우저 → 비공개 Supabase Storage → 전송 작업 → 개인 Drive | 파일별 상태, 실패 사유, 미전송 건수, 임시 파일 삭제 |

현재 하객 업로드는 Apps Script URL로 직접 전송된다. Vercel로 사이트만 옮겨도 이 트래픽에는 Vercel의 요청 제한이 적용되지 않는다. 두 번째 경로까지만 도입한다면 사진 개수는 Drive에서 확인한다. 브라우저가 보낸 ‘전송 완료’ 이벤트를 보관 증거로 사용하지 않는다.

## Vercel로 사이트를 이전할 때

- 이 저장소는 Vite 앱이다. 루트에서 `npm run build`를 실행하고 `dist`를 배포한다. Vercel 루트 도메인에서는 `VITE_BASE`를 비우거나 `/`로 지정한다. 현재 GitHub Pages 하위 경로를 복사하면 정적 파일을 찾지 못할 수 있다.
- [Production, Preview, Development 환경](https://vercel.com/docs/environment-variables)을 분리한다. Production에 최종 `VITE_SITE_URL`, 카카오 키, 사용 중인 Apps Script URL을 지정한다. Preview에서 실제 사진, 계좌, 하객 연락처를 노출하지 않는다. 시험용 스크립트와 DB를 별도로 둔다.
- `VITE_*`는 빌드된 웹페이지에서 읽을 수 있다. 현재 `VITE_ACCOUNTS`도 동일하다. 노출을 줄여야 하면 서버에서 하객 접근 권한을 확인한 뒤 필요한 계좌만 반환하고 공개 캐시를 금지한다. Drive 토큰, Supabase 비밀 키, 사진 코드는 절대 여기에 넣지 않는다.
- 이미 전달한 카카오톡과 인쇄한 QR이 있다면 기존 주소를 유지한다. 이전할 때는 기존 경로에서 새 사이트로 이동하는 동작과 `#photos` 등 앵커 보존을 확인한다. 카카오 개발자 콘솔의 사이트 도메인, 공유·OG 이미지 URL, 지도, 관리자 로그인 리디렉션도 새 주소로 검증한다. 새 도메인이 안정되기 전까지 기존 주소를 철거하지 않는다.
- 배포 직전 린트, 테스트, 빌드와 실기기 확인을 하고 장애 시 직전 배포로 되돌리는 절차를 연습한다. DB 변경은 이전 버전에서도 읽을 수 있도록 단계적으로 적용한다.

## Supabase 권한과 데이터

| 데이터 | 하객 | 관리자 |
|---|---|---|
| `rsvps` | 서버가 입력만 접수 | 신랑·신부로 승인된 계정만 검색·수정·내보내기 |
| `guestbook_entries` | 승인된 공개 필드만 조회, 서버가 작성·삭제 확인 | 숨김·삭제·신고 처리 |
| `photo_uploads` | 본인 제출의 접수 상태만 임의의 불투명한 영수증으로 확인 | 미전송·실패·중복·삭제 내역 확인 |
| 비공개 임시 버킷 | 서버가 지정한 새 경로에만 쓰기 | 검증·전송·삭제 작업에만 최소 권한 부여 |

- 관리자 로그인은 Supabase Auth와 2단계 인증을 적용하고 승인한 사용자 ID만 허용한다. 로그인한 모든 사용자에게 관리자 권한을 주지 않는다. 관리자 경로를 숨기는 방식만으로는 접근을 제한할 수 없다.
- 테이블 권한과 RLS를 모두 설정하고 익명 사용자·일반 로그인 사용자·관리자 각각으로 다른 하객의 데이터가 읽히지 않는지 확인한다. 브라우저에는 publishable 키만 사용한다. [서버 비밀 키는 RLS를 우회](https://supabase.com/docs/guides/api/api-keys)하므로 서버도 요청마다 인가를 확인한다.
- 기존 Sheets 자료를 옮기기 전 백업하고, 예행 이관 후 전체 행 수와 참석·식사 인원을 대조한다. 전환 시 쓰기 대상을 하나로 고정한다. 방명록 삭제 비밀번호는 공개 조회에서 제외하고 신규 비밀번호는 개별 salt를 사용한 느린 비밀번호 해시로 저장한다.
- 개인 정보는 최소한으로 수집한다. 관계, 성함, 메시지, 사진, 삭제 요청의 처리 주체와 보관 기간을 정한다. 서비스별 데이터 저장 지역, 국외 전송, 동의·삭제 절차는 운영 형태에 따라 검토한다.

## 원본 보관이 필요할 때의 업로드 흐름

1. Vercel API가 접수 기간, 초대 코드 또는 서명된 초대장, 요청 빈도, 파일 수·크기 한도를 검사한다. 임의의 경로와 업로드 ID를 생성하고 DB에 `issued`로 기록한다. 요청자가 보낸 파일명이나 폴더 경로를 신뢰하지 않는다.
2. 서버가 **해당 경로 전용 서명 업로드 URL**을 발급한다. 브라우저에서 [비공개 Storage 버킷](https://supabase.com/docs/guides/storage/security/access-control)으로 직접 전송한다. 공개 읽기, 목록 조회, 덮어쓰기 권한은 열지 않는다. [Vercel Functions의 기본 요청 본문 한도](https://vercel.com/docs/functions/limitations)는 4.5MB다. 일부 런타임의 확대 옵션을 쓰더라도 큰 원본을 함수로 중계하면 대역폭과 실행 시간이 늘어난다.
3. [Supabase 서명 업로드 URL](https://supabase.com/docs/reference/javascript/storage-from-createsigneduploadurl)은 2시간 유효하다. 마감 전에 발급된 URL로 마감 후 전송할 수 있으므로 저장된 객체의 서버 시각도 확인한다. 발급 토큰은 로그나 분석 서비스에 남기지 않는다. 6MB를 넘거나 연결이 불안정하면 [TUS 이어 올리기](https://supabase.com/docs/guides/storage/uploads/resumable-uploads)를 권장한다.
4. 서버에서 실제 객체 존재, 크기, 형식, 이미지 디코딩, 해시를 확인하고 `received`로 바꾼다. 원본은 GPS 정보가 남을 수 있으므로 보관 여부를 별도 안내한다. 확인하지 못한 사진을 외부에 공개하거나 Drive로 옮기지 않는다.
5. 작업 큐에서 한 작업자만 해당 파일을 가져가 Drive에 저장한다. `photo_uploads`에 고유한 업로드 ID, 임시 경로, 예약한 Drive ID, 상태, 재시도 횟수, 다음 시도 시각을 둔다. 전송 중단 시 같은 ID로 다시 확인하고, 429·일시적 오류는 간격을 늘려 재시도한다. 권한 취소와 용량 부족은 운영자에게 알린다.
6. Drive 저장 성공과 파일 크기·체크섬을 확인한 뒤 `archived`로 표시하고 임시 사본을 지운다. 실패는 `failed`로 분리해 수동 재시도가 가능하게 한다. 하객에게 ‘접수 완료’와 ‘Drive 저장 완료’를 구분해 보여 준다. 미완료·고아 파일의 정리 일정을 별도로 둔다.
7. 이 경로만 운영하기로 결정하면 기존 익명 Apps Script 업로드 배포를 종료한다. 기존 URL이 살아 있으면 새 업로드 정책을 우회하는 별도 경로로 남는다.

### 개인 Google Drive 인증

현재 사진용 Apps Script는 배포한 Google 계정 권한으로 실행한다. 서버 작업자가 직접 개인 Drive에 저장하도록 바꾸면 소유자 Google OAuth의 오프라인 접근과 [drive.file 범위](https://developers.google.com/workspace/drive/api/guides/api-specific-auth)를 우선 검토한다. 앱이 만든 폴더나 소유자가 앱에 허용한 폴더를 사용한다. 갱신 토큰은 서버에만 암호화해 보관한다. 외부 앱이 [OAuth 테스트 상태](https://developers.google.com/identity/protocols/oauth2)라면 Drive 범위의 갱신 토큰이 7일 후 만료될 수 있다. [서비스 계정은 자체 저장 할당량이 없으므로](https://developers.google.com/workspace/drive/api/guides/handle-errors) 개인 Drive에 서비스 계정만 연결하는 방식은 피한다. Workspace 공유 드라이브를 쓰는 환경은 별도로 설계한다.

## 예식 당일과 종료 후

- **일주일 전**에 실제 계정과 실기기로 비공개 수신을 검증한다. [Supabase 무료 프로젝트](https://supabase.com/docs/guides/deployment/going-into-prod)는 7일간 활동이 적으면 일시 중지될 수 있다. 행사 전날과 당일 아침에도 프로젝트 상태 및 저장 공간을 재확인한다.
- **용량 예시**로 하객 200명이 평균 3장씩 보내면 600장이다. 장당 2MB이면 약 1.2GB, 원본 8MB이면 약 4.8GB다. 임시 저장 공간, Drive 남은 용량, Storage에서 Drive로 나가는 전송량, 백업 공간을 각각 계산한다. 현재 Apps Script의 분당 60건 한도라면 600건이 한꺼번에 몰릴 때 재시도가 필요하다.
- **당일**에는 오류율, 저장 실패 건수, 가장 오래 대기 중인 파일, 만료될 인증, 비용 알림을 확인한다. 접수가 막힐 때를 대비해 하객에게 안내할 대체 연락처를 정한다.
- **종료 후**에는 미전송 건을 대조하고 별도 백업을 복원해 본다. [Supabase DB 백업에는 Storage 사진이 포함되지 않는다](https://supabase.com/docs/guides/platform/backups). 임시 사본과 불필요한 개인 정보는 정리하고 권한과 토큰을 회수한다.
