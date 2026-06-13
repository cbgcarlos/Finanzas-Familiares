import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface FamilyGroup {
    id: string;
    nombre: string;
    codigo_invitacion: string;
    rol: string;
}

export function useFamilyGroup() {
    const [group, setGroup] = useState<FamilyGroup | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchGroup = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setGroup(null);
                return;
            }

            const { data, error } = await supabase
                .from('miembros_grupo')
                .select('rol, grupos_familiares(id, nombre, codigo_invitacion)')
                .eq('user_id', user.id)
                .limit(1)
                .maybeSingle();

            if (error) throw error;
            
            if (data && data.grupos_familiares) {
                // @ts-ignore - Handle PostgREST nested types
                let gf = data.grupos_familiares as any;
                if (Array.isArray(gf)) {
                    gf = gf[0];
                }
                
                if (gf) {
                    setGroup({
                        id: gf.id,
                        nombre: gf.nombre,
                        codigo_invitacion: gf.codigo_invitacion,
                        rol: data.rol
                    });
                } else {
                    setGroup(null);
                }
            } else {
                setGroup(null);
            }
        } catch (error: any) {
            console.error('Error fetching family group:', error.message);
            setGroup(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGroup();
        
        const { data: authListener } = supabase.auth.onAuthStateChange(() => {
            fetchGroup();
        });

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, []);

    return { group, loading, refresh: fetchGroup };
}
