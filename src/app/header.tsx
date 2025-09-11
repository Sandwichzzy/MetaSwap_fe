"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { useEffect, useState } from "react";

export default function Header() {
  const pathname = usePathname();
  const { isConnected } = useAccount();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navItems = [
    {
      label: "Swap",
      href: "/",
    },
    {
      label: "Pool",
      href: "/pool",
    },
    { label: "Faucet", href: "/faucet" },
  ];

  const isActive = (href: string) => pathname === href;

  if (!mounted) return null;

  return (
    <header className="w-full bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-10xl mx-auto flex items-center justify-between">
        {/* Logo/Title - 左侧 */}
        <div className="text-xl font-bold text-gray-900">
          <Link href="/">MetaSwap</Link>
        </div>

        {/* Navigation - 中间 */}
        <nav className="flex items-center space-x-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-base font-medium transition-colors duration-200 ${
                isActive(item.href)
                  ? "text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Connect Button - 右侧 */}
        <div>
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}
