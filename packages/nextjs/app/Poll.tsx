"use client";
import { useState } from "react";
import Link from "next/link";
import "./poll.css";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { useAccount, useBalance, useSwitchChain } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

export default function Poll({ voting = false }) {
  const { address, chainId, connector } = useAccount();
  const balance = useBalance({
    address,
    chainId: 31337,
    query: { enabled: voting && !!address && chainId === 31337, refetchInterval: 5000 },
  });
  const { switchChain } = useSwitchChain();
  const { openConnectModal } = useConnectModal();
  const [choice, choose] = useState<boolean>();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const contractName = "CampusVote";
  const totals = useScaffoldReadContract({ contractName, functionName: "results" });
  const voted = useScaffoldReadContract({ contractName, functionName: "hasVoted", args: [address] });
  const { writeContractAsync } = useScaffoldWriteContract({ contractName });
  const [yes, no] = totals.data ?? [0n, 0n];
  const count = yes + no;
  const pct = count ? Number((yes * 100n) / count) : 0;
  async function submit() {
    if (busy || choice === undefined) return;
    setBusy(true);
    setStatus("Подтвердите транзакцию в кошельке и дождитесь записи в блок.");
    try {
      const hash = await writeContractAsync({ functionName: "vote", args: [choice] });
      if (!hash) throw Error();
      setStatus("Голос принят. Транзакция подтверждена.");
      await Promise.all([totals.refetch(), voted.refetch()]);
    } catch {
      setStatus("Транзакция отменена или отклонена. Проверьте сеть и баланс.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="poll">
      <small>СТУДЕНЧЕСКИЙ СОВЕТ　 /　 ОПРОС 01</small>
      <h1>Провести дополнительное занятие перед экзаменом?</h1>
      <nav>
        <Link aria-current={!voting} href="/">
          Результаты
        </Link>
        <Link aria-current={voting} href="/vote">
          Голосование
        </Link>
      </nav>
      <article>
        {!voting ? (
          totals.isError ? (
            "Ошибка чтения данных сети."
          ) : !totals.data ? (
            "Подключение к локальной сети…"
          ) : (
            <>
              <strong>Всего голосов · {String(count)}</strong>
              <div className="meter" style={{ background: count ? "#ff9476" : "#e4e6ed" }}>
                <div style={{ width: pct + "%" }} />
              </div>
              <div className="split">
                <b>
                  За · {String(yes)} {count ? "(" + pct + "%)" : ""}
                </b>
                <b>
                  Против · {String(no)} {count ? "(" + (100 - pct) + "%)" : ""}
                </b>
              </div>
              <Link className="action" href="/vote">
                Перейти к голосованию →
              </Link>
            </>
          )
        ) : (
          <>
            <strong>Один адрес — один голос</strong>
            {address && (
              <p style={{ overflowWrap: "anywhere" }}>
                {connector?.name} · {chainId === 31337 ? "Hardhat подключена" : "Требуется Hardhat"} · ID сети {chainId}
                <br />
                {address}
              </p>
            )}
            <p>Ваш выбор и адрес будут видны в блокчейне. Изменить голос нельзя.</p>
            {!address ? (
              <button className="action" onClick={openConnectModal}>
                Подключить кошелёк
              </button>
            ) : chainId !== 31337 ? (
              <button className="action" onClick={() => switchChain({ chainId: 31337 })}>
                Перейти в Hardhat
              </button>
            ) : voted.isError ? (
              "Ошибка проверки адреса"
            ) : voted.data === undefined ? (
              "Проверяем адрес…"
            ) : voted.data ? (
              <p>Этот адрес уже участвовал в голосовании.</p>
            ) : balance.isError ? (
              <p>Не удалось проверить баланс Hardhat.</p>
            ) : !balance.data ? (
              <p>Проверяем баланс…</p>
            ) : balance.data.value === 0n ? (
              <p role="alert">
                Баланс Hardhat — 0 ETH. Для комиссии нужны тестовые ETH. Инструкция по пополнению есть в README проекта.
              </p>
            ) : (
              <>
                <div className="split">
                  {[true, false].map(x => (
                    <button key={String(x)} disabled={busy} aria-pressed={choice === x} onClick={() => choose(x)}>
                      {x ? "За" : "Против"}
                    </button>
                  ))}
                </div>
                <button className="action" disabled={busy || choice === undefined} onClick={submit}>
                  {busy ? "Ожидание…" : "Отправить голос"}
                </button>
              </>
            )}
            <p role="status">{status}</p>
          </>
        )}
      </article>
      <p>Hardhat · Локальная сеть · 31337</p>
    </section>
  );
}
