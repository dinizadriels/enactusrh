"use client";

import React from "react";
import { Member } from "@/lib/types";
import { getInitials } from "@/lib/utils";
import { FolderOpen, GraduationCap } from "lucide-react";

interface MemberCardProps {
  member: Member;
  onOpenDocuments: (member: Member) => void;
}

export function MemberCard({ member, onOpenDocuments }: MemberCardProps) {
  const initials = getInitials(member.name);
  const docsCount = member.documents?.length || 0;

  return (
    <div
      className="group bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-[#FFC222] shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Top avatar & status */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm ${
              member.avatarClass || "bg-[#6F1476] text-white"
            }`}
          >
            {initials}
          </div>

          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
              member.status === "Ativo"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-100 text-slate-600 border-slate-200"
            }`}
          >
            {member.status}
          </span>
        </div>

        {/* Member name & role */}
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#6F1476] transition-colors leading-snug">
          {member.name}
        </h3>
        <p className="text-xs font-semibold text-amber-700 mt-0.5 mb-2">
          {member.role}
        </p>

        {/* Department & Course */}
        <div className="space-y-1 text-xs text-slate-600 mb-4">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-700">Área:</span>
            <span>{member.departmentName}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {member.course} • {member.semester}
            </span>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onOpenDocuments(member)}
          className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-100 group-hover:bg-[#FFC222] text-slate-700 group-hover:text-slate-950 font-bold text-xs transition-colors"
        >
          <FolderOpen className="w-4 h-4" />
          Documentos ({docsCount})
        </button>
      </div>
    </div>
  );
}
