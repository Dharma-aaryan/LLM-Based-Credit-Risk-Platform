// components/chat/QuerySuggestions.tsx
import React from "react";
import { Sparkles, TrendingDown, Users, AlertTriangle } from "lucide-react";
import { QUERY_SUGGESTIONS } from "../../utils/constants";

interface QuerySuggestionsProps {
  onSuggestionClick: (suggestion: string) => void;
}

const QuerySuggestions: React.FC<QuerySuggestionsProps> = ({
  onSuggestionClick,
}) => {
  const getIcon = (category: string) => {
    switch (category) {
      case "risk":
        return <AlertTriangle className="w-4 h-4" />;
      case "portfolio":
        return <Sparkles className="w-4 h-4" />;
      case "trends":
        return <TrendingDown className="w-4 h-4" />;
      case "customer":
        return <Users className="w-4 h-4" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  return (
    <div>
      <h4 className="text-sm font-medium text-slate-700 mb-3">
        Suggested Questions
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {QUERY_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion.id}
            onClick={() => onSuggestionClick(suggestion.text)}
            className="flex items-start space-x-3 p-3 text-left bg-white border border-slate-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all group"
          >
            <div className="text-slate-400 group-hover:text-blue-600 transition-colors">
              {getIcon(suggestion.category)}
            </div>
            <span className="text-sm text-slate-700 group-hover:text-blue-700">
              {suggestion.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuerySuggestions;
