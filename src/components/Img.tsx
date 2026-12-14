import Image, { type ImageProps } from 'next/image';
import sizes from '@/content/image-sizes.json';

const known = sizes as unknown as Record<string, [number, number]>;

/** next/image that knows the intrinsic size of our pre-optimised local images. */
export default function Img({ src, alt, fill, sizes: sz, ...rest }: Omit<ImageProps, 'src'> & { src: string }) {
  const dims = known[src];
  if (fill || !dims) {
    return <Image src={src} alt={alt} fill sizes={sz ?? '100vw'} style={{ objectFit: 'cover' }} {...rest} />;
  }
  return <Image src={src} alt={alt} width={dims[0]} height={dims[1]} sizes={sz ?? '(max-width: 800px) 100vw, 50vw'} {...rest} />;
}
