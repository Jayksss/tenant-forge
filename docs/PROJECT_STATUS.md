# Tenant Forge — 프로젝트 현황

> **최종 갱신:** 2026-07-03  
> 기능 모듈을 조합해 테넌트별 웹 서비스를 만드는 SaaS 조립 플랫폼 (MVP)  
> 본 문서의 접속 정보·비밀값·API 키는 **예시**이며 실제 운영 값이 아닙니다.

---

## 1. 한눈에 보기

| 항목 | 내용 |
|------|------|
| 로컬 URL | `http://localhost:20600` |
| DB | MySQL 8 · 스키마 `tenant_forge` |
| ORM | Prisma 7 + `@prisma/adapter-mariadb` |
| 프레임워크 | Next.js 16 (App Router) |
| 단계 | MVP — 핵심 로드맵 8단계 **완료** |

---

## 2. 완료된 로드맵 (1~8)

| # | 항목 | 상태 | 요약 |
|---|------|------|------|
| 1 | Rate limit / CSRF / 입력 검증 | ✅ | 공개 예약·게시판 Server Action·API에 적용 |
| 2 | 플랫폼 로그인 | ✅ | bcrypt 해시, DB 세션 쿠키, 가입·로그인·비밀번호 재설정 UI |
| 3 | 관리자 API 권한 검증 | ✅ | `/api/tenants/*`, forum API에 플랫폼 세션 검사 |
| 4 | `tenant_id` 쿼리 감사 | ✅ | `tenant-scope.ts` 헬퍼로 테넌트 격리 통일 |
| 5 | 예약 카카오 알림 (사업주) | ✅ | Solapi 연동 코드, console/solapi 모드, 대시보드 설정 UI |
| 6 | 게시판 관리자+공개 작성 | ✅ | 입력 검증, 페이지네이션, 에러 배너, 관리자 작성자 라벨 |
| 7 | 비주얼 에디터 보완 | ✅ | 미저장 감지, Ctrl+S, 슬라이드 URL 검증, 되돌리기 |
| 8 | Prisma·DDL 마이그레이션 정리 | ✅ | `db:ensure-schema`, `09-prisma-runtime-incremental.sql` 통합 |

### 오늘 추가 수정·개선

- 예약 페이지 **CSRF 쿠키 오류** 수정 (middleware에서 쿠키 설정)
- 예약 알림 **console 로그 미출력** 수정 (`void` → `await notifyBookingOwner`)
- 예약 **시간 슬롯 그리드** 정렬 (4/6/8열 CSS Grid)
- 알림 스킵 시 개발 로그 `[kakao-notify:skip]` 추가

---

## 3. 기술 스택

```
Next.js 16 · React 19 · TypeScript · Tailwind CSS 4
MySQL 8 · Prisma 7 · bcryptjs
```

- Prisma Client 출력: `src/generated/prisma`
- `prisma migrate` **미사용** — 수동 DDL + `npm run db:ensure-schema`
- 테넌트 서브도메인: middleware rewrite (`foo.localhost` → `/t/foo`)

---

## 4. 로컬 개발 환경 (예시)

### 4.1 환경 변수 (`.env` 예시)

```env
# 필수
DATABASE_URL="mysql://forge_user:YOUR_PASSWORD@127.0.0.1:3306/tenant_forge"

# 운영 시 권장
# CSRF_SECRET="a1b2c3d4e5f6...32자이상랜덤hex"
# TENANT_HOST_SUFFIX=".example.com"
# NEXT_PUBLIC_APP_URL="http://localhost:20600"

# 시드 관리자 (미설정 시 기본값 사용)
# SEED_ADMIN_PASSWORD="your-secure-password"

# 카카오 알림 — 개발 기본: console (터미널 로그만)
# KAKAO_NOTIFY_MODE="console"
# KAKAO_NOTIFY_MODE="solapi"
# SOLAPI_API_KEY="NCSXXXXXXXX"
# SOLAPI_API_SECRET="XXXXXXXX"
# SOLAPI_KAKAO_PF_ID="KA01PFXXXXXXXX"
# SOLAPI_KAKAO_TEMPLATE_BOOKING_CREATED="KA01TPXXXXXXXX"
# SOLAPI_KAKAO_TEMPLATE_BOOKING_CANCELLED="KA01TPXXXXXXXX"
```

### 4.2 DB 초기화 순서

