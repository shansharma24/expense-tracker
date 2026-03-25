import { type Insight } from "@/store/local-store";
import { Lightbulb, AlertTriangle, TrendingUp, Info } from "lucide-react";
import { motion } from "framer-motion";

const TYPE_CONFIG = {
  warning: { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20" },
  positive: { icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10", border: "border-green-500/20" },
  alert: { icon: AlertTriangle, color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/20" },
  neutral: { icon: Info, color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20" },
};

export function InsightCard({ insight, delay = 0 }: { insight: Insight, delay?: number }) {
  const config = TYPE_CONFIG[insight.type] || TYPE_CONFIG.neutral;
  const Icon = config.icon;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={`relative overflow-hidden p-5 rounded-2xl bg-card border ${config.border} shadow-sm group hover:shadow-md transition-all`}
    >
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full ${config.bg} opacity-50 -z-10 group-hover:scale-110 transition-transform`} />
      
      <div className="flex items-start gap-4">
        <div className={`mt-0.5 p-2 rounded-xl ${config.bg}`}>
          <Icon className={`w-5 h-5 ${config.color}`} />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-foreground capitalize">{insight.type} Insight</h4>
            {insight.category && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                {insight.category}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {insight.message}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
