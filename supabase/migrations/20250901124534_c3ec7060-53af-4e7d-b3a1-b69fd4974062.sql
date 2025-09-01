-- Create RFPs table to store RFP creation data
CREATE TABLE public.rfps (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mandate_id UUID NOT NULL,
  user_id UUID NOT NULL,
  step_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  current_step INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.rfps ENABLE ROW LEVEL SECURITY;

-- Create policies for RFP access
CREATE POLICY "Users can view their own RFPs" 
ON public.rfps 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own RFPs" 
ON public.rfps 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own RFPs" 
ON public.rfps 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own RFPs" 
ON public.rfps 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_rfps_updated_at
BEFORE UPDATE ON public.rfps
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();