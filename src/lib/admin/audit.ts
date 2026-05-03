import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type AuditLogInput = {
  adminUserId: string;
  action: string;
  targetType: string;
  targetId?: string;
  payload?: Record<string, unknown>;
};

export async function writeAdminAuditLog(input: AuditLogInput): Promise<void> {
  const admin = createSupabaseAdminClient();
  await admin.from("admin_audit_logs").insert({
    admin_user_id: input.adminUserId,
    action: input.action,
    target_type: input.targetType,
    target_id: input.targetId ?? null,
    payload: input.payload ?? {}
  });
}
