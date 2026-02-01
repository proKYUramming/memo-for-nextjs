"use client";
import { useState, useEffect } from "react";
import OpenAI from "openai";
import "./global.css";

export default function MemoApp() {
  const [memos, setMemos] = useState([]);
  const [currentMemoId, setCurrentMemoId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("memos");
    if (saved) {
      const loadedMemos = JSON.parse(saved);
      setMemos(loadedMemos);
      if (loadedMemos.length > 0) {
        setCurrentMemoId(loadedMemos[0].id);
        setTitle(loadedMemos[0].title);
        setContent(loadedMemos[0].content);
      }
    }
  }, []);

  useEffect(() => {
    if (memos.length > 0) {
      localStorage.setItem("memos", JSON.stringify(memos));
    }
  }, [memos]);

  const createNewMemo = () => {
    const newMemo = {
      id: Date.now(),
      title: "새 메모",
      content: "",
      createdAt: new Date().toISOString(),
    };
    setMemos([newMemo, ...memos]);
    setCurrentMemoId(newMemo.id);
    setTitle(newMemo.title);
    setContent(newMemo.content);
  };

  const saveMemo = () => {
    if (!currentMemoId) return;

    setMemos(
      memos.map((memo) =>
        memo.id === currentMemoId
          ? { ...memo, title, content, updatedAt: new Date().toISOString() }
          : memo,
      ),
    );
    alert("저장되었습니다!");
  };

  const deleteMemo = () => {
    if (!currentMemoId) return;

    if (confirm("정말 삭제하시겠습니까?")) {
      const newMemos = memos.filter((memo) => memo.id !== currentMemoId);
      setMemos(newMemos);

      if (newMemos.length > 0) {
        setCurrentMemoId(newMemos[0].id);
        setTitle(newMemos[0].title);
        setContent(newMemos[0].content);
      } else {
        setCurrentMemoId(null);
        setTitle("");
        setContent("");
      }
    }
  };

  const selectMemo = (memo) => {
    setCurrentMemoId(memo.id);
    setTitle(memo.title);
    setContent(memo.content);
  };

  const summarizeWithAI = async () => {
    if (!content) {
      alert("메모 내용을 입력해주세요!");
      return;
    }

    if (content.length < 50) {
      alert("요약하기에는 너무 짧은 메모입니다! (최소 50자)");
      return;
    }

    setIsLoading(true);
    setSummary("");

    try {
      const openai = new OpenAI({
        apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
        dangerouslyAllowBrowser: true,
      });

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "system",
            content:
              "당신은 메모를 간결하게 요약하는 AI입니다. 핵심 내용만 2-3문장으로 요약해주세요.",
          },
          {
            role: "user",
            content: `다음 메모를 요약해주세요:\n\n${content}`,
          },
        ],
        max_tokens: 200,
        temperature: 0.7,
      });

      const aiSummary = response.choices[0].message.content;
      setSummary(aiSummary);
    } catch (error) {
      console.error("AI 요약 오류:", error);
      alert("요약에 실패했습니다. API 키를 확인해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredMemos = memos.filter(
    (memo) =>
      memo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      memo.content.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <>
      <div className="nav">
        <h1>내 메모장</h1>
        <div className="nav-buttons">
          <input
            type="text"
            className="search-input"
            placeholder="검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn-primary" onClick={createNewMemo}>
            + 새 메모
          </button>
        </div>
      </div>

      <div className="main-container">
        <div className="sidebar">
          {filteredMemos.length === 0 ? (
            <div
              style={{ padding: "20px", textAlign: "center", color: "#999" }}
            >
              {searchTerm ? "검색 결과가 없습니다" : "메모가 없습니다"}
            </div>
          ) : (
            filteredMemos.map((memo) => (
              <div
                key={memo.id}
                className={`memo-item ${memo.id === currentMemoId ? "active" : ""}`}
                onClick={() => selectMemo(memo)}
              >
                <div className="memo-title">{memo.title || "제목 없음"}</div>
                <div className="memo-preview">
                  {memo.content || "내용 없음"}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="editor-container">
          {currentMemoId ? (
            <>
              <input
                type="text"
                placeholder="제목을 입력하세요..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                placeholder="내용을 입력하세요..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <div className="editor-buttons">
                <button className="btn-primary" onClick={saveMemo}>
                  저장
                </button>
                <button className="btn-danger" onClick={deleteMemo}>
                  삭제
                </button>
                <button
                  className="btn-ai"
                  onClick={summarizeWithAI}
                  disabled={isLoading}
                >
                  {isLoading ? "요약 중..." : "AI 요약"}
                </button>
              </div>

              {summary && (
                <div className="ai-summary">
                  <h3>AI 요약</h3>
                  <p>{summary}</p>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <h2>메모가 없음;; 메모를 만들어보셈~</h2>
              <p>새 메모 버튼 눌러보셈~</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
