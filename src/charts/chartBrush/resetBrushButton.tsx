import React from 'react';
import { allColor } from '../../data/constants';

interface ResetBrushButtonProps {
  onClick: () => void;
  label?: string;
}

export const ResetBrushButton: React.FC<ResetBrushButtonProps> = ({
  onClick,
  label = 'Reset Brush Range',
}) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      position: 'absolute',
      top: 0,
      right: 0,
      zIndex: 10,
      padding: '3px 10px',
      fontSize: '12px',
      fontWeight: 600,
      color: allColor,
      backgroundColor: 'white',
      border: `1px solid ${allColor}`,
      borderRadius: '6px',
      cursor: 'pointer',
    }}
  >
    {label}
  </button>
);
