import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    LuSmartphone,
    LuCreditCard,
    LuBriefcase,
    LuWallet,
    LuShieldCheck,
    LuClock,
    LuCheck,
    LuArrowRight,
    LuInfo,
    LuFileText,
} from "react-icons/lu";
import { useAuth } from "../../context/AuthContext";

export default function FeeStatus() {
    const { email } = useAuth();

    const [selectedMethod, setSelectedMethod] = useState("UPI");
    const [paymentAmount, setPaymentAmount] = useState("62450");
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [showGateway, setShowGateway] = useState(false);
    const [activeTab, setActiveTab] = useState("ALL");

    const [transactions, setTransactions] = useState([
        { id: 1, amount: 50000, category: "Tuition Fee", status: "Paid", date: "12 May 2026" },
        { id: 2, amount: 20000, category: "Hostel Fee", status: "Paid", date: "28 Apr 2026" },
        { id: 3, amount: 8500, category: "Exam Fee", status: "Pending", date: "15 Aug 2026" },
        { id: 4, amount: 14950, category: "Transport Fee", status: "Pending", date: "15 Aug 2026" },
    ]);

    const [feeItems, setFeeItems] = useState([
        { id: 1, name: "Tuition Fee", amount: 120000, status: "Paid" },
        { id: 2, name: "Exam Fee", amount: 8500, status: "Pending" },
        { id: 3, name: "Library Fee", amount: 4000, status: "Paid" },
        { id: 4, name: "Hostel Fee", amount: 35000, status: "Pending" },
        { id: 5, name: "Transport Fee", amount: 14950, status: "Pending" },
    ]);

    const paymentMethods = [
        { id: "UPI", label: "UPI", subtitle: "Instant sync status", icon: LuSmartphone },
        { id: "CARD", label: "Debit/Credit Card", subtitle: "Visa / Mastercard", icon: LuCreditCard },
        { id: "NETBANK", label: "Net Banking", subtitle: "Academic institution tie-in", icon: LuBriefcase },
        { id: "WALLET", label: "Wallet", subtitle: "Institutional passbook", icon: LuWallet },
    ];

    const stats = useMemo(() => {
        const total = 182450;
        const paid = feeItems.reduce(
            (acc, item) => (item.status === "Paid" ? acc + item.amount : acc),
            0
        );
        const pending = total - paid;
        const progressPercent = Math.round((paid / total) * 100);
        return { total, paid, pending, progressPercent };
    }, [feeItems]);

    const filteredFeeItems = useMemo(() => {
        if (activeTab === "ALL") return feeItems;
        if (activeTab === "PAID") return feeItems.filter((item) => item.status === "Paid");
        return feeItems.filter((item) => item.status === "Pending");
    }, [feeItems, activeTab]);

    const handleInitiatePayment = (e) => {
        e.preventDefault();
        const amountVal = parseFloat(paymentAmount);

        if (isNaN(amountVal) || amountVal <= 0) {
            alert("Please enter a valid payment amount.");
            return;
        }

        setShowGateway(true);
    };

    const processPayment = () => {
        setIsProcessing(true);

        setTimeout(() => {
            setIsProcessing(false);
            setShowGateway(false);
            setPaymentSuccess(true);
            
            const amountVal = parseFloat(paymentAmount);
            let remainingPayment = amountVal;

            const updatedFees = feeItems.map((item) => {
                if (item.status === "Pending" && remainingPayment >= item.amount) {
                    remainingPayment -= item.amount;
                    return { ...item, status: "Paid" };
                }
                return item;
            });

            setFeeItems(updatedFees);

            const newTx = {
                id: Date.now(),
                amount: amountVal,
                category: "Institutional Fee Sync",
                status: "Paid",
                date: new Date().toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                }),
            };

            setTransactions([newTx, ...transactions]);
        }, 2000);
    };

    const handleResetSuccess = () => {
        setPaymentSuccess(false);
        setPaymentAmount("0");
    };

    const handleSelectPreset = (amount) => {
        setPaymentAmount(amount.toString());
    };

    return (
            <div className="min-h-screen bg-[#f8f9fa] text-neutral-950 dark:bg-[#0b0b0b] dark:text-neutral-50 transition-colors duration-500 font-sans selection:bg-cyan-500 selection:text-black">
                <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none opacity-40"></div>
                <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-cyan-500/10 via-transparent to-transparent pointer-events-none blur-2xl"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-10 relative">
                    <header className="mb-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 border-b border-gray-200 dark:border-neutral-800/60 relative">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse"></span>
                                <span className="text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 dark:text-neutral-400">
                                    Core Academic Ledger
                                </span>
                            </div>
                            <h1 className="text-4xl sm:text-5xl font-black italic tracking-tight text-neutral-950 dark:text-white uppercase">
                                Financial Gate
                            </h1>
                            <p className="text-sm font-medium tracking-wide text-neutral-500 dark:text-neutral-400 mt-1">
                                Secure academic payment protocol • Terminal 042-X1
                            </p>
                        </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        <div className="lg:col-span-8 space-y-8">
                            <section className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-2">
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className="border-t border-gray-200 dark:border-neutral-800/80 pt-4 flex flex-col justify-between"
                                >
                                    <div className="mb-2">
                                        <span className="text-[9px] tracking-[0.2em] font-bold text-neutral-400 uppercase">
                                            TOTAL
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-neutral-400 uppercase tracking-widest block font-medium">
                                            Original Invoice
                                        </span>
                                        <h3 className="text-xl sm:text-2xl font-black italic tracking-tight text-neutral-950 dark:text-white mt-1">
                                            ₹1,82,450
                                        </h3>
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: 0.05 }}
                                    className="border-t border-gray-200 dark:border-neutral-800/80 pt-4 flex flex-col justify-between"
                                >
                                    <div className="mb-2">
                                        <span className="text-[9px] tracking-[0.2em] font-bold text-emerald-500 uppercase">
                                            PAID
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-neutral-400 uppercase tracking-widest block font-medium">
                                            Cleared Nodes
                                        </span>
                                        <h3 className="text-xl sm:text-2xl font-black italic tracking-tight text-emerald-500 mt-1">
                                            ₹{stats.paid.toLocaleString("en-IN")}
                                        </h3>
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: 0.1 }}
                                    className="border-t border-gray-200 dark:border-neutral-800/80 pt-4 flex flex-col justify-between"
                                >
                                    <div className="mb-2">
                                        <span className="text-[9px] tracking-[0.2em] font-bold text-rose-500 uppercase">
                                            DUE
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-neutral-400 uppercase tracking-widest block font-medium">
                                            Unresolved Debt
                                        </span>
                                        <h3 className="text-xl sm:text-2xl font-black italic tracking-tight text-rose-500 mt-1">
                                            ₹{stats.pending.toLocaleString("en-IN")}
                                        </h3>
                                    </div>
                                </motion.div>

                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3, delay: 0.15 }}
                                    className="border-t border-gray-200 dark:border-neutral-800/80 pt-4 flex flex-col justify-between"
                                >
                                    <div className="mb-2">
                                        <span className="text-[9px] tracking-[0.2em] font-bold text-amber-500 uppercase">
                                            DEADLINE
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] text-neutral-400 uppercase tracking-widest block font-medium">
                                            Critical Threshold
                                        </span>
                                        <h3 className="text-xl sm:text-2xl font-black italic tracking-tight text-amber-500 mt-1">
                                            15 Aug
                                        </h3>
                                    </div>
                                </motion.div>
                            </section>

                            <motion.section
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4 }}
                                className="py-6 relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-2xl -mr-12 -mt-12"></div>

                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                                    <div>
                                        <span className="text-[10px] tracking-[0.2em] font-bold text-neutral-500 dark:text-neutral-400 block uppercase mb-1">
                                            Syndication Clearing Status
                                        </span>
                                        <h2 className="text-3xl font-black italic text-neutral-900 dark:text-white uppercase tracking-tight">
                                            {stats.progressPercent}% Paid
                                        </h2>
                                        <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mt-1">
                                            ₹{stats.paid.toLocaleString("en-IN")} paid out of ₹
                                            {stats.total.toLocaleString("en-IN")}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 self-start md:self-center text-cyan-500">
                                        <LuShieldCheck className="w-5 h-5" />
                                        <span className="text-xs uppercase font-extrabold tracking-widest text-[#0e8a93] dark:text-cyan-400">
                                            Compliant Mode
                                        </span>
                                    </div>
                                </div>

                                <div className="py-6 flex flex-col items-center justify-center">
                                    <div className="relative w-48 h-48 flex items-center justify-center">
                                        <div className="absolute inset-0 rounded-full border border-dashed border-cyan-500/10 animate-[spin_120s_linear_infinite]"></div>
                                        <div className="absolute inset-2 rounded-full border border-neutral-200/50 dark:border-white/[0.02]"></div>

                                        <svg className="w-full h-full -rotate-90 relative z-10" viewBox="0 0 100 100">
                                            <circle
                                                cx="50"
                                                cy="50"
                                                r="40"
                                                className="stroke-gray-200 dark:stroke-neutral-800"
                                                strokeWidth="5"
                                                fill="transparent"
                                            />
                                            <motion.circle
                                                cx="50"
                                                cy="50"
                                                r="40"
                                                className="stroke-cyan-500/20"
                                                strokeWidth="9"
                                                fill="transparent"
                                                strokeLinecap="round"
                                                strokeDasharray={2 * Math.PI * 40}
                                                initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                                                animate={{
                                                    strokeDashoffset:
                                                        2 * Math.PI * 40 * (1 - stats.progressPercent / 100),
                                                }}
                                                transition={{ duration: 1.2, ease: "easeOut" }}
                                            />
                                            <motion.circle
                                                cx="50"
                                                cy="50"
                                                r="40"
                                                stroke="url(#progressGradient)"
                                                strokeWidth="5"
                                                strokeLinecap="round"
                                                strokeDasharray={2 * Math.PI * 40}
                                                initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                                                animate={{
                                                    strokeDashoffset:
                                                        2 * Math.PI * 40 * (1 - stats.progressPercent / 100),
                                                }}
                                                transition={{ duration: 1.2, ease: "easeOut" }}
                                                fill="transparent"
                                            />
                                            <defs>
                                                <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                                    <stop offset="0%" stopColor="#06b6d4" />
                                                    <stop offset="100%" stopColor="#10b981" />
                                                </linearGradient>
                                            </defs>
                                        </svg>

                                        <div className="absolute flex flex-col items-center justify-center text-center z-20">
                                            <span className="text-[8px] uppercase tracking-[0.25em] text-neutral-400 dark:text-neutral-500 font-bold">
                                                Cleared Sum
                                            </span>
                                            <motion.div
                                                initial={{ scale: 0.8, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                className="text-4xl font-extrabold italic text-neutral-900 dark:text-white my-1"
                                            >
                                                {stats.progressPercent}%
                                            </motion.div>
                                            <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                                                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                                                <span className="text-[7px] uppercase font-black tracking-widest">
                                                    SECURE
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-white/[0.02] text-center w-full">
                                        <div>
                                            <div className="text-[9px] uppercase tracking-widest text-neutral-400">
                                                Total Cleared
                                            </div>
                                            <div className="text-base font-black italic text-emerald-500 mt-1">
                                                ₹{stats.paid.toLocaleString("en-IN")}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-[9px] uppercase tracking-widest text-neutral-400">
                                                Awaiting Settlement
                                            </div>
                                            <div className="text-base font-black italic text-rose-500 mt-1">
                                                ₹{stats.pending.toLocaleString("en-IN")}
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-[9px] uppercase tracking-widest text-neutral-400">
                                                Global Coverage
                                            </div>
                                            <div className="text-base font-black italic text-neutral-800 dark:text-white mt-1">
                                                100.0%
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.section>

                            <section className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-black italic text-neutral-900 dark:text-white uppercase tracking-wider">
                                        Term Fee Breakdown
                                    </h3>

                                    <div className="flex gap-1 text-xs border-b border-gray-200 dark:border-neutral-800">
                                        {["ALL", "PAID", "PENDING"].map((tab) => (
                                            <button
                                                key={tab}
                                                onClick={() => setActiveTab(tab)}
                                                className={`px-3 py-2 transition-all tracking-widest text-[9px] font-bold border-b-2 ${activeTab === tab
                                                        ? "border-black dark:border-white text-neutral-950 dark:text-white"
                                                        : "border-transparent text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white"
                                                    }`}
                                            >
                                                {tab}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="divide-y divide-gray-150 dark:divide-neutral-900">
                                    <AnimatePresence mode="popLayout">
                                        {filteredFeeItems.map((item, index) => (
                                            <motion.div
                                                layout
                                                key={item.id}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                transition={{ duration: 0.2, delay: index * 0.05 }}
                                                className="py-5 px-1 flex items-center justify-between transition-colors duration-200 hover:bg-neutral-500/5"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div
                                                        className={`w-11 h-11 rounded-2xl flex items-center justify-center ${item.status === "Paid"
                                                                ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/10"
                                                                : "bg-amber-500/10 text-amber-500 border border-amber-500/10"
                                                            }`}
                                                    >
                                                        <LuFileText className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <span className="text-[9px] uppercase tracking-widest text-[#4d4d4d] dark:text-neutral-400">
                                                            INSTITUTIONAL CODE #{1000 + item.id}
                                                        </span>
                                                        <h4 className="text-sm font-bold text-neutral-950 dark:text-neutral-100">
                                                            {item.name}
                                                        </h4>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <span className="text-[10px] text-neutral-400 uppercase tracking-widest block font-medium">
                                                            Invoice Value
                                                        </span>
                                                        <span className="text-sm font-black italic text-neutral-950 dark:text-white">
                                                            ₹{item.amount.toLocaleString("en-IN")}
                                                        </span>
                                                    </div>

                                                    <div className="w-24 text-right">
                                                        {item.status === "Paid" ? (
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                                                CLRD
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                                                PEND
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            </section>

                            <section className="space-y-4">
                                <h3 className="text-lg font-black italic text-neutral-900 dark:text-white uppercase tracking-wider">
                                    Cryptographic Ledger History
                                </h3>

                                <div className="py-2">
                                    <div className="relative border-l border-neutral-200 dark:border-neutral-800 ml-4 pl-8 space-y-8 py-2">
                                        {transactions.map((tx) => (
                                            <div key={tx.id} className="relative group">
                                                <div className="absolute -left-[45px] top-1.5 flex items-center justify-center">
                                                    <span
                                                        className={`w-8 h-8 rounded-full flex items-center justify-center border font-bold text-xs transition-colors duration-300 ${tx.status === "Paid"
                                                                ? "bg-emerald-500/15 border-emerald-500 text-emerald-400"
                                                                : "bg-amber-500/15 border-amber-500 text-amber-400"
                                                            }`}
                                                    >
                                                        {tx.status === "Paid" ? (
                                                            <LuCheck className="w-4 h-4 text-emerald-500" />
                                                        ) : (
                                                            <LuClock className="w-4 h-4 text-amber-500" />
                                                        )}
                                                    </span>
                                                </div>

                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                                    <div>
                                                        <span className="text-[10px] font-mono tracking-widest text-[#2f2f2f] dark:text-neutral-500 font-extrabold block">
                                                            TX-HASH: #A980F2-{tx.id.toString().slice(-4)}
                                                        </span>
                                                        <h4 className="text-base font-bold text-neutral-950 dark:text-neutral-100 mt-0.5">
                                                            {tx.category}
                                                        </h4>
                                                        <div className="flex items-center gap-2 mt-1.5">
                                                            <span className="text-xs text-neutral-400">{tx.date}</span>
                                                            <span className="w-1.5 h-1.5 rounded-full bg-neutral-300 dark:bg-neutral-800"></span>
                                                            <span className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider">
                                                                Secure Signature Verified
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="text-left sm:text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-neutral-100 dark:border-neutral-800/40 pt-2 sm:pt-0">
                                                        <div>
                                                            <span className="text-[9px] uppercase tracking-widest text-[#adadad] block">
                                                                Settled Amount
                                                            </span>
                                                            <div className="text-lg font-black italic text-neutral-950 dark:text-white mt-0.5">
                                                                ₹{tx.amount.toLocaleString("en-IN")}
                                                            </div>
                                                        </div>
                                                        <span
                                                            className={`inline-flex items-center gap-1 mt-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${tx.status === "Paid"
                                                                    ? "text-emerald-500 bg-emerald-500/10"
                                                                    : "text-amber-500 bg-amber-500/10"
                                                                }`}
                                                        >
                                                            {tx.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </section>
                        </div>

                        <div className="lg:col-span-4 space-y-8">
                            <section className="space-y-4">
                                <span className="text-[10px] uppercase tracking-[0.2em] font-black text-neutral-500 dark:text-neutral-400 block mb-1">
                                    Secure Gateway Controls
                                </span>

                                <div className="py-2">
                                    <h3 className="text-md font-black italic text-neutral-900 dark:text-white uppercase tracking-wider mb-4">
                                        1. Select Clearing Method
                                    </h3>

                                    <div className="divide-y divide-gray-100 dark:divide-neutral-900">
                                        {paymentMethods.map((method) => {
                                            const IconComponent = method.icon;
                                            const isSelected = selectedMethod === method.id;

                                            return (
                                                <button
                                                    key={method.id}
                                                    onClick={() => setSelectedMethod(method.id)}
                                                    className={`w-full py-4 text-left flex items-center justify-between transition-colors duration-200 group ${isSelected
                                                            ? "text-cyan-500 dark:text-cyan-400 font-bold"
                                                            : "text-neutral-700 dark:text-neutral-400 hover:text-black dark:hover:text-white"
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div
                                                            className={`w-8 h-8 flex items-center justify-start ${isSelected
                                                                    ? "text-cyan-500 dark:text-cyan-400"
                                                                    : "text-neutral-400"
                                                                }`}
                                                        >
                                                            <IconComponent className="w-5 h-5" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-sm font-bold leading-tight">
                                                                {method.label}
                                                            </h4>
                                                            <p className="text-[10px] uppercase tracking-wide mt-0.5 text-neutral-400 font-semibold">
                                                                {method.subtitle}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center">
                                                        {isSelected ? (
                                                            <span className="text-cyan-500 dark:text-cyan-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                                                                <LuCheck className="w-4 h-4 stroke-[2.5]" />
                                                                Selected
                                                            </span>
                                                        ) : (
                                                            <span className="text-[10px] text-neutral-400 group-hover:text-neutral-600 uppercase tracking-widest">
                                                                Select
                                                            </span>
                                                        )}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4">
                                <div className="py-2 relative overflow-hidden">
                                    <span className="text-[10px] tracking-[0.2em] font-black text-neutral-500 uppercase block mb-1">
                                        Terminal Payment Portal
                                    </span>
                                    <h3 className="text-xl font-black italic text-neutral-950 dark:text-white uppercase mb-6">
                                        2. Balance Dispatch
                                    </h3>

                                    <form onSubmit={handleInitiatePayment} className="space-y-6">
                                        <div className="py-4 border-b border-gray-200/80 dark:border-neutral-800/60">
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="text-neutral-400 uppercase tracking-widest font-semibold text-[9px]">
                                                    Awaiting Settlement
                                                </span>
                                                <span className="font-bold text-rose-500 text-[10px] uppercase tracking-wider">
                                                    Pending
                                                </span>
                                            </div>
                                            <div className="text-3xl font-black italic text-neutral-900 dark:text-white tracking-wide mt-1">
                                                ₹{stats.pending.toLocaleString("en-IN")}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-[10px] tracking-[0.2em] font-extrabold uppercase text-neutral-500 block mb-2">
                                                Settlement Volume (₹)
                                            </label>
                                            <div className="relative mt-2">
                                                <span className="absolute left-0 top-1/2 -translate-y-1/2 text-neutral-400 text-lg font-black italic">
                                                    ₹
                                                </span>
                                                <input
                                                    type="number"
                                                    value={paymentAmount}
                                                    onChange={(e) => setPaymentAmount(e.target.value)}
                                                    placeholder="Amount"
                                                    required
                                                    disabled={isProcessing || paymentSuccess}
                                                    className="w-full pl-6 pr-2 py-3 bg-transparent text-xl font-bold font-sans text-neutral-900 dark:text-white border-b border-gray-200 dark:border-neutral-800 focus:border-cyan-500 dark:focus:border-cyan-500 outline-none transition-all duration-200"
                                                />
                                            </div>

                                            <div className="flex gap-2 mt-4">
                                                <button
                                                    type="button"
                                                    onClick={() => handleSelectPreset(stats.pending)}
                                                    className="flex-1 py-1.5 border border-gray-200 dark:border-neutral-800 text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-150 dark:hover:bg-neutral-900/50 hover:border-black dark:hover:border-neutral-700 transition-all rounded-none"
                                                >
                                                    Full Pending
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleSelectPreset(15000)}
                                                    className="flex-1 py-1.5 border border-gray-200 dark:border-neutral-800 text-[10px] font-bold tracking-widest uppercase hover:bg-neutral-150 dark:hover:bg-neutral-900/50 hover:border-black dark:hover:border-neutral-700 transition-all rounded-none"
                                                >
                                                    Flat Qtr
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-2 text-xs pt-2 border-t border-gray-150 dark:border-neutral-900">
                                            <div className="flex justify-between">
                                                <span className="text-neutral-400">Clearing Method:</span>
                                                <span className="font-bold text-neutral-700 dark:text-neutral-200 tracking-wider">
                                                    {paymentMethods.find((m) => m.id === selectedMethod)?.label ||
                                                        selectedMethod}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-neutral-400">Crypto Signature:</span>
                                                <span className="font-mono text-cyan-500 font-bold">
                                                    SECURE_AEGIS-X5
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={
                                                isProcessing ||
                                                paymentSuccess ||
                                                showGateway ||
                                                parseFloat(paymentAmount) <= 0
                                            }
                                            className="w-full relative overflow-hidden py-4 bg-black dark:bg-white text-white dark:text-black font-black italic text-xs uppercase tracking-[0.1em] transition-all duration-200 hover:bg-neutral-800 dark:hover:bg-neutral-100 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-8"
                                        >
                                            <span className="relative z-10 flex items-center gap-2">
                                                {isProcessing ? (
                                                    <>
                                                        <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                                                        Syncing Ledgers...
                                                    </>
                                                ) : (
                                                    <>
                                                        Sync Transaction
                                                        <LuArrowRight className="w-5 h-5" />
                                                    </>
                                                )}
                                            </span>
                                        </button>
                                    </form>
                                </div>
                            </section>

                            <section className="pt-2">
                                <div className="pl-4 border-l-2 border-amber-500/40 py-1">
                                    <h4 className="flex items-center gap-2 text-xs font-black italic text-amber-500 tracking-wider uppercase mb-3 select-none">
                                        <LuInfo className="w-4 h-4 text-amber-500" />
                                        Regulatory Guidelines & Notices
                                    </h4>
                                    <ul className="space-y-2.5 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                                        <li className="flex items-start gap-2">
                                            <span className="w-1 h-1 rounded-full bg-amber-500/60 mt-1.5 flex-shrink-0"></span>
                                            <span>
                                                Late payment after due date may include additional charges.
                                                Please reconcile prior to 15 Aug.
                                            </span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="w-1 h-1 rounded-full bg-amber-500/60 mt-1.5 flex-shrink-0"></span>
                                            <span>
                                                Keep transaction receipt for verification. Blockchain
                                                confirmations and receipt signatures are final.
                                            </span>
                                        </li>
                                    </ul>
                                </div>
                            </section>
                        </div>
                    </div>

                    <footer className="mt-20 pt-8 border-t border-gray-200 dark:border-neutral-800/40 text-center text-[10px] tracking-wider uppercase font-semibold text-neutral-400">
                        <p>
                            © 2026 Neo-Academy Academic Ledger Network • Decentralized
                            Settlement Protocol • Verifiably Compliant
                        </p>
                    </footer>
                </div>

                <AnimatePresence>
                    {showGateway && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                        >
                            <motion.div
                                initial={{ scale: 0.95, y: 10 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.95, y: 10 }}
                                className="max-w-[400px] w-full bg-white dark:bg-[#111] rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-white/10"
                            >
                                <div className="p-6 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-500">
                                            <LuShieldCheck className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Secure Payment Gateway</h3>
                                            <p className="text-[10px] text-gray-500 dark:text-neutral-400 uppercase tracking-widest">Powered by Razorpay</p>
                                        </div>
                                    </div>
                                    <button type="button" onClick={() => setShowGateway(false)} disabled={isProcessing} className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                                        ✕
                                    </button>
                                </div>
                                
                                <div className="p-6">
                                    <div className="text-center mb-8">
                                        <p className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-neutral-400 mb-2">Paying Neo-Academy</p>
                                        <h2 className="text-4xl font-black italic text-gray-900 dark:text-white tracking-tighter">₹{parseFloat(paymentAmount).toLocaleString("en-IN")}</h2>
                                    </div>
                                    
                                    <div className="space-y-4 mb-8">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-neutral-400 font-medium">Method</span>
                                            <span className="font-bold text-gray-900 dark:text-white">{selectedMethod}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500 dark:text-neutral-400 font-medium">Email</span>
                                            <span className="font-bold text-gray-900 dark:text-white">{email || "student@neo-academy.edu"}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={processPayment}
                                        disabled={isProcessing}
                                        className="w-full py-4 bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-600 text-white font-black italic tracking-widest uppercase rounded-xl transition-colors flex items-center justify-center gap-2"
                                    >
                                        {isProcessing ? (
                                            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> Processing...</>
                                        ) : (
                                            `Pay ₹${parseFloat(paymentAmount).toLocaleString("en-IN")}`
                                        )}
                                    </button>
                                </div>
                                <div className="p-4 bg-gray-50 dark:bg-white/[0.02] text-center text-[10px] uppercase font-bold tracking-widest text-gray-400 dark:text-neutral-500 border-t border-gray-100 dark:border-white/5">
                                    Secured by 256-bit SSL Encryption
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {paymentSuccess && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
                        >
                            <motion.div
                                initial={{ scale: 0.9, y: 15 }}
                                animate={{ scale: 1, y: 0 }}
                                exit={{ scale: 0.9, y: 15 }}
                                className="max-w-md w-full bg-[#111111] border border-white/[0.06] rounded-[2.5rem] p-8 text-center text-white relative shadow-[0_0_50px_rgba(34,211,238,0.1)]"
                            >
                                <div className="absolute top-4 left-4 font-mono text-[9px] text-neutral-500">
                                    ID: SECURE_SYNC-OK
                                </div>
                                <div className="absolute top-4 right-4 font-mono text-[9px] text-neutral-500">
                                    SYS-NODE: VERIFY_G5
                                </div>

                                <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500 flex items-center justify-center mx-auto mb-6">
                                    <LuShieldCheck className="w-9 h-9" />
                                </div>

                                <h3 className="text-3xl font-black italic tracking-wide uppercase">
                                    Receipt Synced
                                </h3>
                                <p className="text-xs tracking-[0.2em] uppercase text-emerald-400 font-black mt-2">
                                    Hash validated & clearance signed
                                </p>

                                <div className="bg-white/[0.02] border border-white/[0.04] p-5 rounded-3xl mt-6 space-y-3 text-left">
                                    <div className="flex justify-between pb-2 border-b border-white/[0.04]">
                                        <span className="text-neutral-400 text-xs uppercase tracking-wider">
                                            Settled Sum:
                                        </span>
                                        <span className="font-bold text-white font-mono text-xs">
                                            ₹{parseFloat(paymentAmount).toLocaleString("en-IN")}
                                        </span>
                                    </div>
                                    <div className="flex justify-between pb-2 border-b border-white/[0.04]">
                                        <span className="text-neutral-400 text-xs uppercase tracking-wider">
                                            Payer ID:
                                        </span>
                                        <span className="font-bold text-neutral-200 text-xs">
                                            {email || "alex.mercer@neo-academy.edu"}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-neutral-400 text-xs uppercase tracking-wider">
                                            Dispatch Core:
                                        </span>
                                        <span className="font-bold text-cyan-400 text-xs font-mono">
                                            {selectedMethod}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-8 flex gap-3">
                                    <button
                                        onClick={handleResetSuccess}
                                        className="flex-1 py-4 rounded-[1.8rem] bg-white text-black font-black italic text-sm tracking-tight uppercase hover:bg-neutral-200 transition-colors cursor-pointer"
                                    >
                                        Confirm & Clearance
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
    );
}