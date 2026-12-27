import { useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import { useCart } from "../hooks/useCart";
import { formatPrice } from "../utils/format";

export default function Wallet() {
  const { wallet, topUpWallet } = useCart();
  const [amount, setAmount] = useState("500");
  const [notice, setNotice] = useState("");

  function handleTopUp(e) {
    e.preventDefault();
    if (topUpWallet(amount)) {
      setNotice(`Added ${formatPrice(amount)} to your mock wallet.`);
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
        Mock Wallet
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Simulated campus wallet for pre-order payments. No real money is used.
      </p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Available Balance
            </p>
            <p className="mt-2 text-4xl font-extrabold text-brand-600">
              {formatPrice(wallet.balance)}
            </p>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Instant simulated credits for testing CampusBite checkout.
          </p>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900">Top Up Wallet</h2>
          <form onSubmit={handleTopUp} className="mt-4 flex flex-col gap-3">
            {notice && <Alert type="success">{notice}</Alert>}
            <Input
              id="topupAmount"
              type="number"
              min="10"
              step="10"
              label="Amount (Rs)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {[100, 500, 1000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  +{preset}
                </button>
              ))}
            </div>
            <Button type="submit" className="mt-1">
              Add Funds
            </Button>
          </form>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="text-lg font-bold text-slate-900">Transaction History</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Description</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4 text-right">Amount</th>
                <th className="py-2 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {wallet.transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="py-2.5 pr-4 text-slate-500">{tx.date}</td>
                  <td className="py-2.5 pr-4 font-medium text-slate-800">{tx.description}</td>
                  <td className="py-2.5 pr-4">
                    <Badge tone={tx.type === "Credit" ? "success" : "danger"}>
                      {tx.type}
                    </Badge>
                  </td>
                  <td className="py-2.5 pr-4 text-right font-semibold">
                    {tx.type === "Credit" ? "+" : "−"} {formatPrice(tx.amount)}
                  </td>
                  <td className="py-2.5 text-right text-slate-700">
                    {formatPrice(tx.balance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </Container>
  );
}
