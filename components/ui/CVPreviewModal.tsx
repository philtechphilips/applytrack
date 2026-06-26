"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, FileText } from "lucide-react";
import { cn } from "@/app/lib/utils";

// Recursively renders the structured `parsed_data` of a CV.
// Shared so cover-letter, proposals and optimizer can preview the resume
// the user is about to select, to confirm they picked the right one.
const DynamicCVRenderer = ({ data, depth = 0 }: { data: any; depth?: number }) => {
    if (data === null || data === undefined) return null;

    if (typeof data === "string" || typeof data === "number" || typeof data === "boolean") {
        const strVal = data.toString();
        if (strVal.length > 80) {
            return (
                <p className="text-sm leading-relaxed text-zinc-600 bg-zinc-50 p-4 rounded-xl border border-zinc-100 mt-1">
                    {strVal}
                </p>
            );
        }
        return <span className="text-sm font-semibold text-zinc-900">{strVal}</span>;
    }

    if (Array.isArray(data)) {
        if (data.length === 0) return null;
        if (typeof data[0] === "string" || typeof data[0] === "number") {
            return (
                <div className="flex flex-wrap gap-2 mt-2">
                    {data.map((item, idx) => (
                        <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold border border-blue-100">
                            {item}
                        </span>
                    ))}
                </div>
            );
        }
        return (
            <div className="space-y-4 mt-3">
                {data.map((item, idx) => (
                    <div key={idx} className="bg-white border border-zinc-100 p-5 rounded-xl">
                        <DynamicCVRenderer data={item} depth={depth + 1} />
                    </div>
                ))}
            </div>
        );
    }

    if (typeof data === "object") {
        return (
            <div className={cn(
                "grid grid-cols-1 gap-x-8 gap-y-6 mt-2",
                depth === 0 ? "md:grid-cols-2" : "md:grid-cols-1"
            )}>
                {Object.entries(data).map(([key, value]) => {
                    if (value === null || value === undefined || value === "") return null;
                    const isFullWidthText = typeof value === "string" && value.length > 150;
                    const isComplex = typeof value === "object";
                    const colSpan = (isFullWidthText || isComplex) && depth === 0 ? "md:col-span-2" : "";
                    const title = key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());

                    return (
                        <div key={key} className={cn("space-y-1.5", colSpan)}>
                            <div className="text-[11px] font-black text-zinc-400 mb-2">{title}</div>
                            <DynamicCVRenderer data={value} depth={depth + 1} />
                        </div>
                    );
                })}
            </div>
        );
    }
    return null;
};

interface CVPreviewModalProps {
    cv: { filename?: string; profile_name?: string; parsed_data?: any } | null;
    onClose: () => void;
}

export default function CVPreviewModal({ cv, onClose }: CVPreviewModalProps) {
    return (
        <AnimatePresence>
            {cv && (
                <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-8">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-zinc-950/20 backdrop-blur-md"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-5xl rounded-3xl bg-white overflow-hidden flex flex-col max-h-[90vh] border border-zinc-100"
                    >
                        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-5 bg-white sticky top-0 z-10">
                            <div className="flex items-center gap-4 min-w-0">
                                <div className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl bg-blue-600 text-white">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-lg font-black text-zinc-900 tracking-tight truncate">
                                        {cv.profile_name || cv.filename || "Resume preview"}
                                    </h2>
                                    {cv.profile_name && cv.filename && (
                                        <p className="text-[11px] font-bold text-zinc-400 mt-0.5 truncate">{cv.filename}</p>
                                    )}
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="h-10 w-10 shrink-0 rounded-xl bg-blue-50 flex items-center justify-center text-blue-400 hover:bg-blue-100 hover:text-blue-900 transition-all"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-6 sm:p-8 overflow-y-auto bg-zinc-50/20">
                            {cv.parsed_data ? (
                                <div className="bg-white p-6 sm:p-10 rounded-2xl border border-zinc-100">
                                    <DynamicCVRenderer data={cv.parsed_data} />
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center py-16">
                                    <FileText className="h-8 w-8 text-zinc-200 mb-3" />
                                    <p className="text-sm font-bold text-zinc-400">No preview available for this resume.</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
