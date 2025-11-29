import React, { useMemo, useState } from 'react';
import { Expense, Guest } from '../types';
import { ScaleIcon, ClipboardCopyIcon } from './Icons';

interface Transaction {
    from: string;
    to: string;
    amount: number;
}

// FIX: Added missing ExpenseSplitProps interface definition.
interface ExpenseSplitProps {
    expenses: Expense[];
    guests: Guest[];
}

const ExpenseSplit: React.FC<ExpenseSplitProps> = ({ expenses, guests }) => {
    const [copied, setCopied] = useState(false);

    const { guestBalances, simplifiedTransactions, totalSharedExpenses } = useMemo(() => {
        const balances: Map<number, number> = new Map();
        let sharedTotal = 0;

        guests.forEach(guest => balances.set(guest.id, 0));

        expenses.forEach(expense => {
            if (expense.splitWith.length > 0) {
                sharedTotal += expense.amount;
                const costPerPerson = expense.amount / expense.splitWith.length;
                
                // Credit the payer
                const payerBalance = balances.get(expense.paidById) || 0;
                balances.set(expense.paidById, payerBalance + expense.amount);

                // Debit the splitters
                expense.splitWith.forEach(guestId => {
                    const guestBalance = balances.get(guestId) || 0;
                    balances.set(guestId, guestBalance - costPerPerson);
                });
            }
        });

        const debtors: { id: number; amount: number }[] = [];
        const creditors: { id: number; amount: number }[] = [];

        balances.forEach((amount, id) => {
            if (amount < -0.01) { // Debtor
                debtors.push({ id, amount });
            } else if (amount > 0.01) { // Creditor
                creditors.push({ id, amount });
            }
        });

        const transactions: Transaction[] = [];
        debtors.sort((a, b) => a.amount - b.amount); // Most negative first
        creditors.sort((a, b) => b.amount - a.amount); // Largest positive first

        let i = 0, j = 0;
        while(i < debtors.length && j < creditors.length) {
            const debtor = debtors[i];
            const creditor = creditors[j];
            const amountToTransfer = Math.min(-debtor.amount, creditor.amount);

            transactions.push({
                from: guests.find(g => g.id === debtor.id)?.name || 'Convidado Removido',
                to: guests.find(g => g.id === creditor.id)?.name || 'Convidado Removido',
                amount: amountToTransfer,
            });

            debtor.amount += amountToTransfer;
            creditor.amount -= amountToTransfer;

            if (Math.abs(debtor.amount) < 0.01) i++;
            if (Math.abs(creditor.amount) < 0.01) j++;
        }

        const guestBalancesArray = Array.from(balances.entries()).map(([guestId, amount]) => ({
            guestId,
            amount,
            name: guests.find(g => g.id === guestId)?.name || 'Convidado Removido',
        })).sort((a,b) => b.amount - a.amount);

        return { guestBalances: guestBalancesArray, simplifiedTransactions: transactions, totalSharedExpenses: sharedTotal };
    }, [expenses, guests]);
    
    const generateReport = () => {
        let report = `Resumo da Divisão de Despesas - Total: R$ ${totalSharedExpenses.toFixed(2)}\n\n`;
        
        report += "--- Balanço Final ---\n";
        guestBalances.forEach(bal => {
            if (bal.amount > 0.01) {
                report += `${bal.name}: a receber R$ ${bal.amount.toFixed(2)}\n`;
            } else if (bal.amount < -0.01) {
                report += `${bal.name}: deve R$ ${(-bal.amount).toFixed(2)}\n`;
            } else {
                report += `${bal.name}: está quite\n`;
            }
        });

        report += "\n--- Plano de Pagamento Otimizado ---\n";
        if (simplifiedTransactions.length > 0) {
            simplifiedTransactions.forEach(t => {
                report += `${t.from} deve pagar R$ ${t.amount.toFixed(2)} para ${t.to}\n`;
            });
        } else {
            report += "Tudo certo! Nenhuma transação é necessária.\n";
        }
        
        navigator.clipboard.writeText(report);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3"><ScaleIcon /> Divisão de Despesas</h2>
      <div className="bg-slate-800/50 p-6 rounded-lg shadow-lg">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 border-b border-slate-700 pb-4">
            <div>
                <h3 className="text-lg text-gray-300">Total de Despesas Divididas</h3>
                <p className="text-2xl font-bold text-purple-400">R$ {totalSharedExpenses.toFixed(2)}</p>
            </div>
            <button onClick={generateReport} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition">
                <ClipboardCopyIcon /> {copied ? 'Copiado!' : 'Copiar Relatório'}
            </button>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-3">
                <h3 className="text-xl font-semibold text-white mb-3">Balanço Final</h3>
                <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-2">
                    {guestBalances.map(bal => (
                        <div key={bal.guestId} className="flex justify-between items-center bg-slate-700/50 p-3 rounded-lg">
                            <span className="font-semibold text-white">{bal.name}</span>
                            {bal.amount > 0.01 && <span className="font-bold text-lg text-green-400">Recebe R$ {bal.amount.toFixed(2)}</span>}
                            {bal.amount < -0.01 && <span className="font-bold text-lg text-orange-400">Deve R$ {(-bal.amount).toFixed(2)}</span>}
                            {Math.abs(bal.amount) <= 0.01 && <span className="font-semibold text-gray-400">Quite</span>}
                        </div>
                    ))}
                </div>
            </div>
            <div className="space-y-3">
                <h3 className="text-xl font-semibold text-white mb-3">Plano de Pagamento Otimizado</h3>
                <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-2">
                    {simplifiedTransactions.length > 0 ? simplifiedTransactions.map((trans, index) => (
                        <div key={index} className="bg-slate-700/50 p-4 rounded-lg flex items-center justify-center text-center">
                            <span className="font-semibold text-orange-300">{trans.from}</span>
                            <span className="mx-3 text-gray-400 text-sm">paga</span>
                            <span className="font-bold text-lg text-purple-400">R$ {trans.amount.toFixed(2)}</span>
                            <span className="mx-3 text-gray-400 text-sm">para</span>
                            <span className="font-semibold text-green-300">{trans.to}</span>
                        </div>
                    )) : <p className="text-center text-gray-400 py-8">Tudo certo! Nenhum pagamento é necessário.</p>}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseSplit;