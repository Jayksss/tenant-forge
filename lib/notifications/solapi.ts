import { createHmac, randomBytes } from "crypto";

/** Solapi REST API HMAC-SHA256 Authorization 헤더 */
export function buildSolapiAuthHeader(apiKey: string, apiSecret: string): string {
  const date = new Date().toISOString();
  const salt = randomBytes(16).toString("hex");
  const signature = createHmac("sha256", apiSecret)
    .update(date + salt)
    .digest("hex");
  return `HMAC-SHA256 ApiKey=${apiKey}, Date=${date}, Salt=${salt}, Signature=${signature}`;
}

export type SolapiKakaoSendInput = {
  to: string;
  templateId: string;
  variables?: Record<string, string>;
  text?: string;
};

export type SolapiSendResult =
  | { ok: true; messageId?: string }
  | { ok: false; error: string; status?: number };

function solapiConfig() {
  const apiKey = process.env.SOLAPI_API_KEY?.trim();
  const apiSecret = process.env.SOLAPI_API_SECRET?.trim();
  const pfId = process.env.SOLAPI_KAKAO_PF_ID?.trim();
  const from = process.env.SOLAPI_SMS_FROM?.trim();
  if (!apiKey || !apiSecret || !pfId) return null;
  return { apiKey, apiSecret, pfId, from };
}

export function isSolapiKakaoConfigured(): boolean {
  return solapiConfig() != null;
}

/** Solapi messages/v4/send — 카카오 알림톡 */
export async function sendSolapiKakaoAlimtalk(
  input: SolapiKakaoSendInput,
): Promise<SolapiSendResult> {
  const config = solapiConfig();
  if (!config) {
    return { ok: false, error: "SOLAPI credentials not configured" };
  }

  const to = input.to.replace(/\D/g, "");
  if (to.length < 10) {
    return { ok: false, error: "Invalid recipient phone" };
  }

  const body = {
    message: {
      to,
      ...(config.from ? { from: config.from.replace(/\D/g, "") } : {}),
      text: input.text ?? "예약 알림",
      kakaoOptions: {
        pfId: config.pfId,
        templateId: input.templateId,
        variables: input.variables ?? {},
        disableSms: !config.from,
      },
    },
  };

  try {
    const res = await fetch("https://api.solapi.com/messages/v4/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: buildSolapiAuthHeader(config.apiKey, config.apiSecret),
      },
      body: JSON.stringify(body),
    });

    const data = (await res.json().catch(() => ({}))) as {
      messageId?: string;
      errorMessage?: string;
      message?: string;
    };

    if (!res.ok) {
      return {
        ok: false,
        error: data.errorMessage ?? data.message ?? `HTTP ${res.status}`,
        status: res.status,
      };
    }

    return { ok: true, messageId: data.messageId };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { ok: false, error: msg };
  }
}
