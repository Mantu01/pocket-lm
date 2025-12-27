import { FC, useState, useCallback, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
//@ts-expect-error: unknown
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
//@ts-expect-error: unknown
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Clipboard, ClipboardCheck, Expand, Shrink, Code2 } from "lucide-react";
import "katex/dist/katex.min.css";

interface MarkdownPreviewProps {
  markdown: string;
  className?: string;
  enableMath?: boolean;
  enableRawHtml?: boolean;
  maxWidth?: string;
}

const MarkdownPreview: FC<MarkdownPreviewProps> = ({ 
  markdown, 
  className = "",
  enableMath = true,
  enableRawHtml = true,
  maxWidth = "full"
}) => {
  const [copied, setCopied] = useState<string | null>(null);
  const [expandedBlocks, setExpandedBlocks] = useState<Set<string>>(new Set());

  const handleCopy = useCallback((text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    }).catch(() => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  }, []);

  const toggleExpand = useCallback((key: string) => {
    setExpandedBlocks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  }, []);

  const remarkPlugins = useMemo(() => {
    const plugins= [remarkGfm];
    //@ts-expect-error: unknown
    if (enableMath) plugins.push(remarkMath);
    return plugins;
  }, [enableMath]);

  const rehypePlugins = useMemo(() => {
    const plugins = [];
    if (enableMath) plugins.push(rehypeKatex);
    if (enableRawHtml) plugins.push(rehypeRaw);
    return plugins;
  }, [enableMath, enableRawHtml]);

  return (
    <div className={`text-base leading-relaxed overflow-hidden ${maxWidth === 'full' ? 'w-full' : `max-w-${maxWidth}`} ${className}`}>
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={{
          h1: ({ children }) => (
            <h1 className="text-3xl font-bold mt-8 mb-6 text-black break-words">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-2xl font-semibold mt-6 mb-4 text-black break-words">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xl font-semibold mt-5 mb-3 text-black break-words">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-lg font-medium mt-4 mb-2 text-black break-words">
              {children}
            </h4>
          ),
          h5: ({ children }) => (
            <h5 className="text-base font-medium mt-3 mb-2 text-black break-words">
              {children}
            </h5>
          ),
          h6: ({ children }) => (
            <h6 className="text-sm font-medium mt-2 mb-1 text-black break-words">
              {children}
            </h6>
          ),
          p: ({ children }) => (
            <p className="mb-4 text-gray-700 break-words whitespace-pre-wrap leading-7">
              {children}
            </p>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-gray-300 pl-6 pr-4 py-4 italic text-gray-600 my-6 bg-gray-50 rounded-r-lg break-words">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-black hover:text-gray-700 hover:underline break-all font-medium"
            >
              {children}
            </a>
          ),
          code: ({ className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || "");
            const codeString = String(children).replace(/\n$/, "");
            const key = `${match ? match[1] : "text"}-${codeString.substring(0, 20).replace(/\s/g, '')}`;
            const isExpanded = expandedBlocks.has(key);
            const isLongCode = codeString.split('\n').length > 12 || codeString.length > 400;

            return match ? (
              <div className="relative my-6 rounded-lg overflow-hidden border border-gray-300 bg-white">
                <div className="relative">
                  <div className="flex items-center justify-between bg-gray-50 px-5 py-3 border-b border-gray-300">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                        <Code2 className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-sm font-semibold text-black capitalize tracking-wide">
                        {match[1]}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {isLongCode && (
                        <button
                          onClick={() => toggleExpand(key)}
                          className="p-2 rounded-lg bg-white hover:bg-gray-100 text-gray-600 hover:text-black transition-colors duration-200 border border-gray-300 hover:border-gray-400"
                          aria-label={isExpanded ? "Collapse code" : "Expand code"}
                        >
                          {isExpanded ? (
                            <Shrink className="w-4 h-4" />
                          ) : (
                            <Expand className="w-4 h-4" />
                          )}
                        </button>
                      )}
                      <button
                        onClick={() => handleCopy(codeString, key)}
                        className="p-2 rounded-lg bg-white hover:bg-gray-100 text-gray-600 hover:text-black transition-colors duration-200 border border-gray-300 hover:border-gray-400"
                        aria-label="Copy code"
                      >
                        {copied === key ? (
                          <ClipboardCheck className="text-black w-4 h-4" />
                        ) : (
                          <Clipboard className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className={`${isLongCode && !isExpanded ? 'max-h-80 overflow-y-auto' : ''}`}>
                    <SyntaxHighlighter
                      style={oneDark}
                      language={match[1]}
                      PreTag="div"
                      {...props}
                      className={`text-sm leading-relaxed ${!isExpanded ? 'overflow-x-auto' : ''}`}
                      wrapLines={true}
                      wrapLongLines={true}
                      showLineNumbers={codeString.split('\n').length > 3}
                      showInlineLineNumbers={false}
                      lineNumberStyle={{ 
                        minWidth: '3em',
                        paddingRight: '1em',
                        color: '#6B7280',
                        borderRight: '1px solid #D1D5DB',
                        marginRight: '1em'
                      }}
                    >
                      {codeString}
                    </SyntaxHighlighter>
                  </div>
                  {isLongCode && !isExpanded && (
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white via-white/80 to-transparent flex items-end justify-center pb-3">
                      <button
                        onClick={() => toggleExpand(key)}
                        className="text-xs bg-black hover:bg-gray-900 px-4 py-2 rounded-lg text-white transition-colors duration-200 flex items-center gap-2 font-medium"
                      >
                        <Expand className="w-3 h-3" />
                        Show more
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <code className="bg-gray-100 px-2 py-1 rounded-md text-black text-sm break-words whitespace-pre-wrap font-mono border border-gray-300">
                {children}
              </code>
            );
          },
          table: ({ children }) => (
            <div className="overflow-x-auto my-6 rounded-lg border border-gray-300">
              <table className="min-w-full border-collapse bg-white">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-gray-50">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-gray-300 px-6 py-4 text-left font-semibold text-black break-words uppercase text-xs tracking-wider">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-gray-300 px-6 py-4 text-gray-700 break-words">
              {children}
            </td>
          ),
          ul: ({ children }) => (
            <ul className="list-disc space-y-2 my-5 text-gray-700 break-words pl-6">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2 my-5 text-gray-700 break-words pl-6">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="break-words whitespace-normal leading-7">
              {children}
            </li>
          ),
          hr: () => (
            <hr className="my-8 border-t border-gray-300" />
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-black">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-gray-700">
              {children}
            </em>
          ),
          del: ({ children }) => (
            <del className="line-through text-gray-500">
              {children}
            </del>
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownPreview;