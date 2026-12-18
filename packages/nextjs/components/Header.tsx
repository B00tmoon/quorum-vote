"use client";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import Link from "next/link";
export const Header = () => <header className="campusTop">
  <Link href="/">◩ Кворум</Link>
  <ConnectButton showBalance={false} chainStatus="icon" label="Подключить кошелёк" />
</header>;
