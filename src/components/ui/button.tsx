import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva('inline-flex items-center justify-center rounded-pill font-medium whitespace-nowrap transition-colors', {
  variants: {
    variant: {
      solid: 'bg-accent text-bg hover:bg-fg',
      glass: 'glass text-fg hover:text-accent',
    },
    size: { default: 'h-13 px-7 text-base', sm: 'h-9 px-4 text-sm' },
  },
  defaultVariants: { variant: 'solid', size: 'default' },
});

type Props = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
