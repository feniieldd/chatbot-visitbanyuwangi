import type { Metadata } from "next";
import LoginPageContent from "./login-page-content";

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Halaman masuk admin Visit Banyuwangi.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return <LoginPageContent />;
}
