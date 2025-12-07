// LearnLynk Tech Test - Task 3: Edge Function create-task

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Valid types define kar liye
const VALID_TYPES = ["call", "email", "review"];

serve(async (req: Request) => {
  // Sirf POST request allow karenge
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405, headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const { application_id, task_type, due_at } = body;

    // 1. Validation Logic
    if (!VALID_TYPES.includes(task_type)) {
      return new Response(JSON.stringify({ error: "Invalid task type" }), {
        status: 400, headers: { "Content-Type": "application/json" }
      });
    }

    const dueDate = new Date(due_at);
    const now = new Date();
    
    // Check agar date future ki hai
    if (isNaN(dueDate.getTime()) || dueDate <= now) {
      return new Response(JSON.stringify({ error: "Due date must be in the future" }), {
        status: 400, headers: { "Content-Type": "application/json" }
      });
    }

    // 2. Database Insert (Task create karna)
    // Note: Tenant ID hum hardcode kar rahe hain ya context se le sakte hain.
    // Abhi simplicity ke liye dummy tenant ID ya application se fetch kar sakte hain.
    // Hum maan ke chal rahe hain application exist karti hai.
    
    // Application se tenant_id nikalte hain taaki consistency rahe
    const { data: appData, error: appError } = await supabase
        .from('applications')
        .select('tenant_id')
        .eq('id', application_id)
        .single();

    if (appError || !appData) {
        return new Response(JSON.stringify({ error: "Application not found" }), {
            status: 404, headers: { "Content-Type": "application/json" }
        });
    }

    const { data, error } = await supabase
       .from("tasks")
       .insert({
          tenant_id: appData.tenant_id,
          application_id: application_id,
          type: task_type,
          due_at: due_at,
          status: 'open'
       })
       .select()
       .single();

    if (error) throw error;

    // Success Response
    return new Response(JSON.stringify({ success: true, task_id: data.id }), {
       status: 200,
       headers: { "Content-Type": "application/json" },
    });

  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});