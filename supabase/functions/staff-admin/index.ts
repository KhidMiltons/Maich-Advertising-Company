import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const respond = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed." }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return respond({ error: "Sign-in required." }, 401);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    if (!supabaseUrl || !anonKey || !serviceKey) {
      return respond({ error: "Staff administration is not configured on the server." }, 500);
    }

    const token = authorization.slice("Bearer ".length);
    const callerClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: callerData, error: callerError } = await callerClient.auth.getUser(token);
    if (callerError || !callerData.user) return respond({ error: "Your session could not be verified." }, 401);
    if (callerData.user.app_metadata?.role !== "admin") {
      return respond({ error: "Only the company administrator can invite staff." }, 403);
    }

    const body = await req.json();
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const role = body.role;
    if (fullName.length < 2 || fullName.length > 160) return respond({ error: "Enter a valid staff name." }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return respond({ error: "Enter a valid work email." }, 400);
    if (phone.length > 40) return respond({ error: "Phone number is too long." }, 400);
    if (!["sales", "operations", "technician"].includes(role)) {
      return respond({ error: "Choose an allowed staff role. Administrator access must be granted separately by the company owner." }, 400);
    }

    const adminClient = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: invited, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(email, {
      data: { full_name: fullName },
    });
    if (inviteError || !invited.user) {
      return respond({ error: inviteError?.message ?? "The invitation could not be created." }, 400);
    }

    const { data: updated, error: roleError } = await adminClient.auth.admin.updateUserById(invited.user.id, {
      app_metadata: { ...invited.user.app_metadata, role },
    });
    if (roleError) return respond({ error: "The invitation was created, but the staff role could not be assigned. Ask the administrator to review the account." }, 500);

    const { error: directoryError } = await adminClient.from("staff_directory").upsert({
      user_id: invited.user.id,
      full_name: fullName,
      email,
      phone: phone || null,
      role,
      is_active: true,
    }, { onConflict: "user_id" });
    if (directoryError) return respond({ error: "The account was invited and authorised, but the staff directory could not be updated. Contact support." }, 500);

    return respond({
      success: true,
      message: "Staff invitation sent. The account has been assigned the selected role.",
      staff: { user_id: updated.user.id, full_name: fullName, email, role },
    });
  } catch (error) {
    console.error("staff-admin error", error);
    return respond({ error: "The staff invitation could not be completed." }, 500);
  }
});
