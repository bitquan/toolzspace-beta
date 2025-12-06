"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/ui/header";
import { ArrowLeft, Eye, FileText } from "lucide-react";
import { marked } from "marked";

export default function MarkdownPreviewPage() {
  const [markdown, setMarkdown] = useState(`# Welcome to Markdown Preview

## Features

- **Bold text** and *italic text*
- [Links](https://example.com)
- \`Inline code\` and code blocks

### Code Example

\`\`\`javascript
function hello() {
  console.log("Hello, world!");
}
\`\`\`

### Lists

1. First item
2. Second item
3. Third item

- Unordered item
- Another item
  - Nested item

### Blockquotes

> This is a blockquote.
> It can span multiple lines.

### Tables

| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| Cell 1   | Cell 2   | Cell 3   |
| Cell 4   | Cell 5   | Cell 6   |

### Images

![Alt text](https://via.placeholder.com/400x200)

---

Try editing the markdown on the left to see the preview update in real-time!
`);
  const [html, setHtml] = useState("");

  useEffect(() => {
    const renderMarkdown = async () => {
      try {
        const rendered = await marked.parse(markdown);
        setHtml(rendered);
      } catch (error) {
        console.error("Error rendering markdown:", error);
        setHtml('<p style="color: red;">Error rendering markdown</p>');
      }
    };

    renderMarkdown();
  }, [markdown]);

  const loadExample = (example: string) => {
    const examples: Record<string, string> = {
      basic: `# Basic Markdown

This is a paragraph with **bold** and *italic* text.

## Headings

You can use up to 6 levels of headings.

### Level 3
#### Level 4
##### Level 5
###### Level 6`,
      list: `# Lists

## Ordered List
1. First item
2. Second item
3. Third item

## Unordered List
- Item A
- Item B
  - Nested item 1
  - Nested item 2
- Item C

## Task List
- [x] Completed task
- [ ] Incomplete task
- [ ] Another task`,
      code: `# Code Examples

## Inline Code
Use \`console.log()\` to print output.

## Code Blocks

\`\`\`javascript
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}
\`\`\`

\`\`\`python
def hello_world():
    print("Hello, World!")
\`\`\``,
      table: `# Table Example

| Feature | Supported | Notes |
|---------|-----------|-------|
| Headers | ✓ | H1-H6 |
| Lists | ✓ | Ordered & Unordered |
| Code | ✓ | Inline & Blocks |
| Tables | ✓ | Full support |
| Images | ✓ | PNG, JPG, GIF |
| Links | ✓ | Internal & External |`,
    };
    setMarkdown(examples[example] || "");
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Back Link */}
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to tools
        </Link>

        {/* Page Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-3">
            <Eye className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold">Markdown Preview</h1>
          </div>
          <p className="text-white/60 text-lg">
            Write and preview Markdown in real-time with full syntax support.
          </p>
        </div>

        {/* Examples */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => loadExample("basic")}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Basic Example
          </button>
          <button
            onClick={() => loadExample("list")}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Lists Example
          </button>
          <button
            onClick={() => loadExample("code")}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Code Example
          </button>
          <button
            onClick={() => loadExample("table")}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Table Example
          </button>
          <button
            onClick={() => setMarkdown("")}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-sm"
          >
            Clear
          </button>
        </div>

        {/* Editor & Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Editor */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
              <FileText className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-medium">Markdown Editor</span>
            </div>
            <textarea
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              placeholder="Enter markdown here..."
              className="w-full h-[600px] px-4 py-3 bg-transparent text-white placeholder-white/40 focus:outline-none resize-none font-mono text-sm"
            />
          </div>

          {/* Preview */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
              <Eye className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-medium">Preview</span>
            </div>
            <div
              className="h-[600px] px-4 py-3 overflow-auto prose prose-invert prose-purple max-w-none
                prose-headings:text-white prose-headings:font-bold
                prose-h1:text-3xl prose-h1:mb-4 prose-h1:mt-0
                prose-h2:text-2xl prose-h2:mb-3 prose-h2:mt-6
                prose-h3:text-xl prose-h3:mb-2 prose-h3:mt-4
                prose-p:text-white/80 prose-p:leading-relaxed
                prose-a:text-purple-400 prose-a:no-underline hover:prose-a:underline
                prose-strong:text-white prose-strong:font-bold
                prose-code:text-purple-300 prose-code:bg-white/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none
                prose-pre:bg-white/5 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-lg
                prose-blockquote:border-l-4 prose-blockquote:border-purple-500 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-white/60
                prose-ul:text-white/80 prose-ol:text-white/80
                prose-li:text-white/80 prose-li:marker:text-purple-400
                prose-table:text-white/80 prose-table:border-collapse
                prose-thead:border-b prose-thead:border-white/20
                prose-th:text-left prose-th:p-2 prose-th:font-semibold prose-th:text-white
                prose-td:p-2 prose-td:border-t prose-td:border-white/10
                prose-hr:border-white/10 prose-hr:my-8
                prose-img:rounded-lg prose-img:border prose-img:border-white/10"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 bg-white/5 border border-white/10 rounded-xl p-6 space-y-4 text-sm text-white/60">
          <h3 className="text-base font-semibold text-white/80">
            Supported Markdown Syntax
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <strong className="text-white/80">Text Formatting:</strong>
              <ul className="mt-2 space-y-1 list-disc list-inside">
                <li>**bold** or __bold__</li>
                <li>*italic* or _italic_</li>
                <li>~~strikethrough~~</li>
                <li>`inline code`</li>
              </ul>
            </div>
            <div>
              <strong className="text-white/80">Structure:</strong>
              <ul className="mt-2 space-y-1 list-disc list-inside">
                <li># Headings (H1-H6)</li>
                <li>- Lists (ordered & unordered)</li>
                <li>&gt; Blockquotes</li>
                <li>--- Horizontal rules</li>
              </ul>
            </div>
            <div>
              <strong className="text-white/80">Links & Media:</strong>
              <ul className="mt-2 space-y-1 list-disc list-inside">
                <li>[text](url) for links</li>
                <li>![alt](url) for images</li>
              </ul>
            </div>
            <div>
              <strong className="text-white/80">Advanced:</strong>
              <ul className="mt-2 space-y-1 list-disc list-inside">
                <li>```language for code blocks</li>
                <li>| tables | with | pipes |</li>
                <li>- [ ] Task lists</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
