import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getCategoryById, ToolDefinition } from '../data/tools';
import { ToolIcon } from './ToolIcon';

interface ToolCardProps {
  tool: ToolDefinition;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool }) => {
  const category = getCategoryById(tool.category);

  return (
    <Link
      to={tool.path}
      className="group flex flex-col justify-between rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#151E33] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7C3AED]/60 dark:hover:border-[#22D3EE]/50 hover:shadow-lg hover:shadow-[#7C3AED]/5 dark:hover:shadow-black/30"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#7C3AED]/15 via-[#2563EB]/15 to-[#22D3EE]/15 dark:from-[#7C3AED]/25 dark:via-[#2563EB]/20 dark:to-[#22D3EE]/20 border border-[#7C3AED]/20 dark:border-[#7C3AED]/30 flex items-center justify-center text-[#7C3AED] dark:text-[#22D3EE] transition-transform duration-200 group-hover:scale-105">
            <ToolIcon name={tool.icon} className="w-5 h-5" />
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-[#A5B4CC]/80">
            {category.shortName}
          </span>
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-[#F8FAFC] group-hover:text-[#7C3AED] dark:group-hover:text-[#22D3EE] transition-colors">
          {tool.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A5B4CC] line-clamp-2">
          {tool.shortDescription}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-[#7C3AED] dark:text-[#22D3EE]">
        <span>Open Tool</span>
        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
      </div>
    </Link>
  );
};