```bash
cp .env.example .env
npm install

# MySQL (최초 1회)
mysql -h 127.0.0.1 -u root -p < docs/mysql/01-init-schema-and-user.sql
mysql -h 127.0.0.1 -u root -p < docs/mysql/02-ddl-tables.sql

npm run db:ensure-schema
npm run db:seed
npm run dev
```

### 4.3 플랫폼 관리자 (시드 예시)

| 항목 | 예시 값 |
|------|---------|
| 이메일 | `admin@tenant-forge.local` |
| 비밀번호 | `SEED_ADMIN_PASSWORD` 또는 기본 `changeme123` |
| 로그인 | `http://localhost:20600/login` |

> 최초 로그인 후 비밀번호 변경 권장. 비밀번호 재설정은 **이메일 미발송** — 개발 시 터미널에 링크 로그 출력.

---

## 5. 데모 테넌트

| 슬러그 | URL | 모듈 | 상태 |
|--------|-----|------|------|
| `demo-restaurant` | `/t/demo-restaurant` | 회원·예약·게시판 | published |
| `demo-company` | `/t/demo-company` | 게시판 | published |

### 주요 공개 URL

| 경로 | 설명 |
|------|------|
| `/t/demo-restaurant/booking` | 공개 예약 |
| `/t/demo-restaurant/forum` | 공개 게시판 |
| `/t/demo-restaurant/members` | 테넌트 회원 (데모) |
| `/dashboard` | 플랫폼 관리 (로그인 필요) |
| `/dashboard/tenants/{id}/booking` | 예약·일정·사업주 알림 설정 |
| `/dashboard/tenants/{id}/editor` | 비주얼 에디터 |

초안(draft) 테넌트는 `?tfPreview=1` 없이 비공개.

---

## 6. DB · 마이그레이션

### 스키마 진실 공급원

1. `prisma/schema.prisma`
2. `scripts/db-schema-steps.ts`
3. `docs/mysql/09-prisma-runtime-incremental.sql`

### Prisma 런타임 테이블 (9개)

`user_master` · `user_session` · `password_reset_token` · `tenant_master` · `board_master` · `board_post` · `audit_log` · `booking_entry` · `tenant_visit_log`

### npm DB 스크립트

| 명령 | 설명 |
|------|------|
| `npm run db:ensure-schema` | 증분 DDL 적용 + 테이블 존재 검사 |
| `npm run db:migrate` | 위와 동일 (별칭) |
| `npm run db:seed` | Prisma 시드 (기존 데이터 삭제 후 재생성) |

상세: [`docs/mysql/README.md`](./mysql/README.md)

---

## 7. 기능별 현황

### 7.1 플랫폼 인증

- 이메일·비밀번호 로그인 (bcrypt)
- DB 세션 쿠키 `tf_platform_session`
- 가입 · 비밀번호 재설정 · (TOTP 필드 준비)
- `/dashboard` 미인증 시 `/login` 리다이렉트

### 7.2 테넌트 공개 사이트

- 모듈 조합: members, booking, forum, payments 등
- `site_plan_json` — 홈·커스텀 페이지·예약 일정·접근 설정
- 비주얼 에디터 — 홈 카피·슬라이드·미저장 감지

### 7.3 예약 (booking)

- 공개 캘린더 · 시간 슬롯 · 회원/비회원 예약
- 관리자 캘린더 · 취소 · 일정 설정 (영업시간·브레이크·공휴일)
- **사업주 알림** — `site_plan_json.booking.ownerNotifyEnabled` / `ownerNotifyPhone`

### 7.4 게시판 (forum)

- 공개 목록·작성 (회원/비회원 정책)
- 대시보드 CRUD · 페이지네이션 · 삭제 confirm
- 관리자 작성 시 작성자 `관리자` 표시

### 7.5 보안

| 영역 | 구현 |
|------|------|
| CSRF | 공개 폼 double-submit (`middleware`에서 쿠키 설정) |
| Rate limit | 메모리 기반 (인스턴스별 카운트) |
| Origin | 관리자 API mutation 시 검사 |
| 입력 검증 | `lib/validation/booking-public`, `forum-public` |
| tenant 격리 | `lib/tenant-scope.ts`, `requireTenantById` |

### 7.6 카카오 알림 (예약)

