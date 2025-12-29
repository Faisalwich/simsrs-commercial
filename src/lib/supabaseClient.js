import { createClient } from "@supabase/supabase-js";

// Ganti dengan data asli dari Dashboard Supabase kamu
const supabaseUrl = "https://frxxhawiaaqopmmqkuna.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyeHhoYXdpYWFxb3BtbXFrdW5hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4OTIxMzksImV4cCI6MjA4MjQ2ODEzOX0.Htq_f9wYt7FlI33qz-Zmsi7eFXepcu7Vp4CidtEXX_o";

export const supabase = createClient(supabaseUrl, supabaseKey);
