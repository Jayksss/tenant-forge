# MySQL DDL · Prisma 스키마 가이드

`prisma/schema.prisma`는 **앱이 실제로 쓰는 테이블**만 정의합니다.  
전체 플랫폼 DDL(`02-ddl-tables.sql`)보다 범위가 작으며, 증분 스크립트로 런타임 스키마를 맞춥니다.

## 신규 환경 (권장 순서)

```bash
# 1) DB·계정 (최초 1회)
mysql ... < docs/mysql/01-init-schema-and-user.sql

# 2) 기본 테이블 (tenant_master, board_*, user_master 등)
mysql ... < docs/mysql/02-ddl-tables.sql

# 3) Prisma 런타임 증분 (멱등 — npm 권장)
npm run db:ensure-schema

# 4) 데모 데이터 (택 1)
npm run db:seed
# 또는
mysql ... < docs/mysql/03-seed-demo.sql
```

## 기존 DB 업데이트

Prisma 모델이 추가·변경된 경우:

```bash
npm run db:ensure-schema
npx prisma generate
```

수동 SQL만 쓸 때: `docs/mysql/09-prisma-runtime-incremental.sql`  
(Duplicate column/key 오류는 이미 적용된 상태 — 무시 가능)

## Prisma 모델 ↔ MySQL 테이블

| Prisma model | MySQL table | 비고 |
|--------------|-------------|------|
| `User` | `user_master` | 플랫폼 로그인 |
| `UserSession` | `user_session` | 세션 쿠키 |
| `PasswordResetToken` | `password_reset_token` | 08 증분 |
| `Tenant` | `tenant_master` | `modules_json`, `site_plan_json` |
| `BoardMaster` | `board_master` | |
| `ForumPost` | `board_post` | Prisma는 일부 컬럼만 사용 |
| `AuditLog` | `audit_log` | |
| `BookingEntry` | `booking_entry` | 04·06 증분 |
| `TenantVisitLog` | `tenant_visit_log` | 05 증분 |

## SQL 파일 목록

| 파일 | 용도 |
|------|------|
| `01-init-schema-and-user.sql` | DB·계정 생성 |
| `02-ddl-tables.sql` | 전체 플랫폼 DDL (참조·미래 모듈 포함) |
| `03-seed-demo.sql` | SQL 더미 데이터 |
| `04-booking-entry.sql` | 예약 테이블 (레거시, 09에 통합) |
| `05-tenant-visit-log.sql` | 접속 로그 (레거시, 09에 통합) |
| `06-guest-access-fields.sql` | 비회원·회원 컬럼 (레거시, 09에 통합) |
| `07-seed-booking-july.sql` | 예약 데모 데이터 |
| `08-platform-auth-tables.sql` | 인증 보강 (레거시, 09에 통합) |
| **`09-prisma-runtime-incremental.sql`** | **Prisma 런타임 증분 통합본** |

## npm 스크립트

| 명령 | 설명 |
|------|------|
| **`npm run db:ensure-schema`** | **전체 증분 적용 + 테이블 존재 검사** |
| `npm run db:seed` | Prisma 시드 (`prisma/seed.ts`) |
| `npm run db:booking-table` | `booking-entry` 단계만 |
| `npm run db:visit-log-table` | `visit-log` 단계만 |
| `npm run db:guest-access-fields` | `guest-access` 단계만 |
| `npm run db:platform-auth-tables` | `platform-auth` 단계만 |

> `prisma migrate` 는 사용하지 않습니다. 스키마 진실 공급원은 `schema.prisma` + `scripts/db-schema-steps.ts` + `09-*.sql` 입니다.

## 개발 워크플로

1. `prisma/schema.prisma` 수정
2. `scripts/db-schema-steps.ts` 에 동일 DDL 추가
3. `docs/mysql/09-prisma-runtime-incremental.sql` 에 SQL 반영
4. `npm run db:ensure-schema` 실행
5. `npx prisma generate`
