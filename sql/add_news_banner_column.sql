
ALTER TABLE public.blog_posts 
ADD COLUMN IF NOT EXISTS is_banner_featured BOOLEAN DEFAULT false;

COMMENT ON COLUMN public.blog_posts.is_banner_featured IS 'Se verdadeiro, o artigo aparecerá no carrossel de banners principal da Home';
