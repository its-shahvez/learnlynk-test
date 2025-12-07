import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

// Data ka type define kiya taaki errors na aayein
type Task = {
  id: string;
  type: string;
  status: string;
  application_id: string;
  due_at: string;
};

export default function TodayDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Tasks fetch karne ka function
  async function fetchTasks() {
    setLoading(true);
    setError(null);

    try {
      // Aaj ki start aur end date nikal rahe hain
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      // Supabase query: Tasks jo open hain aur aaj due hain
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("status", "open")
        .gte("due_at", todayStart.toISOString())
        .lte("due_at", todayEnd.toISOString());

      if (error) throw error;
      setTasks(data || []);
      
    } catch (err: any) {
      console.error("Error fetching tasks:", err);
      setError("Failed to load tasks. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Task ko complete mark karne ka function
  async function markComplete(id: string) {
    try {
      const { error } = await supabase
        .from("tasks")
        .update({ status: "completed" })
        .eq("id", id);

      if (error) throw error;

      // Update hone ke baad list refresh karte hain
      fetchTasks();
      
    } catch (err: any) {
      console.error("Error updating task:", err);
      alert("Something went wrong while updating task.");
    }
  }

  // Page load hote hi data layenge
  useEffect(() => {
    fetchTasks();
  }, []);

  if (loading) return <div style={{ padding: "2rem" }}>Loading tasks...</div>;
  if (error) return <div style={{ padding: "2rem", color: "red" }}>{error}</div>;

  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Today's Tasks 📅</h1>
      
      {tasks.length === 0 ? (
        <p>No pending tasks for today. Good job! 🎉</p>
      ) : (
        <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse", marginTop: "1rem" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #eee" }}>
              <th style={{ padding: "10px" }}>Type</th>
              <th style={{ padding: "10px" }}>Application ID</th>
              <th style={{ padding: "10px" }}>Due At</th>
              <th style={{ padding: "10px" }}>Status</th>
              <th style={{ padding: "10px" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => (
              <tr key={t.id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                <td style={{ padding: "10px", textTransform: "capitalize" }}>{t.type}</td>
                <td style={{ padding: "10px", color: "#666" }}>{t.application_id.slice(0, 8)}...</td>
                <td style={{ padding: "10px" }}>
                  {new Date(t.due_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td style={{ padding: "10px" }}>
                  <span style={{ 
                    backgroundColor: "#e3f2fd", 
                    color: "#1976d2", 
                    padding: "4px 8px", 
                    borderRadius: "4px", 
                    fontSize: "0.9rem" 
                  }}>
                    {t.status}
                  </span>
                </td>
                <td style={{ padding: "10px" }}>
                  <button 
                    onClick={() => markComplete(t.id)}
                    style={{
                      backgroundColor: "#4caf50",
                      color: "white",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    Mark Complete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}