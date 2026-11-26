interface Props {
  fullPage?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function LoadingSpinner({ fullPage, size = 'md' }: Props) {
  const sizes = { sm: 'h-5 w-5', md: 'h-9 w-9', lg: 'h-12 w-12' };

  const spinner = (
    <div className="relative flex items-center justify-center">
      <div
        className={`${sizes[size]} animate-spin rounded-full border-[2.5px] border-violet-500/20 border-t-violet-600 dark:border-violet-400/20 dark:border-t-violet-400`}
      />
      <div className="absolute h-2 w-2 rounded-full bg-fuchsia-500 animate-pulse" />
    </div>
  );

  if (fullPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-vw-bg">
        {spinner}
      </div>
    );
  }

  return <div className="flex justify-center py-8">{spinner}</div>;
}
