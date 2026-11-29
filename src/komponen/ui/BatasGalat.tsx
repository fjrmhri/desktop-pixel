'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';
import Tombol from './Tombol';

interface Props {
  children: ReactNode;
}

interface Keadaan {
  galat: boolean;
}

export default class BatasGalat extends Component<Props, Keadaan> {
  state: Keadaan = { galat: false };

  static getDerivedStateFromError(): Keadaan {
    return { galat: true };
  }

  componentDidCatch(galat: Error, info: ErrorInfo) {
    console.error('Widget bermasalah:', galat, info.componentStack);
  }

  render() {
    if (!this.state.galat) return this.props.children;
    return (
      <div
        style={{
          position: 'fixed',
          left: 16,
          top: 16,
          zIndex: 50,
          padding: 12,
          background: 'var(--kertas)',
          border: '3px solid var(--bingkai)',
          boxShadow: '4px 4px 0 var(--bayangan)',
          display: 'flex',
          gap: 10,
          alignItems: 'center',
        }}
      >
        <span>Widget bermasalah.</span>
        <Tombol onClick={() => this.setState({ galat: false })}>Muat ulang widget</Tombol>
      </div>
    );
  }
}
