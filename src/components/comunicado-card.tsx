"use client";

import React from "react";
import { Comunicado } from "@/lib/types";
import { Badge } from "./ui/badge";
import { getPriorityClass, getCategoryClass } from "@/lib/utils";
import { Calendar, User, ArrowRight, AlertCircle } from "lucide-react";

interface ComunicadoCardProps {
  comunicado: Comunicado;
  onRead: (comunicado: Comunicado) => void;
}

export function ComunicadoCard({ comunicado, onRead }: ComunicadoCardProps) {
  const isUrgent = comunicado.priority === "Urgente" || comunicado.category === "urgentes";

  return (
    <div
      onClick={() => onRead(comunicado)}
      className={`group relative bg-white rounded-2xl p-6 border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer flex flex-col justify-between ${
        isUrgent
          ? "border-rose-300/80 shadow-rose-100/50 shadow-md ring-1 ring-rose-300/40"
          : "border-slate-200/80 hover:border-[#6F1476]/40 shadow-xs"
      }`}
    >
      <div>
        {/* Badges Bar */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getCategoryClass(
              comunicado.category
            )}`}
          >
            {comunicado.categoryName}
          </span>

          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${getPriorityClass(
              comunicado.priority
            )}`}
          >
            {isUrgent && <AlertCircle className="w-3 h-3 text-rose-600 animate-pulse" />}
            {comunicado.priority}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#6F1476] transition-colors mb-2 line-clamp-2">
          {comunicado.title}
        </h3>

        {/* Summary */}
        <p className="text-sm text-slate-600 line-clamp-3 mb-4 leading-relaxed">
          {comunicado.summary}
        </p>
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-slate-600 font-medium">
            <User className="w-3.5 h-3.5 text-slate-400" />
            {comunicado.author}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {comunicado.date}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-semibold text-[#6F1476] group-hover:translate-x-0.5 transition-transform">
          Ler mais
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}
