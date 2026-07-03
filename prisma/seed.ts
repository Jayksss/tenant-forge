import "dotenv/config";

import { prisma } from "../lib/db";

import { toJsonField } from "../lib/db-json";

import { serializeModules, defaultModulesRecord } from "../lib/tenant-modules-json";

import { defaultSitePlan, serializeSitePlan } from "../lib/site-plan";

import { hashPassword } from "../lib/platform-auth/password";



async function main() {

  console.log("Seeding MySQL tenant_forge (use 03-seed-demo.sql for fixed demo ids)...");



  const adminEmail = "admin@tenant-forge.local";

  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "changeme123";

  const adminHash = await hashPassword(adminPassword);



  const restaurantModules = defaultModulesRecord();

  restaurantModules.members = true;

  restaurantModules.booking = true;

  restaurantModules.forum = true;



  const companyModules = defaultModulesRecord();

  companyModules.forum = true;



  const restaurantCtx = {

    slug: "demo-restaurant",

    name: "데모 음식점",

    tagline: "동네에서 가장 맛있는 한 끼",

    modules: restaurantModules,

  };

  const restaurantPlan = defaultSitePlan(restaurantCtx);

  restaurantPlan.home.headline = "맛있는 한 끼, 우리 동네 식당";

  restaurantPlan.home.slides = [

    {

      url: "https://picsum.photos/seed/restaurant1/1200/500",

      caption: "따뜻한 매장 분위기",

    },

    {

      url: "https://picsum.photos/seed/restaurant2/1200/500",

      caption: "신선한 재료",

    },

    {

      url: "https://picsum.photos/seed/restaurant3/1200/500",

      caption: "시즌 한정 메뉴",

    },

  ];

  restaurantPlan.booking = {
    openTime: "10:00",
    closeTime: "22:00",
    slotIntervalMinutes: 30,
    maxTeamsPerSlot: 2,
    breakTimeEnabled: true,
    breakTimeStart: "15:00",
    breakTimeEnd: "17:00",
    blockedRanges: [],
    blockedSlotTimes: [],
    blockPublicHolidays: true,
    blockedDates: [],
    ownerNotifyEnabled: false,
    ownerNotifyPhone: null,
  };

  restaurantPlan.pages.push({

    id: "custom-about",

    type: "custom",

    label: "매장 소개",

    path: "about",

    customBody: "정성껏 준비한 재료로 매일 신선한 메뉴를 제공합니다.",

    imageUrl: "https://picsum.photos/seed/restaurant-about/1200/400",

    inNav: true,

    order: restaurantPlan.pages.length,

  });



  const companyCtx = {

    slug: "demo-company",

    name: "데모 회사 소개",

    tagline: "우리 팀을 소개합니다",

    modules: companyModules,

  };

  const companyPlan = defaultSitePlan(companyCtx);



  await prisma.auditLog.deleteMany();

  await prisma.forumPost.deleteMany();

  await prisma.boardMaster.deleteMany();

  await prisma.passwordResetToken.deleteMany();

  await prisma.userSession.deleteMany();

  await prisma.tenant.deleteMany();



  await prisma.user.upsert({

    where: { email: adminEmail },

    create: {

      email: adminEmail,

      name: "데모 관리자",

      passwordHash: adminHash,

      statusCode: "ACTIVE",

      useYn: "Y",

    },

    update: {

      name: "데모 관리자",

      passwordHash: adminHash,

      statusCode: "ACTIVE",

      useYn: "Y",

    },

  });



  const restaurant = await prisma.tenant.create({

    data: {

      slug: restaurantCtx.slug,

      name: restaurantCtx.name,

      statusCode: "PUBLISHED",

      primaryColor: "#059669",

      tagline: restaurantCtx.tagline,

      modulesJson: toJsonField(serializeModules(restaurantModules)),

      sitePlanJson: toJsonField(serializeSitePlan(restaurantPlan)),

      publishedAt: new Date(),

      boards: {

        create: { boardCode: "default", boardName: "공지·소식" },

      },

    },

  });



  const company = await prisma.tenant.create({

    data: {

      slug: companyCtx.slug,

      name: companyCtx.name,

      statusCode: "PUBLISHED",

      primaryColor: "#2563eb",

      tagline: companyCtx.tagline,

      modulesJson: toJsonField(serializeModules(companyModules)),

      sitePlanJson: toJsonField(serializeSitePlan(companyPlan)),

      publishedAt: new Date(),

      boards: {

        create: { boardCode: "default", boardName: "공지·소식" },

      },

    },

  });



  const restaurantBoard = await prisma.boardMaster.findFirstOrThrow({

    where: { tenantId: restaurant.id, boardCode: "default" },

  });

  const companyBoard = await prisma.boardMaster.findFirstOrThrow({

    where: { tenantId: company.id, boardCode: "default" },

  });



  await prisma.forumPost.createMany({

    data: [

      {

        tenantId: restaurant.id,

        boardId: restaurantBoard.id,

        title: "영업 시간 안내",

        body: "평일 09:00–18:00, 주말 휴무입니다.",

      },

      {

        tenantId: restaurant.id,

        boardId: restaurantBoard.id,

        title: "신메뉴 출시",

        body: "시즌 한정 음료를 만나보세요.",

      },

      {

        tenantId: company.id,

        boardId: companyBoard.id,

        title: "채용 공고",

        body: "프론트엔드·백엔드 개발자를 모집합니다.",

      },

    ],

  });



  await prisma.auditLog.create({

    data: {

      action: "seed.completed",

      detail: `${restaurant.slug}, ${company.slug}`,

    },

  });



  console.log("Seeded:", restaurant.slug, company.slug);

  console.log(`Admin login: ${adminEmail} / (SEED_ADMIN_PASSWORD or changeme123)`);

}



main()

  .then(() => prisma.$disconnect())

  .catch((e) => {

    console.error(e);

    prisma.$disconnect();

    process.exit(1);

  });

