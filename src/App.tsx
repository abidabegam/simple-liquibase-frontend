import { useEffect, useMemo, useState } from "react";

type Employee = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
};

export default function App() {
  const base = useMemo(
    () => (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:8001",
    []
  );

  // health state
  const [health, setHealth] = useState<"checking" | "ok" | "error">("checking");

  // employees state
  const [employees, setEmployees] = useState<Employee[] | null>(null);
  const [empError, setEmpError] = useState<string | null>(null);

  // fetch health
  useEffect(() => {
    fetch(`${base}/api/v1/health`)
      .then((r) => r.json())
      .then((d) => setHealth(d?.status === "ok" ? "ok" : "error"))
      .catch(() => setHealth("error"));
  }, [base]);

  // fetch employees
  useEffect(() => {
    setEmpError(null);
    fetch(`${base}/api/v1/employees`)
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
        return r.json();
      })
      .then((d) => {
        if (!Array.isArray(d)) throw new Error("Unexpected response");
        setEmployees(d);
      })
      .catch((e: unknown) => {
        setEmpError(e instanceof Error ? e.message : "Failed to load employees");
        setEmployees([]);
      });
  }, [base]);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24, lineHeight: 1.5 }}>
      <h1 style={{ marginBottom: 8 }}>Simple Liquibase Frontend</h1>

      <p style={{ marginTop: 0 }}>
        Backend base: <code>{base}</code>
      </p>

      <section style={{ marginTop: 16 }}>
        <h2>Health</h2>
        <p>
          Status:{" "}
          <b
            style={{
              color: health === "ok" ? "green" : health === "error" ? "crimson" : "#555",
            }}
          >
            {health}
          </b>
        </p>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2>Employees</h2>

        {employees === null && <p>Loading employees…</p>}

        {employees?.length === 0 && !empError && <p>No employees found.</p>}

        {empError && (
          <p style={{ color: "crimson" }}>
            Failed to load employees: <code>{empError}</code>
          </p>
        )}

        {employees && employees.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                borderCollapse: "collapse",
                minWidth: 600,
                border: "1px solid #ddd",
              }}
            >
              <thead>
                <tr style={{ background: "#f7f7f7" }}>
                  <th style={th}>ID</th>
                  <th style={th}>First</th>
                  <th style={th}>Last</th>
                  <th style={th}>Email</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e.id}>
                    <td style={td}>{e.id}</td>
                    <td style={td}>{e.first_name}</td>
                    <td style={td}>{e.last_name}</td>
                    <td style={td}>{e.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const th: React.CSSProperties = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "1px solid #e5e5e5",
};

const td: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "1px solid #f0f0f0",
};
