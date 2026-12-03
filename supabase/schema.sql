
-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Create leads table
CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL
        CHECK (char_length(trim(name)) BETWEEN 1 AND 150),

    phone TEXT NOT NULL,

    normalized_phone TEXT NOT NULL UNIQUE,

    email TEXT,

    source TEXT NOT NULL
        CHECK (source IN (
            'website',
            'instagram',
            'facebook',
            'phone',
            'referral'
        )),

    budget NUMERIC(12, 2)
        CHECK (budget IS NULL OR budget >= 0),

    looking_for TEXT,

    status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN (
            'new',
            'contacted',
            'qualified',
            'closed_won',
            'closed_lost'
        )),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Create lead_notes table
CREATE TABLE public.lead_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    lead_id UUID NOT NULL
        REFERENCES public.leads(id)
        ON DELETE CASCADE,

    note TEXT NOT NULL
        CHECK (char_length(trim(note)) > 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Create indexes
CREATE INDEX idx_leads_status
ON public.leads(status);

CREATE INDEX idx_leads_source
ON public.leads(source);

CREATE INDEX idx_leads_created_at
ON public.leads(created_at DESC);

CREATE INDEX idx_lead_notes_lead_id
ON public.lead_notes(lead_id);

-- 4. Automatically update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_leads_updated_at
BEFORE UPDATE ON public.leads
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at();

-- 5. Enable Row Level Security
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY;

-- No public/anonymous access policies.
-- Backend will access these tables using its secret service-role key.
