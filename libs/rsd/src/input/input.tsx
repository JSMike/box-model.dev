import type { ChangeEvent, ComponentProps } from 'react';
import { css, html } from 'react-strict-dom';
import { inputTokens, motionTokens, typographyTokens } from '../tokens.stylex';

export interface InputProps extends Pick<
  ComponentProps<typeof html.input>,
  | 'id'
  | 'name'
  | 'maxLength'
  | 'autoComplete'
  | 'aria-label'
  | 'aria-describedby'
  | 'aria-invalid'
  | 'onKeyDown'
> {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  fullwidth?: boolean;
  onChange?: (value: string) => void;
}

const styles = css.create({
  wrapper: {
    display: 'flex',
    width: 'auto',
  },
  fullwidth: {
    width: '100%',
  },
  control: {
    width: '100%',
    minHeight: inputTokens.minHeight,
    paddingTop: inputTokens.paddingBlock,
    paddingBottom: inputTokens.paddingBlock,
    paddingLeft: inputTokens.paddingInline,
    paddingRight: inputTokens.paddingInline,
    backgroundColor: inputTokens.backgroundRest,
    color: inputTokens.textValue,
    borderWidth: inputTokens.borderWidth,
    borderStyle: 'solid',
    borderColor: inputTokens.borderColorRest,
    borderRadius: 0,
    fontFamily: typographyTokens.fontFamilySans,
    fontSize: typographyTokens.fontSizeMd,
    lineHeight: typographyTokens.lineHeightSnug,
    transitionProperty: 'border-color, box-shadow, background-color',
    transitionDuration: motionTokens.interactionFocusDuration,
    transitionTimingFunction: motionTokens.interactionFocusEasing,
    ':hover': {
      borderColor: inputTokens.borderColorHover,
    },
    ':focus': {
      borderColor: inputTokens.borderColorFocus,
      boxShadow: inputTokens.focusShadow,
      // Forced colors removes the shadow and shows this outline instead.
      outlineWidth: '2px',
      outlineStyle: 'solid',
      outlineColor: 'transparent',
    },
    ':disabled': {
      backgroundColor: inputTokens.disabledBackground,
      color: inputTokens.disabledText,
      borderColor: inputTokens.disabledBorderColor,
      cursor: 'not-allowed',
    },
    ':read-only': {
      backgroundColor: inputTokens.backgroundReadOnly,
    },
  },
});

export function Input({
  value,
  placeholder,
  disabled,
  readOnly,
  fullwidth,
  onChange,
  ...controlProps
}: InputProps) {
  return (
    <html.div style={[styles.wrapper, fullwidth && styles.fullwidth]}>
      <html.input
        {...controlProps}
        type="text"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        style={styles.control}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          onChange?.(event.target.value)
        }
      />
    </html.div>
  );
}

export default Input;
