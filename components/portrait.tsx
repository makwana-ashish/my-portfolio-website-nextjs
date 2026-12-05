type PortraitProps = {
  alt: string;
  width?: number;
  height?: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
};

// Static responsive files work on GitHub Pages without an image optimization server.
export function Portrait({ alt, width = 800, height = 800, sizes = '100vw', className, priority = false }: PortraitProps) {
  const srcSet = (format: string) => [320, 480, 800].map(size => `/images/portrait-${size}.${format} ${size}w`).join(', ');
  return <picture className={className}>
    <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
    <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
    <img src="/images/portrait-480.webp" srcSet={srcSet('webp')} sizes={sizes} alt={alt} width={width} height={height} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />
  </picture>;
}
