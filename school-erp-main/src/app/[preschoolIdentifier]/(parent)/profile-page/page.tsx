// src/app/[preschoolIdentifier]/(parent)/profile-page/page.tsx

import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import ParentProfileClientPage from "./client";

export default async function ParentMyProfilePage(
  props: {
    params: Promise<{ preschoolIdentifier: string }>;
  }
) {
  const params = await props.params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id) {
    redirect(`/login?role=parent&callbackUrl=/${params.preschoolIdentifier}/parent-dashboard`);
  }

  const { data: profile, error } = await supabase
    .from("parent")
    .select("first_name, last_name, email, phone_number, profile_image_url, address") // ✅ fixed
    .eq("auth_user_id", user.id)
    .single();

  if (!profile || error) {
    notFound();
  }

  return <ParentProfileClientPage profile={profile!} />;
}
