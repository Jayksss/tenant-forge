# Tenant Forge

기능 모듈을 조합해 테넌트별 웹 서비스를 만드는 SaaS 조립 플랫폼 (MVP).

## 시작하기

```bash
cp .env.example .env          # 로컬 DB 접속 정보 입력 (예시 파일에는 placeholder만)
npm install
# 서버에 DDL/시드 미적용 시:
# mysql ... < docs/mysql/01-init-schema-and-user.sql
# mysql ... < docs/mysql/02-ddl-tables.sql
npm run db:ensure-schema
# npm run db:seed   또는  mysql ... < docs/mysql/03-seed-demo.sql
npm run dev
```

브라우저: [http://localhost:20600](http://localhost:20600)

## 환경 변수

| 파일 | 용도 |
|------|------|
| `.env.example` | 커밋용 템플릿 (비밀값 없음) |
| `.env` | 로컬 개발 (Git 제외) |
| `.env.production.example` | 운영 배포 템플릿 (커밋용) |
| `.env.production` / `.env.production.local` | **운영 서버에만** 생성 (Git 제외) |

- `DATABASE_URL` — MySQL 연결 (필수)
- `TENANT_HOST_SUFFIX` — 운영 서브도메인 접미사 (로컬은 생략 시 `.localhost`)

운영 서버에서는 호스팅 패널/Docker/systemd 환경 변수로 동일 키를 넣어도 됩니다.

## DB

- **MySQL 8** — `tenant_forge` 스키마 (`forge_user`)
- **Prisma 7** + `@prisma/adapter-mariadb`
- `.env` → `DATABASE_URL=mysql://forge_user:...@host:<DB_PORT>/tenant_forge`
- DDL/시드: `docs/mysql/` — 상세: `docs/mysql/README.md`
- 증분 스키마: `npm run db:ensure-schema` (Prisma 런타임 테이블 멱등 적용)
- **테넌트 상태** — `draft` / `published` (초안은 `?tfPreview=1` 없이 비공개)
- **브랜딩** — `primaryColor`, `tagline`, 공개 사이트 `--tenant-accent`
- **모듈 의존성** — 결제·예약·권한·알림 켤 때 `members` 자동 활성화
- **게시판(forum)** — CRUD API + 대시보드 관리 + 공개 목록
- **회원(members)** — 테넌트 스코프 쿠키 세션 (데모)

## API

| Method | Path | 설명 |
|--------|------|------|
| GET/POST | `/api/tenants` | 목록 / 생성 |
| GET/PATCH/DELETE | `/api/tenants/:id` | 조회 / 모듈·프로필 / 삭제 |
| GET/POST | `/api/tenants/:id/forum/posts` | 게시글 목록 / 작성 |
| DELETE | `/api/tenants/:id/forum/posts/:postId` | 게시글 삭제 |

## 데모 테넌트

- `/t/demo-restaurant` — 회원·예약·게시판 (published)
- `/t/demo-company` — 게시판 (published)

## 스크립트

- `npm run db:ensure-schema` — Prisma 런타임 증분 DDL 적용 + 테이블 검사
- `npm run db:migrate` — `db:ensure-schema` 별칭
- `npm run db:seed` — Prisma 시드 (MySQL, 기존 데이터 삭제 후 재생성)
- SQL 시드: `docs/mysql/03-seed-demo.sql`

## 호스트 라우팅

`foo.localhost:20600` → `/t/foo` (middleware). 운영 시 `TENANT_HOST_SUFFIX` 설정.

## 프로젝트 현황

전체 진행 상황·완료 로드맵·운영 체크리스트: [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md)
