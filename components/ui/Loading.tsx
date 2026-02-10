import React from 'react';

type LoadingSize = 'sm' | 'md' | 'lg';

interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: LoadingSize;
  text?: string;
}

const Loading = React.forwardRef<HTMLDivElement, LoadingProps>(
  (
    {
      size = 'md',
      text,
      className = '',
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      sm: 'w-6 h-6',
      md: 'w-10 h-10',
      lg: 'w-16 h-16',
    };

    const textSizeStyles = {
      sm: 'text-xs',
      md: 'text-sm',
      lg: 'text-base',
    };

    return (
      <div
        ref={ref}
        className={`flex flex-col items-center justify-center ${className}`}
        role="status"
        aria-live="polite"
        aria-label={text || 'Loading'}
        {...props}
      >
        <svg
          className={`${sizeStyles[size]} animate-spin text-blue-600`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        {text && (
          <p className={`mt-2 ${textSizeStyles[size]} text-gray-600`}>
            {text}
          </p>
        )}
      </div>
    );
  }
);

Loading.displayName = 'Loading';

export default Loading;
