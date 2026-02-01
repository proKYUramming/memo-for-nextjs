export const metadata = {
  title: "내 메모장",
  description: "Next.js로 만든 심플한 메모장",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
