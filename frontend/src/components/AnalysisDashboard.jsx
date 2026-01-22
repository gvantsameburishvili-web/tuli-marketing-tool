import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Activity,
    AlertTriangle,
    CheckCircle,
    TrendingUp,
    Zap,
    ChevronDown,
    ChevronUp,
    Target,
    Lightbulb,
    ArrowRight
} from 'lucide-react';

const AnalysisDashboard = ({ analysisData, isLoading }) => {
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-white">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 180, 360],
                    }}
                    transition={{
                        duration: 2,
                        ease: "easeInOut",
                        times: [0, 0.5, 1],
                        repeat: Infinity,
                    }}
                    className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full mb-4"
                />
                <p className="text-gray-400 font-medium animate-pulse">Analyzing marketing data...</p>
            </div>
        );
    }

    if (!analysisData) {
        return null;
    }

    return (
        <div className="space-y-6 w-full max-w-4xl mx-auto p-6">
            <ExecutiveSummary summary={analysisData.executiveSummary} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ActionQueue queue={analysisData.actionQueue} />
                <GrowthBlueprint blueprint={analysisData.growthBlueprint} />
            </div>

            <StrategicReframing reframing={analysisData.strategicReframing} />
        </div>
    );
};

const Card = ({ children, className = "" }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden ${className}`}
    >
        {children}
    </motion.div>
);

const SectionHeader = ({ icon: Icon, title, children }) => (
    <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/5">
        <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
                <Icon className="w-5 h-5 text-indigo-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
        {children}
    </div>
);

const ExecutiveSummary = ({ summary }) => {
    const getHealthColor = (score) => {
        if (score >= 80) return "text-green-400 bg-green-500/10 border-green-500/20";
        if (score >= 60) return "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
        return "text-red-400 bg-red-500/10 border-red-500/20";
    };

    return (
        <Card className="w-full">
            <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-2">Executive Summary</h2>
                        <p className="text-gray-400">High-level overview of campaign performance</p>
                    </div>
                    {summary.healthScore && (
                        <div className={`px-4 py-2 rounded-full border ${getHealthColor(summary.healthScore)} flex items-center gap-2`}>
                            <Activity className="w-4 h-4" />
                            <span className="font-bold">{summary.healthScore}/100 Health</span>
                        </div>
                    )}
                </div>

                <div className="prose prose-invert max-w-none">
                    <p className="text-gray-300 leading-relaxed text-lg">{summary.overview}</p>
                </div>

                {summary.keyMetrics && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                        {summary.keyMetrics.map((metric, idx) => (
                            <div key={idx} className="p-4 bg-white/5 rounded-xl border border-white/5">
                                <p className="text-sm text-gray-500 mb-1">{metric.label}</p>
                                <p className="text-xl font-bold text-white">{metric.value}</p>
                                <p className={`text-xs mt-1 ${metric.trend > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                    {metric.trend > 0 ? '+' : ''}{metric.trend}%
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Card>
    );
};

const ActionQueue = ({ queue }) => {
    const [isOpen, setIsOpen] = useState(true);

    const getPriorityStyles = (type) => {
        switch (type.toUpperCase()) {
            case 'KILL': return { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: AlertTriangle };
            case 'FIX': return { color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: Zap };
            case 'SCALE': return { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: TrendingUp };
            default: return { color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20', icon: CheckCircle };
        }
    };

    return (
        <Card className="h-full">
            <div
                className="cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
            >
                <SectionHeader icon={Target} title="Action Queue">
                    {isOpen ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
                </SectionHeader>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-4 space-y-3">
                            {queue.map((action, idx) => {
                                const style = getPriorityStyles(action.type);
                                const Icon = style.icon;

                                return (
                                    <motion.div
                                        key={idx}
                                        initial={{ x: -20, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className={`flex items-start gap-3 p-3 rounded-xl border ${style.border} ${style.bg}`}
                                    >
                                        <div className={`p-2 rounded-lg bg-black/20 ${style.color}`}>
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full bg-black/20 ${style.color}`}>
                                                    {action.type}
                                                </span>
                                                <h4 className="text-sm font-semibold text-white">{action.title}</h4>
                                            </div>
                                            <p className="text-xs text-gray-400 leading-relaxed">{action.description}</p>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Card>
    );
};

const GrowthBlueprint = ({ blueprint }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <Card className="h-full">
            <div
                className="cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
            >
                <SectionHeader icon={TrendingUp} title="Growth Blueprint">
                    {isOpen ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
                </SectionHeader>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-4">
                            <div className="relative border-l-2 border-indigo-500/30 ml-3 space-y-6 py-2">
                                {blueprint.map((step, idx) => (
                                    <div key={idx} className="relative pl-6">
                                        <span className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-gray-900 border-2 border-indigo-500" />
                                        <h4 className="text-sm font-semibold text-white mb-1">{step.phase}</h4>
                                        <p className="text-xs text-gray-400 mb-2">{step.timeline}</p>
                                        <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                                            <p className="text-sm text-gray-300">{step.strategy}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Card>
    );
};

const StrategicReframing = ({ reframing }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <Card>
            <div
                className="cursor-pointer"
                onClick={() => setIsOpen(!isOpen)}
            >
                <SectionHeader icon={Lightbulb} title="Strategic Reframing">
                    {isOpen ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
                </SectionHeader>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-6">
                            <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-xl p-6 border border-white/10">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-white/10 rounded-xl">
                                        <Lightbulb className="w-6 h-6 text-yellow-300" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white mb-2">The Big Shift</h3>
                                        <p className="text-gray-300 leading-relaxed mb-4">{reframing.vision}</p>

                                        <div className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer group">
                                            <span className="font-semibold text-sm">View Implementation Details</span>
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Card>
    );
};

export default AnalysisDashboard;
