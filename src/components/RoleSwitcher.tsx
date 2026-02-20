"use client";
import { useState, useEffect } from 'react';

const ROLES = ['Operator','Trader','Researcher','Dev'] as const;

export default function RoleSwitcher(){
  const [role,setRole]=useState<string>('Operator');
  useEffect(()=>{
    const saved = localStorage.getItem('iroh.role');
    if (saved) setRole(saved);
  }, []);
  useEffect(()=>{localStorage.setItem('iroh.role',role)},[role]);
  return (
    <div className="flex items-center gap-2">
      {ROLES.map(r=> (
        <button key={r} onClick={()=>setRole(r)} className={`px-3 py-1 rounded ${r===role? 'bg-accent-amber text-black':'bg-surface-700 text-gray-300'}`}>
          {r}
        </button>
      ))}
    </div>
  );
}
