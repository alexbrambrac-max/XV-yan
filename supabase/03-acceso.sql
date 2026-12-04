-- XV Yan · Cuenta interna para entrar con enlace (sin correo ni contraseña)
-- Reemplaza TU-CLAVE por la clave de acceso (no la subas a GitHub) y córrelo en SQL Editor.
do $$
declare uid uuid;
begin
  select id into uid from auth.users where email = 'pantalla@xv-yan.app';
  if uid is null then
    uid := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', 'pantalla@xv-yan.app',
      extensions.crypt('TU-CLAVE', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text, json_build_object('sub', uid::text, 'email', 'pantalla@xv-yan.app', 'email_verified', true),
      'email', now(), now(), now());
  else
    update auth.users set encrypted_password = extensions.crypt('TU-CLAVE', extensions.gen_salt('bf')),
      email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = uid;
  end if;
end $$;
select email, email_confirmed_at from auth.users where email = 'pantalla@xv-yan.app';
