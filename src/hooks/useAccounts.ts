import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { BankAccount } from '../types';

export function useAccounts(groupId?: string) {
    const [accounts, setAccounts] = useState<BankAccount[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAccounts = async () => {
        if (!groupId) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('cuentas')
                .select('*')
                .order('display_order', { ascending: true });

            if (error) throw error;
            
            const mapped = (data || []).map(a => ({
                id: a.id,
                name: a.name,
                bank: a.bank,
                lastFour: a.last_four,
                balance: a.balance,
                type: a.type,
                currency: a.currency,
                color: a.color,
                imageUrl: a.image_url
            })) as BankAccount[];
            
            setAccounts(mapped);
        } catch (error: any) {
            console.error('Error fetching accounts:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const addAccount = async (newAccount: Omit<BankAccount, 'id'>) => {
        if (!groupId) return;
        try {
            const { error } = await supabase
                .from('cuentas')
                .insert([{
                    name: newAccount.name,
                    bank: newAccount.bank,
                    last_four: newAccount.lastFour,
                    balance: newAccount.balance,
                    type: newAccount.type,
                    currency: newAccount.currency,
                    color: newAccount.color,
                    image_url: newAccount.imageUrl,
                    grupo_id: groupId
                }]);

            if (error) throw error;
            await fetchAccounts();
        } catch (error: any) {
            alert('Error saving account: ' + error.message);
        }
    };

    const updateAccount = async (id: string, updates: Partial<BankAccount>) => {
        try {
            const { error } = await supabase
                .from('cuentas')
                .update({
                    name: updates.name,
                    bank: updates.bank,
                    last_four: updates.lastFour,
                    balance: updates.balance,
                    type: updates.type,
                    currency: updates.currency,
                    color: updates.color,
                    image_url: updates.imageUrl
                })
                .eq('id', id);

            if (error) throw error;
            await fetchAccounts();
        } catch (error: any) {
            alert('Error updating account: ' + error.message);
        }
    };

    const deleteAccount = async (id: string) => {
        try {
            const { error } = await supabase
                .from('cuentas')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchAccounts();
        } catch (error: any) {
            alert('Error deleting account: ' + error.message);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, [groupId]);

    return { accounts, loading, addAccount, updateAccount, deleteAccount, refresh: fetchAccounts };
}
