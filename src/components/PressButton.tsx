import { useRef, type ButtonHTMLAttributes, type MouseEvent } from 'react';

interface PressButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'onMouseDown'> {
  onPress?: () => void;
  stopPropagationOnPress?: boolean;
}

export function PressButton({
  onPress,
  stopPropagationOnPress = false,
  disabled,
  children,
  ...rest
}: PressButtonProps) {
  const mouseHandledRef = useRef(false);

  function handleMouseDown(event: MouseEvent<HTMLButtonElement>): void {
    if (stopPropagationOnPress) {
      event.stopPropagation();
    }

    if (disabled || event.button !== 0) return;

    mouseHandledRef.current = true;
    onPress?.();
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>): void {
    if (stopPropagationOnPress) {
      event.stopPropagation();
    }

    if (disabled) return;

    // Mouse click path was already executed during onMouseDown.
    if (mouseHandledRef.current && event.detail > 0) {
      mouseHandledRef.current = false;
      return;
    }

    mouseHandledRef.current = false;
    onPress?.();
  }

  return (
    <button {...rest} disabled={disabled} onMouseDown={handleMouseDown} onClick={handleClick}>
      {children}
    </button>
  );
}
