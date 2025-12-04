"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import ThemeSwitcher from "@/components/ThemeSwitcher";

export default function LoginPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setMessage("");

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      setIsLoading(false);
      return;
    }

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (error) {
          setError(error.message);
          return;
        }

        router.push("/todos");
        router.refresh();
      } else {
        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
        });

        if (error) {
          setError(error.message);
          return;
        }

        setMessage("확인 이메일을 보냈습니다. 이메일을 확인해주세요.");
      }
    } catch {
      setError(isLogin ? "로그인에 실패했습니다." : "회원가입에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "var(--background)" }}
    >
      {/* 배경 도트 패턴 */}
      <div
        className="fixed inset-0 opacity-10"
        style={{
          backgroundImage: `radial-gradient(var(--primary) 1px, transparent 1px)`,
          backgroundSize: "20px 20px",
        }}
      />

      {/* 테마 스위처 - 우상단 */}
      <div className="fixed top-4 right-4 z-50">
        <ThemeSwitcher />
      </div>

      <div className="relative w-full max-w-md">
        {/* 타이틀 */}
        <div className="text-center mb-8">
          <h1
            className="text-4xl font-bold pixel-text mb-2"
            style={{ color: "var(--primary)" }}
          >
            TODO QUEST
          </h1>
          <p style={{ color: "var(--muted-foreground)" }} className="text-sm">
            ▶ {isLogin ? "모험을 계속하기" : "새로운 모험 시작"} ◀
          </p>
        </div>

        {/* 로그인 카드 */}
        <div className="pixel-card p-6">
          <div
            className="border-b-2 pb-4 mb-6"
            style={{ borderColor: "var(--border)" }}
          >
            <h2
              className="text-xl font-bold text-center"
              style={{ color: "var(--foreground)" }}
            >
              ═══ {isLogin ? "로그인" : "회원가입"} ═══
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                className="block text-sm font-bold"
                style={{ color: "var(--primary)" }}
              >
                ▸ 이메일
              </label>
              <input
                name="email"
                type="email"
                placeholder="hero@quest.com"
                value={formData.email}
                onChange={handleChange}
                required
                className="pixel-input w-full px-4 py-3 focus:outline-none"
                style={{ color: "var(--foreground)" }}
              />
            </div>

            <div className="space-y-2">
              <label
                className="block text-sm font-bold"
                style={{ color: "var(--primary)" }}
              >
                ▸ 비밀번호
              </label>
              <input
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
                className="pixel-input w-full px-4 py-3 focus:outline-none"
                style={{ color: "var(--foreground)" }}
              />
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <label
                  className="block text-sm font-bold"
                  style={{ color: "var(--primary)" }}
                >
                  ▸ 비밀번호 확인
                </label>
                <input
                  name="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={6}
                  className="pixel-input w-full px-4 py-3 focus:outline-none"
                  style={{ color: "var(--foreground)" }}
                />
              </div>
            )}

            {error && (
              <div
                className="border-2 p-3 text-center"
                style={{
                  background: "rgba(255,107,107,0.1)",
                  borderColor: "var(--destructive)",
                }}
              >
                <p style={{ color: "var(--destructive)" }} className="text-sm">
                  ⚠ {error}
                </p>
              </div>
            )}

            {message && (
              <div
                className="border-2 p-3 text-center"
                style={{
                  background: "rgba(74,222,128,0.1)",
                  borderColor: "var(--success)",
                }}
              >
                <p style={{ color: "var(--success)" }} className="text-sm">
                  ✓ {message}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="pixel-btn w-full py-3 font-bold disabled:opacity-50"
            >
              {isLoading ? (
                <span className="blink">처리 중...</span>
              ) : isLogin ? (
                "▶ START GAME"
              ) : (
                "▶ CREATE CHARACTER"
              )}
            </button>
          </form>

          <div
            className="mt-6 pt-4 border-t-2 text-center"
            style={{ borderColor: "var(--border)" }}
          >
            <p style={{ color: "var(--muted-foreground)" }} className="text-sm">
              {isLogin ? "계정이 없으신가요?" : "이미 계정이 있으신가요?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError("");
                  setMessage("");
                }}
                className="font-bold hover:opacity-80"
                style={{ color: "var(--primary)" }}
              >
                [{isLogin ? "회원가입" : "로그인"}]
              </button>
            </p>
          </div>
        </div>

        {/* 하단 장식 */}
        <div
          className="text-center mt-6 text-xs"
          style={{ color: "var(--border)" }}
        >
          ████████████████████████████
        </div>
      </div>
    </div>
  );
}
