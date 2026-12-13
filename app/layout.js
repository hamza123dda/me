import "./style.css";
export const metadata = { title: "DevVault | مساحة العمل" };
export default function Layout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
