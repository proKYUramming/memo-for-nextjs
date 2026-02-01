"use client";
import { useState, useEffect } from "react";
import "./global.css";

export default function MemoApp() {
  const [memos, setMemos] = useState([]);
  const [currentMemoId, setCurrentMemoId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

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
              </div>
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
