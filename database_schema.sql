-- Tabla: profiles (Perfil del Usuario)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL PRIMARY KEY,
  email text,
  nombre text,
  tipo_usuario text,
  diagnostic_completed boolean DEFAULT false,
  diagnostic_tiene_empresa boolean,
  diagnostic_tiene_rut boolean,
  diagnostic_quiere_marca boolean,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuarios pueden ver su propio perfil" ON public.profiles;
CREATE POLICY "Usuarios pueden ver su propio perfil" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Usuarios pueden insertar su propio perfil" ON public.profiles;
CREATE POLICY "Usuarios pueden insertar su propio perfil" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Usuarios pueden actualizar su propio perfil" ON public.profiles;
CREATE POLICY "Usuarios pueden actualizar su propio perfil" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);


-- Tabla: guides
CREATE TABLE IF NOT EXISTS public.guides (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo text NOT NULL,
  tipo text NOT NULL, -- 'rut', 'empresa', 'marca'
  descripcion text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Guías visibles para usuarios autenticados" ON public.guides;
CREATE POLICY "Guías visibles para usuarios autenticados" ON public.guides
  FOR SELECT TO authenticated USING (true);


-- Tabla: steps
CREATE TABLE IF NOT EXISTS public.steps (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  guide_id uuid REFERENCES public.guides(id) ON DELETE CASCADE NOT NULL,
  titulo text NOT NULL,
  descripcion text,
  orden integer NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.steps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Pasos visibles para usuarios autenticados" ON public.steps;
CREATE POLICY "Pasos visibles para usuarios autenticados" ON public.steps
  FOR SELECT TO authenticated USING (true);


-- Tabla: user_progress
CREATE TABLE IF NOT EXISTS public.user_progress (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  step_id uuid REFERENCES public.steps(id) ON DELETE CASCADE NOT NULL,
  completado boolean DEFAULT false,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  UNIQUE(user_id, step_id)
);

ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuarios pueden ver su propio progreso" ON public.user_progress;
CREATE POLICY "Usuarios pueden ver su propio progreso" ON public.user_progress
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuarios pueden insertar su propio progreso" ON public.user_progress;
CREATE POLICY "Usuarios pueden insertar su propio progreso" ON public.user_progress
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuarios pueden actualizar su propio progreso" ON public.user_progress;
CREATE POLICY "Usuarios pueden actualizar su propio progreso" ON public.user_progress
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);


-- Tabla: checklists
CREATE TABLE IF NOT EXISTS public.checklists (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  guide_id uuid REFERENCES public.guides(id) ON DELETE CASCADE NOT NULL,
  titulo text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.checklists ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Checklists visibles para usuarios autenticados" ON public.checklists;
CREATE POLICY "Checklists visibles para usuarios autenticados" ON public.checklists
  FOR SELECT TO authenticated USING (true);


-- Tabla: checklist_items
CREATE TABLE IF NOT EXISTS public.checklist_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  checklist_id uuid REFERENCES public.checklists(id) ON DELETE CASCADE NOT NULL,
  descripcion text NOT NULL,
  orden integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ítems de checklist visibles para usuarios autenticados" ON public.checklist_items;
CREATE POLICY "Ítems de checklist visibles para usuarios autenticados" ON public.checklist_items
  FOR SELECT TO authenticated USING (true);


-- Tabla: user_checklist_progress
CREATE TABLE IF NOT EXISTS public.user_checklist_progress (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  item_id uuid REFERENCES public.checklist_items(id) ON DELETE CASCADE NOT NULL,
  completado boolean DEFAULT false,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()),
  UNIQUE(user_id, item_id)
);

ALTER TABLE public.user_checklist_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuarios pueden ver su progreso de checklist" ON public.user_checklist_progress;
CREATE POLICY "Usuarios pueden ver su progreso de checklist" ON public.user_checklist_progress
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuarios pueden insertar su progreso de checklist" ON public.user_checklist_progress;
CREATE POLICY "Usuarios pueden insertar su progreso de checklist" ON public.user_checklist_progress
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuarios pueden actualizar su progreso de checklist" ON public.user_checklist_progress;
CREATE POLICY "Usuarios pueden actualizar su progreso de checklist" ON public.user_checklist_progress
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);


-- Tabla: reminders
CREATE TABLE IF NOT EXISTS public.reminders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  titulo text NOT NULL,
  fecha timestamp with time zone NOT NULL,
  completado boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuarios pueden ver sus propios recordatorios" ON public.reminders;
CREATE POLICY "Usuarios pueden ver sus propios recordatorios" ON public.reminders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuarios pueden insertar sus propios recordatorios" ON public.reminders;
CREATE POLICY "Usuarios pueden insertar sus propios recordatorios" ON public.reminders
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuarios pueden actualizar sus propios recordatorios" ON public.reminders;
CREATE POLICY "Usuarios pueden actualizar sus propios recordatorios" ON public.reminders
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuarios pueden eliminar sus propios recordatorios" ON public.reminders;
CREATE POLICY "Usuarios pueden eliminar sus propios recordatorios" ON public.reminders
  FOR DELETE TO authenticated USING (auth.uid() = user_id);


-- Tabla: faqs
CREATE TABLE IF NOT EXISTS public.faqs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  categoria text NOT NULL, -- Ej: 'General', 'RUT', 'Cámara de Comercio', 'Marca'
  pregunta text NOT NULL,
  respuesta text NOT NULL,
  orden integer DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "FAQs visibles para usuarios autenticados" ON public.faqs;
CREATE POLICY "FAQs visibles para usuarios autenticados" ON public.faqs
  FOR SELECT TO authenticated USING (true);