```
예약/취소 → notifyBookingOwner() → KAKAO_NOTIFY_MODE 분기
  ├─ off     : 무시
  ├─ console : 터미널 [kakao-notify:dev] (개발 기본)
  └─ solapi  : Solapi REST API → 카카오 알림톡
```

| 모드 | 필요 조건 |
|------|-----------|
| `console` | 대시보드에서 알림 ON + 수신 번호 저장 |
| `solapi` | Solapi API 키 + 카카오 채널 pfId + **심사 통과 템플릿** |

- 템플릿 관리: **Solapi 콘솔** (앱 UI 아님)
- 템플릿 변수: `#{매장명}` `#{이벤트}` `#{예약자}` `#{예약일시}` `#{연락처}` `#{예약번호}`
- 실제 휴대폰 수신: 로컬만으로 불가 — BSP·비즈 채널·템플릿 심사 필요

---

## 8. API 요약

| Method | Path | 인증 |
|--------|------|------|
| GET/POST | `/api/tenants` | POST: 플랫폼 세션 |
| GET/PATCH/DELETE | `/api/tenants/:id` | 플랫폼 세션 |
| GET/POST | `/api/tenants/:id/forum/posts` | 플랫폼 세션 |
| DELETE | `/api/tenants/:id/forum/posts/:postId` | 플랫폼 세션 |
| GET | `/api/t/:slug/booking/slots` | 공개 (rate limit) |
| POST | `/api/t/:slug/analytics/collect` | 공개 |

---

## 9. 직접 해야 할 일 (운영 전)

### 필수

- [ ] `.env`에 실제 `DATABASE_URL` 설정
- [ ] `npm run db:ensure-schema` + `npm run db:seed` (또는 SQL 시드)
- [ ] 플랫폼 관리자 비밀번호 변경
- [ ] 운영 시 `CSRF_SECRET` 설정 (`openssl rand -hex 32`)

### 운영 배포

- [ ] `.env.production` — `DATABASE_URL`, `TENANT_HOST_SUFFIX`
- [ ] DNS — `tenant-slug.example.com` → 서버
- [ ] `npm run build` → `npm run start`

### 카카오 알림 (실발송 시)

- [ ] Solapi(또는 SENS·비즈뿌리오 등) 가입
- [ ] 카카오 비즈니스 채널 개설·연동
- [ ] 알림톡 템플릿 등록·심사
- [ ] `.env`에 `KAKAO_NOTIFY_MODE=solapi` + API 키·템플릿 ID
- [ ] 대시보드 예약 관리 → 알림 ON + 수신 번호 저장

### 개발 중 바로 확인 가능

- [ ] `KAKAO_NOTIFY_MODE=console` (기본)
- [ ] 예약 후 **서버 터미널**에서 `[kakao-notify:dev]` 로그 확인

---

## 10. 알려진 제한·메모

| 항목 | 내용 |
|------|------|
| Rate limit | 인메모리 — 멀티 인스턴스 시 인스턴스별 한도 |
| 비밀번호 재설정 | 이메일 발송 없음 (개발: 콘솔 링크) |
| 알림톡 템플릿 | 앱 내 편집 UI 없음 — BSP 콘솔에서 관리 |
| `prisma migrate` | 사용 안 함 |
| middleware | Next.js 16에서 `proxy` 전환 deprecation 경고 (빌드 통과) |

---

## 11. 주요 디렉터리

```
app/
  dashboard/          # 플랫폼 관리 UI
  t/[tenantSlug]/     # 테넌트 공개 사이트
  api/                # REST API
lib/
  security/           # CSRF, rate-limit, origin, public-guard
  platform-auth/      # 로그인·세션·재설정
  notifications/      # Solapi·예약 알림
  validation/         # 공개 폼 검증
docs/mysql/           # DDL·시드·마이그레이션 가이드
scripts/              # db-schema-steps, ensure-schema
prisma/               # schema.prisma, seed.ts
```

---

## 12. 관련 문서

| 문서 | 내용 |
|------|------|
| [`README.md`](../README.md) | 빠른 시작 |
| [`docs/mysql/README.md`](./mysql/README.md) | DB·마이그레이션 상세 |
| [`.env.example`](../.env.example) | 환경 변수 템플릿 |
| [`.env.production.example`](../.env.production.example) | 운영 환경 템플릿 |

---

*이 문서는 개발 진행 상황 스냅샷입니다. 기능 추가 시 `docs/PROJECT_STATUS.md`를 함께 갱신하세요.*
