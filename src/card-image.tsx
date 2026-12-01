import { createContext, useContext, useEffect, useRef, useState, type ComponentProps } from 'react';
import { observeAhead } from './observe-ahead';

export const CardImagePriority = createContext<'high' | 'low' | undefined>(undefined);

export function CardImage({
  alt,
  loading: requestedLoading,
  src,
  ...props
}: Omit<ComponentProps<'img'>, 'ref' | 'src'> & { alt: string; src: string }) {
  const image = useRef<HTMLImageElement>(null);
  const priority = useContext(CardImagePriority);
  const loading = priority ? 'eager' : requestedLoading;
  const [decoded, setDecoded] = useState<string>();
  useEffect(() => {
    const node = image.current;
    if (!node) {
      return;
    }
    let active = true;
    const loaded = () => {
      if (!node.complete || !node.naturalWidth) {
        return;
      }
      void node
        .decode()
        .then(() => {
          if (active) {
            setDecoded(src);
          }
        })
        .catch(() => {});
    };
    const failed = () => setDecoded(undefined);
    node.addEventListener('load', loaded);
    node.addEventListener('error', failed);
    loaded(); // Cached images may have loaded before hydration / event registration.
    const stop =
      loading === 'lazy'
        ? observeAhead(node, () => {
            node.loading = 'eager';
          })
        : undefined;
    return () => {
      active = false;
      stop?.();
      node.removeEventListener('load', loaded);
      node.removeEventListener('error', failed);
    };
  }, [loading, src]);
  return (
    <img
      {...props}
      alt={alt}
      data-loaded={decoded === src || undefined}
      fetchPriority={priority ?? props.fetchPriority}
      key={src}
      loading={loading}
      ref={image}
      src={src}
    />
  );
}
