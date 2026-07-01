import { redirect } from "next/navigation";
import { getPlatformUser } from "@/lib/platform-session";

export default async function HomePage() {
  const user = await getPlatformUser();
  redirect(user ? "/dashboard" : "/login");
}
