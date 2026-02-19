"use client";
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

export default function LastUpdated() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-1.5 text-[10px] text-gray-600">
      <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: "3s" }} />
      {now.toLocaleTimeString()}
    </div>
  );
}
