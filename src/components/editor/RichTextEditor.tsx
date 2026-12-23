"use client";

import React, { useRef, useEffect, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Unlink,
  AlignLeft,
  AlignCenter,
  AlignRight,
  RotateCcw,
  RotateCw,
  Code,
  Image as ImageIcon,
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "내용을 입력하세요...",
  minHeight = "350px",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showHtml, setShowHtml] = useState(false);
  const [htmlSource, setHtmlSource] = useState("");
  const [selectedImg, setSelectedImg] = useState<HTMLImageElement | null>(null);
  const isUpdatingRef = useRef(false);

  useEffect(() => {
    if (!editorRef.current) return;
    if (isUpdatingRef.current) {
      isUpdatingRef.current = false;
      return;
    }
    const currentHtml = editorRef.current.innerHTML;
    let targetHtml = value || "";
    if (targetHtml && !/<[a-z][\s\S]*>/i.test(targetHtml)) {
      targetHtml = targetHtml.replace(/\n/g, "<br>");
    }
    if (currentHtml !== targetHtml) {
      editorRef.current.innerHTML = targetHtml;
      setHtmlSource(targetHtml);
    }
  }, [value]);

  const handleInput = () => {
    if (!editorRef.current) return;
    const newHtml = editorRef.current.innerHTML;
    isUpdatingRef.current = true;
    setHtmlSource(newHtml);
    onChange(newHtml);
  };

  const exec = (command: string, value: string | undefined = undefined) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    handleInput();
  };

  const handleAddLink = () => {
    const selection = window.getSelection();
    const selectedText = selection?.toString();
    const url = prompt("링크 주소(URL)를 입력하세요:", "https://");
    if (!url || url === "https://") return;

    if (!selectedText) {
      const text = prompt("표시할 링크 텍스트를 입력하세요:", url);
      if (text) {
        exec(
          "insertHTML",
          `<a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #2563eb; text-decoration: underline;">${text}</a>`
        );
      }
    } else {
      exec("createLink", url);
    }
  };

  const imageFileInputRef = React.useRef<HTMLInputElement>(null);

  const handleAddImage = () => {
    imageFileInputRef.current?.click();
  };

  const insertImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1000;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        exec(
          "insertHTML",
          `<p><img src="${dataUrl}" alt="본문 이미지" style="max-width: 100%; height: auto; border-radius: 8px; margin: 12px 0;" /></p>`
        );
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    insertImageFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length === 0) return;
    e.preventDefault();
    editorRef.current?.focus();
    const doc = document as Document & { caretRangeFromPoint?: (x: number, y: number) => Range | null };
    if (doc.caretRangeFromPoint) {
      const range = doc.caretRangeFromPoint(e.clientX, e.clientY);
      if (range) {
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
    imageFiles.forEach((f) => insertImageFile(f));
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith("image/")) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          insertImageFile(file);
        }
      }
    }
  };

  const handleFontSize = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const size = e.target.value;
    if (!size) return;
    if (size.startsWith("h")) {
      exec("formatBlock", size);
    } else if (size === "p") {
      exec("formatBlock", "p");
    }
    e.target.value = "";
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    exec("foreColor", e.target.value);
  };

  const toggleSourceView = () => {
    if (showHtml) {
      if (editorRef.current) {
        editorRef.current.innerHTML = htmlSource;
      }
      onChange(htmlSource);
      setShowHtml(false);
    } else {
      if (editorRef.current) {
        setHtmlSource(editorRef.current.innerHTML);
      }
      setShowHtml(true);
    }
  };

  const handleMoveSelectedImg = (dir: "up" | "down") => {
    if (!selectedImg || !editorRef.current) return;
    const pBlock = selectedImg.closest("p");
      const block: Node = pBlock && editorRef.current.contains(pBlock) ? pBlock : selectedImg;
      if (dir === "up" && block.previousSibling) {
        block.parentNode?.insertBefore(block, block.previousSibling);
        handleInput();
      } else if (dir === "down" && block.nextSibling) {
        block.parentNode?.insertBefore(block.nextSibling, block);
        handleInput();
      }
    };

    const handleDeleteSelectedImg = () => {
      if (!selectedImg || !editorRef.current) return;
      const block = selectedImg.closest("p");
      if (block && block !== editorRef.current && block.textContent?.trim() === "") {
        block.remove();
      } else {
        selectedImg.remove();
      }
      setSelectedImg(null);
      handleInput();
    };

    return (
      <div className="border border-gray-300 rounded-xl bg-white overflow-hidden shadow-sm focus-within:border-[#00387f] transition-colors">
        {/* 툴바 상단 영역 */}
        <div className="flex flex-wrap items-center gap-1 p-2 bg-[#f8fafc] border-b border-gray-200 text-gray-700 select-none">
          <button
            type="button"
            onClick={() => exec("undo")}
            title="실행 취소 (Ctrl+Z)"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            onClick={() => exec("redo")}
            title="다시 실행 (Ctrl+Y)"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <RotateCw size={15} />
          </button>

          <div className="w-[1px] h-5 bg-gray-300 mx-1" />

          <select
            onChange={handleFontSize}
            defaultValue=""
            className="h-7 text-xs px-2 border border-gray-300 rounded bg-white hover:border-gray-400 cursor-pointer text-gray-700 focus:outline-none"
          >
            <option value="" disabled>
              스타일/크기
            </option>
            <option value="p">본문 기본 (일반)</option>
            <option value="h1">대제목 (H1)</option>
            <option value="h2">중제목 (H2)</option>
            <option value="h3">소제목 (H3)</option>
          </select>

          <div className="w-[1px] h-5 bg-gray-300 mx-1" />

          <button
            type="button"
            onClick={() => exec("bold")}
            title="굵게 (Ctrl+B)"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-700 font-bold cursor-pointer"
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            onClick={() => exec("italic")}
            title="기울임 (Ctrl+I)"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-700 italic cursor-pointer"
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            onClick={() => exec("underline")}
            title="밑줄 (Ctrl+U)"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-700 underline cursor-pointer"
          >
            <Underline size={15} />
          </button>
          <button
            type="button"
            onClick={() => exec("strikeThrough")}
            title="취소선"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-700 line-through cursor-pointer"
          >
            <Strikethrough size={15} />
          </button>

          <label
            title="글자 색상"
            className="flex items-center gap-1 px-1.5 py-1 hover:bg-gray-200 rounded cursor-pointer text-xs"
          >
            <span className="font-bold underline text-blue-600">A</span>
            <input
              type="color"
              onChange={handleColorChange}
              defaultValue="#000000"
              className="w-4 h-4 p-0 border-0 cursor-pointer bg-transparent"
            />
          </label>

          <div className="w-[1px] h-5 bg-gray-300 mx-1" />

          <button
            type="button"
            onClick={() => exec("justifyLeft")}
            title="왼쪽 정렬"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <AlignLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => exec("justifyCenter")}
            title="가운데 정렬"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <AlignCenter size={15} />
          </button>
          <button
            type="button"
            onClick={() => exec("justifyRight")}
            title="오른쪽 정렬"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <AlignRight size={15} />
          </button>

          <div className="w-[1px] h-5 bg-gray-300 mx-1" />

          <button
            type="button"
            onClick={() => exec("insertUnorderedList")}
            title="글머리 기호 (목록)"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            onClick={() => exec("insertOrderedList")}
            title="번호 매기기"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <ListOrdered size={15} />
          </button>
          <button
            type="button"
            onClick={() => exec("formatBlock", "blockquote")}
            title="인용구 상자"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <Quote size={15} />
          </button>

          <div className="w-[1px] h-5 bg-gray-300 mx-1" />

          <button
            type="button"
            onClick={handleAddLink}
            title="링크 삽입 (URL)"
            className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-[#00387f] rounded-lg text-xs font-bold cursor-pointer border border-blue-200"
          >
            <LinkIcon size={14} />
            <span>링크</span>
          </button>
          <button
            type="button"
            onClick={() => exec("unlink")}
            title="링크 제거"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <Unlink size={15} />
          </button>
          <input
            ref={imageFileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleAddImage}
            title="본문 사진 삽입 (PC에서 선택)"
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 cursor-pointer"
          >
            <ImageIcon size={15} />
          </button>

          <div className="flex-1" />

          <button
            type="button"
            onClick={toggleSourceView}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg font-medium cursor-pointer transition-colors ${showHtml
                ? "bg-gray-800 text-white"
                : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            title="HTML 소스 직접 편집"
          >
            <Code size={13} />
            <span>{showHtml ? "에디터 보기" : "HTML 소스"}</span>
          </button>
        </div>

        {selectedImg && !showHtml && (
          <div className="flex items-center justify-between px-3 py-1.5 bg-blue-50 border-b border-blue-200 text-xs">
            <span className="font-bold text-blue-800">선택된 이미지 관리</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleMoveSelectedImg("up")}
                className="px-2 py-1 bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 rounded font-bold cursor-pointer"
              >
                ↑ 위로
              </button>
              <button
                type="button"
                onClick={() => handleMoveSelectedImg("down")}
                className="px-2 py-1 bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 rounded font-bold cursor-pointer"
              >
                ↓ 아래로
              </button>
              <button
                type="button"
                onClick={handleDeleteSelectedImg}
                className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded font-bold cursor-pointer"
              >
                이미지 삭제
              </button>
            </div>
          </div>
        )}

        {showHtml ? (
          <textarea
            value={htmlSource}
            onChange={(e) => {
              setHtmlSource(e.target.value);
              onChange(e.target.value);
            }}
            className="w-full p-4 font-mono text-xs text-gray-800 bg-gray-50 border-0 focus:outline-none resize-y leading-relaxed"
            style={{ minHeight }}
          />
        ) : (
          <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            onBlur={handleInput}
            onClick={(e) => {
              if (e.target instanceof HTMLImageElement) {
                setSelectedImg(e.target);
              } else {
                setSelectedImg(null);
              }
            }}
            onDragOver={(e) => {
              if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
            }}
            onDrop={handleDrop}
            onPaste={handlePaste}
            style={{ minHeight }}
            data-placeholder={placeholder}
            className="w-full p-4 text-sm leading-relaxed text-gray-900 bg-white focus:outline-none overflow-y-auto cursor-text
            [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-3
            [&_h2]:text-xl [&_h2]:font-bold [&_h2]:my-2.5
            [&_h3]:text-lg [&_h3]:font-bold [&_h3]:my-2
            [&_p]:my-2
            [&_blockquote]:border-l-4 [&_blockquote]:border-blue-500 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-gray-600 [&_blockquote]:my-3
            [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2
            [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2
            [&_a]:text-blue-600 [&_a]:underline [&_a]:font-medium
            empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400 empty:before:pointer-events-none"
          />
        )}
      </div>
    );
  }

