import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { Providers } from "@/src/components/SiteShell";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({
    subsets: ["latin"],
    variable: "--font-geist-mono",
});

export const metadata = {
    title: { default: "MyGym — Strength starts here", template: "%s | MyGym" },
    description:
        "Discover expert-led fitness classes, connect with trainers, and build your strength with the MyGym community.",
};

export const viewport = { themeColor: "#101411", colorScheme: "dark" };

export default function RootLayout({ children }) {
    return (
        <html lang="en" className="bg-background">
            <body
                className={`${geist.variable} ${geistMono.variable} font-sans`}
            >
                <AuthProvider>
                    <Providers>{children}</Providers>
                </AuthProvider>
            </body>
        </html>
    );
}
