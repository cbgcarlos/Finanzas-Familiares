CREATE OR REPLACE FUNCTION join_family_group(invite_code text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_group_id uuid;
BEGIN
  -- Validate code and get group id
  SELECT id INTO target_group_id FROM grupos_familiares WHERE codigo_invitacion = invite_code;
  
  IF target_group_id IS NULL THEN
    RAISE EXCEPTION 'Código de invitación inválido';
  END IF;

  -- Check if user is already in a group
  IF EXISTS (SELECT 1 FROM miembros_grupo WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'El usuario ya pertenece a una familia';
  END IF;

  -- Insert user as active member
  INSERT INTO miembros_grupo (grupo_id, user_id, rol, estado)
  VALUES (target_group_id, auth.uid(), 'miembro', 'activo');

  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION create_family_group(family_name text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_group_id uuid;
  new_invite_code text;
BEGIN
  -- Check if user is already in a group
  IF EXISTS (SELECT 1 FROM miembros_grupo WHERE user_id = auth.uid()) THEN
    RAISE EXCEPTION 'El usuario ya pertenece a una familia';
  END IF;

  -- Generate an 8-character random invite code (uppercase alphanumeric)
  new_invite_code := upper(substring(md5(random()::text) from 1 for 8));

  -- Ensure code uniqueness just in case
  WHILE EXISTS (SELECT 1 FROM grupos_familiares WHERE codigo_invitacion = new_invite_code) LOOP
    new_invite_code := upper(substring(md5(random()::text) from 1 for 8));
  END LOOP;

  -- Create the group
  INSERT INTO grupos_familiares (nombre, codigo_invitacion)
  VALUES (family_name, new_invite_code)
  RETURNING id INTO new_group_id;

  -- Add the creator as admin_hogar
  INSERT INTO miembros_grupo (grupo_id, user_id, rol, estado)
  VALUES (new_group_id, auth.uid(), 'admin_hogar', 'activo');

  RETURN new_group_id;
END;
$$;
