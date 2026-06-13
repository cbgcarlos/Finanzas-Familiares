-- Create function to update account balance
CREATE OR REPLACE FUNCTION update_account_balance()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.bank_account_id IS NOT NULL THEN
            IF NEW.tipo = 'expense' THEN
                UPDATE cuentas SET balance = balance - NEW.monto WHERE id = NEW.bank_account_id;
            ELSIF NEW.tipo = 'income' THEN
                UPDATE cuentas SET balance = balance + NEW.monto WHERE id = NEW.bank_account_id;
            END IF;
        END IF;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        IF OLD.bank_account_id IS NOT NULL THEN
            IF OLD.tipo = 'expense' THEN
                UPDATE cuentas SET balance = balance + OLD.monto WHERE id = OLD.bank_account_id;
            ELSIF OLD.tipo = 'income' THEN
                UPDATE cuentas SET balance = balance - OLD.monto WHERE id = OLD.bank_account_id;
            END IF;
        END IF;
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Revert old amount
        IF OLD.bank_account_id IS NOT NULL THEN
            IF OLD.tipo = 'expense' THEN
                UPDATE cuentas SET balance = balance + OLD.monto WHERE id = OLD.bank_account_id;
            ELSIF OLD.tipo = 'income' THEN
                UPDATE cuentas SET balance = balance - OLD.monto WHERE id = OLD.bank_account_id;
            END IF;
        END IF;
        
        -- Apply new amount
        IF NEW.bank_account_id IS NOT NULL THEN
            IF NEW.tipo = 'expense' THEN
                UPDATE cuentas SET balance = balance - NEW.monto WHERE id = NEW.bank_account_id;
            ELSIF NEW.tipo = 'income' THEN
                UPDATE cuentas SET balance = balance + NEW.monto WHERE id = NEW.bank_account_id;
            END IF;
        END IF;
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger on transacciones
DROP TRIGGER IF EXISTS trigger_update_account_balance ON transacciones;
CREATE TRIGGER trigger_update_account_balance
AFTER INSERT OR UPDATE OR DELETE ON transacciones
FOR EACH ROW EXECUTE FUNCTION update_account_balance();
