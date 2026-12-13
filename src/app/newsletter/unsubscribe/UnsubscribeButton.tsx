"use client";

import { useState } from "react";

export default function UnsubscribeButton() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function unsubscribe() {
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    setState("loading");
    try {
      const res = await fetch("/api/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="mt-8 rounded-2xl bg-copper-pale/40 px-4 py-3 text-sm text-copper-dark">
        ✓ הוסרתם מרשימת התפוצה. לא נשלח אליכם יותר מיילים שיווקיים.
      </p>
    );
  }

  return (
    <div className="mt-8 space-y-3">
      <button
        type="button"
        onClick={unsubscribe}
        disabled={state === "loading"}
        className="btn-copper inline-flex items-center justify-center rounded-full px-8 py-3.5 text-sm disabled:opacity-60"
      >
        {state === "loading" ? "מסירים…" : "להסרה מהרשימה"}
      </button>
      {state === "error" && (
        <p role="alert" className="text-sm text-red-700">
          הקישור לא תקין או שפג תוקפו. אפשר לכתוב לנו ונסיר אתכם ידנית: support@cu29ritual.com
        </p>
      )}
    </div>
  );
}
