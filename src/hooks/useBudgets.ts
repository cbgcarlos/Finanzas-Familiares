import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { BudgetCategory } from '../types';

export function useBudgets(groupId?: string) {
    const [budgets, setBudgets] = useState<BudgetCategory[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchBudgets = async () => {
        if (!groupId) {
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('presupuestos')
                .select('*')
                .order('display_order', { ascending: true });

            if (error) throw error;
            
            const mapped = (data || []).map(b => ({
                id: b.id,
                name: b.name,
                budgeted: b.budgeted,
                spent: 0, // This should be computed from transactions on the frontend or a db view
                icon: b.icon,
                description: b.description,
                currency: b.currency,
                type: b.type
            })) as BudgetCategory[];
            
            setBudgets(mapped);
        } catch (error: any) {
            console.error('Error fetching budgets:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const addBudget = async (newBudget: Omit<BudgetCategory, 'id' | 'spent'>) => {
        if (!groupId) return;
        try {
            const { error } = await supabase
                .from('presupuestos')
                .insert([{
                    name: newBudget.name,
                    budgeted: newBudget.budgeted,
                    icon: newBudget.icon,
                    description: newBudget.description,
                    currency: newBudget.currency,
                    type: newBudget.type,
                    grupo_id: groupId
                }]);

            if (error) throw error;
            await fetchBudgets();
        } catch (error: any) {
            alert('Error saving budget: ' + error.message);
        }
    };

    const updateBudget = async (id: string, updates: Partial<BudgetCategory>) => {
        try {
            const { error } = await supabase
                .from('presupuestos')
                .update({
                    name: updates.name,
                    budgeted: updates.budgeted,
                    icon: updates.icon,
                    description: updates.description,
                    currency: updates.currency,
                    type: updates.type,
                })
                .eq('id', id);

            if (error) throw error;
            await fetchBudgets();
        } catch (error: any) {
            alert('Error updating budget: ' + error.message);
        }
    };

    const deleteBudget = async (id: string) => {
        try {
            const { error } = await supabase
                .from('presupuestos')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchBudgets();
        } catch (error: any) {
            alert('Error deleting budget: ' + error.message);
        }
    };

    useEffect(() => {
        fetchBudgets();
    }, [groupId]);

    return { budgets, loading, addBudget, updateBudget, deleteBudget, refresh: fetchBudgets };
}
