import "./index.css";
import { useEffect, useState } from "react";

interface Issue {
  id: number;
  title: string;
  section: string;
}

export function App() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [ws, setWs] = useState<WebSocket | null>(null);

  const [todoInput, setTodoInput] = useState("");
  const [inProgressInput, setInProgressInput] = useState("");
  const [doneInput, setDoneInput] = useState("");

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:3005");
    setWs(socket);

    socket.onmessage = (ev) => {
      const parsedData = JSON.parse(ev.data);

      if (parsedData.type === "initial_state") {
        setIssues(parsedData.issues);
      }

      if (parsedData.type === "issue_added") {
        setIssues((prev) => [...prev, parsedData.issue]);
      }

      if (parsedData.type === "delete_issue") {
        setIssues((prev) => prev.filter((x) => x.id !== parsedData.issueId));
      }
    };

    return () => {
      socket.close();
    };
  }, []);

  const addIssue = (title: string, section: string, resetFn: () => void) => {
    if (!title.trim() || !ws) return;
    ws.send(
      JSON.stringify({
        type: "issue_added",
        title: title.trim(),
        section,
      })
    );
    resetFn();
  };

  return (
    <div style={{ display: "flex", gap: "10px", padding: "20px" }}>
      {/* Todo Column */}
      <div style={{ flex: 1, border: "1px solid #ccc", padding: "10px", borderRadius: "8px" }}>
        <h3>Todo</h3>
        <input
          type="text"
          placeholder="Issue title"
          value={todoInput}
          onChange={(e) => setTodoInput(e.target.value)}
        />
        <button onClick={() => addIssue(todoInput, "todo", () => setTodoInput(""))}>
          Add issue
        </button>
        {issues
          .filter((i) => i.section === "todo")
          .map((issue) => (
            <Card key={issue.id} id={issue.id} ws={ws} title={issue.title} />
          ))}
      </div>

      {/* In Progress Column */}
      <div style={{ flex: 1, border: "1px solid #ccc", padding: "10px", borderRadius: "8px" }}>
        <h3>In Progress</h3>
        <input
          type="text"
          placeholder="Issue title"
          value={inProgressInput}
          onChange={(e) => setInProgressInput(e.target.value)}
        />
        <button onClick={() => addIssue(inProgressInput, "in_progress", () => setInProgressInput(""))}>
          Add issue
        </button>
        {issues
          .filter((i) => i.section === "in_progress")
          .map((issue) => (
            <Card key={issue.id} id={issue.id} ws={ws} title={issue.title} />
          ))}
      </div>

      {/* Done Column */}
      <div style={{ flex: 1, border: "1px solid #ccc", padding: "10px", borderRadius: "8px" }}>
        <h3>Done</h3>
        <input
          type="text"
          placeholder="Issue title"
          value={doneInput}
          onChange={(e) => setDoneInput(e.target.value)}
        />
        <button onClick={() => addIssue(doneInput, "done", () => setDoneInput(""))}>
          Add issue
        </button>
        {issues
          .filter((i) => i.section === "done")
          .map((issue) => (
            <Card key={issue.id} id={issue.id} ws={ws} title={issue.title} />
          ))}
      </div>
    </div>
  );
}

function Card({ title, ws, id }: { title: string; ws: WebSocket | null; id: number }) {
  return (
    <div style={{ border: "1px solid #ddd", padding: 10, margin: "10px 0", borderRadius: "4px" }}>
      <span>{title}</span>
      <button
        style={{ marginLeft: "10px" }}
        onClick={() => {
          if (ws) {
            ws.send(
              JSON.stringify({
                type: "delete_issue",
                issueId: id,
              })
            );
          }
        }}
      >
        Delete
      </button>
    </div>
  );
}

export default App;