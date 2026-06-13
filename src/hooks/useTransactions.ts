import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Transaction } from '../types';

export function useTransactions(groupId?: string) {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTransactions = async () => {
        if (!groupId) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('transacciones')
                .select('*')
                .order('fecha', { ascending: false });

            if (error) throw error;
            
            const mapped = (data || []).map(tx => ({
                id: tx.id,
                merchant: tx.descripcion,
                amount: tx.monto,
                taxes: tx.impuestos,
                date: tx.fecha,
                category: tx.categoria,
                paymentMethod: tx.metodo_pago,
                type: tx.tipo,
                currency: tx.currency,
                bankAccountId: tx.bank_account_id
            })) as Transaction[];
            
            setTransactions(mapped);
        } catch (error: any) {
            console.error('Error al obtener transacciones:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const addTransaction = async (newTransaction: Omit<Transaction, 'id'>) => {
        if (!groupId) return;
        try {
            const { error } = await supabase
                .from('transacciones')
                .insert([{
                    descripcion: newTransaction.merchant,
                    monto: newTransaction.amount,
                    currency: newTransaction.currency,
                    impuestos: newTransaction.taxes,
                    fecha: newTransaction.date,
                    categoria: newTransaction.category,
                    bank_account_id: newTransaction.bankAccountId,
                    metodo_pago: newTransaction.paymentMethod,
                    tipo: newTransaction.type,
                    grupo_id: groupId
                }]);

            if (error) throw error;

            await fetchTransactions(); // Recargamos para ver los cambios
        } catch (error: any) {
            alert('Error al guardar en Supabase: ' + error.message);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [groupId]);

    return { transactions, loading, addTransaction, refresh: fetchTransactions };
}