"use client";
import { useState, useEffect } from "react";

export default function DarkModeToggle() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <button
      onClick={() => setDarkMode(!darkMode)}
      style={{
        padding: "6px 12px",
        border: "1px solid #ccc",
        borderRadius: "6px",
        background: darkMode ? "#333" : "#f4f4f4",
        color: darkMode ? "#fff" : "#000",
        cursor: "pointer",
        margin: "10px"
      }}
    >
      {darkMode ? "Light Mode" : "Dark Mode"}
    </button>
  );
}
